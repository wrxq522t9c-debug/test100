import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useSimulationStore } from '@/store/simulationStore';
import api from '@/lib/axios';
import { Task, SimulationData } from '@/types/schema';
import { EnergyChart, ATPChart } from '@/components/charts';
import { PlaybackControls } from '@/components/playback';
import { usePlaybackStandalone } from '@/hooks/usePlaybackStandalone';
import { getSamplingInterval, formatTime } from '@/lib/utils';
import { History as HistoryIcon, Eye, Trash2, Calendar, Clock, Activity, AlertCircle, Loader2 } from 'lucide-react';

/**
 * 历史记录页面
 * - 实验列表展示
 * - 详情查看
 - 数据回放
 * - 删除记录
 */
export const History: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // 详情查看
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskData, setTaskData] = useState<SimulationData | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // 删除确认
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);

  // 回放控制（使用独立hook）
  const samplingInterval = taskData ? getSamplingInterval(taskData.sampling_rate) : 0.1;
  const {
    currentIndex,
    isPlaying,
    playbackSpeed,
    play,
    pause,
    reset,
    seek,
    setSpeed,
  } = usePlaybackStandalone(
    taskData?.chart_a.time.length || 0,
    samplingInterval
  );

  // 加载任务列表
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setLoading(true);
    setError('');
    
    // 检查是否已登录
    if (!user) {
      setError('请先登录');
      navigate('/login');
      return;
    }
    
    try {
      const response = await api.get<any>('/tasks/');
      
      // 处理分页响应 - 数据在results字段中
      const tasksData = response.data.results || response.data;
      
      // 按创建时间倒序排列
      const sortedTasks = Array.isArray(tasksData)
        ? tasksData.sort((a: Task, b: Task) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
        : [];
      
      setTasks(sortedTasks);
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.message || '未知错误';
      setError('加载历史记录失败：' + errorMsg);
      
      // 如果是401错误，需要重新登录
      if (err.response?.status === 401) {
        setError('身份认证失败，请重新登录');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  // 查看详情
  const handleViewDetails = async (task: Task) => {
    if (task.status !== 2) {
      setError('只能查看已完成的实验');
      return;
    }

    setSelectedTask(task);
    setLoadingData(true);
    setError('');

    try {
      const response = await api.get<SimulationData>(`/data/${task.task_id}/`);
      setTaskData(response.data);
      reset(); // 重置回放状态
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.message || '未知错误';
      setError('加载实验数据失败：' + errorMsg);
      setTaskData(null);
    } finally {
      setLoadingData(false);
    }
  };

  // 关闭详情
  const handleCloseDetails = () => {
    setSelectedTask(null);
    setTaskData(null);
    reset();
  };

  // 删除任务
  const handleDelete = async (taskId: number) => {
    if (!confirm('确定要删除这条实验记录吗？此操作不可恢复。')) {
      return;
    }

    setDeletingTaskId(taskId);
    try {
      await api.delete(`/tasks/${taskId}/`);
      setTasks(tasks.filter(t => t.id !== taskId));
      if (selectedTask?.id === taskId) {
        handleCloseDetails();
      }
    } catch (err: any) {
      setError('删除失败：' + (err.response?.data?.detail || err.message));
    } finally {
      setDeletingTaskId(null);
    }
  };

  // 状态标签
  const getStatusBadge = (status: number) => {
    const badges = {
      0: { text: '待执行', color: 'bg-gray-500/20 text-gray-400 border-gray-500' },
      1: { text: '进行中', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500' },
      2: { text: '已完成', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500' },
      3: { text: '失败', color: 'bg-red-500/20 text-red-400 border-red-500' },
    };
    const badge = badges[status as keyof typeof badges] || badges[0];
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium border ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // 计算当前时间和总时间
  const currentTime = taskData?.chart_a.time[currentIndex] || 0;
  const totalTime = taskData?.chart_a.time[taskData.chart_a.time.length - 1] || 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">加载历史记录中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* 页面头部 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 flex items-center gap-3">
              <HistoryIcon className="w-8 h-8 text-cyan-400" />
              历史记录
            </h1>
            <p className="text-gray-400 mt-2">查看和管理您的实验记录</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg
                     border border-gray-600 hover:border-gray-500 transition-all"
          >
            返回
          </button>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="text-red-400">{error}</div>
          </div>
        )}

        {/* 任务列表 */}
        {!selectedTask && (
          <div className="glass rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-semibold text-white mb-6">
              实验列表 ({tasks.length}条记录)
            </h2>

            {tasks.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">暂无实验记录</p>
                <button
                  onClick={() => navigate('/simulate')}
                  className="mt-4 px-6 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg
                           transition-all"
                >
                  开始第一次实验
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-gray-800/50 rounded-lg p-4 border border-gray-700
                             hover:border-gray-600 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {getStatusBadge(task.status)}
                          <span className="text-white font-medium">
                            {task.experiment_config.project_type === 'race' ? '比赛' : '训练'} - {task.experiment_config.subtype}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(task.created_at)}</span>
                          </div>
                        </div>

                        {/* 只在失败状态显示错误信息 */}
                        {task.status === 3 && task.error_message && (
                          <div className="mt-2 text-sm text-red-400">
                            错误：{task.error_message}
                          </div>
                        )}
                        
                        {/* 成功完成时显示终止原因 */}
                        {task.status === 2 && task.error_message && (
                          <div className="mt-2 text-sm text-emerald-400">
                            {task.error_message}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {task.status === 2 && (
                          <button
                            onClick={() => handleViewDetails(task)}
                            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg
                                     transition-all flex items-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            查看
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(task.id)}
                          disabled={deletingTaskId === task.id}
                          className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400
                                   border border-red-500/50 hover:border-red-500 rounded-lg
                                   transition-all flex items-center gap-2
                                   disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deletingTaskId === task.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                          删除
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 详情查看 */}
        {selectedTask && (
          <>
            {/* 详情头部 */}
            <div className="glass rounded-lg p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-semibold text-white mb-2">
                    实验详情
                  </h2>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(selectedTask.status)}
                    <span className="text-gray-400">
                      {selectedTask.experiment_config.project_type === 'race' ? '比赛' : '训练'} - {selectedTask.experiment_config.subtype}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleCloseDetails}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg
                           border border-gray-600 hover:border-gray-500 transition-all"
                >
                  返回列表
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-gray-400 mb-1">创建时间</div>
                  <div className="text-white">{formatDate(selectedTask.created_at)}</div>
                </div>
                {selectedTask.started_at && (
                  <div>
                    <div className="text-gray-400 mb-1">开始时间</div>
                    <div className="text-white">{formatDate(selectedTask.started_at)}</div>
                  </div>
                )}
                {selectedTask.completed_at && (
                  <div>
                    <div className="text-gray-400 mb-1">完成时间</div>
                    <div className="text-white">{formatDate(selectedTask.completed_at)}</div>
                  </div>
                )}
                <div>
                  <div className="text-gray-400 mb-1">任务ID</div>
                  <div className="text-white font-mono text-xs">{selectedTask.task_id}</div>
                </div>
              </div>
            </div>

            {/* 加载数据中 */}
            {loadingData && (
              <div className="glass rounded-lg p-12 text-center border border-gray-700">
                <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-4" />
                <p className="text-gray-400">加载实验数据中...</p>
              </div>
            )}

            {/* 数据展示 */}
            {taskData && !loadingData && (
              <>
                {/* 回放控制 */}
                <PlaybackControls
                  isPlaying={isPlaying}
                  currentIndex={currentIndex}
                  totalFrames={taskData.chart_a.time.length}
                  currentTime={currentTime}
                  totalTime={totalTime}
                  playbackSpeed={playbackSpeed}
                  onPlayPause={() => (isPlaying ? pause() : play())}
                  onReset={reset}
                  onSeek={seek}
                  onSpeedChange={setSpeed}
                />

                {/* 图表A */}
                <div className="space-y-2">
                  <h2 className="text-xl font-semibold text-cyan-400">
                    四大供能系统动态曲线
                  </h2>
                  <EnergyChart
                    data={taskData.chart_a}
                    currentIndex={currentIndex}
                    samplingRate={samplingInterval}
                  />
                </div>

                {/* 图表B */}
                <div className="space-y-2">
                  <h2 className="text-xl font-semibold text-cyan-400">
                    ATP总消耗与恢复曲线
                  </h2>
                  <ATPChart
                    data={taskData.chart_b}
                    currentIndex={currentIndex}
                    samplingRate={samplingInterval}
                  />
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};