import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { Task, Statistics as StatsType } from '@/types/schema';
import { BarChart3, PieChart, TrendingUp, Users, Activity, AlertCircle, Loader2, Download } from 'lucide-react';

/**
 * 统计分析页面（教师端）
 * - 班级统计
 * - 项目对比
 * - 供能分析
 * - 数据导出
 */
export const Statistics: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 统计数据
  const [stats, setStats] = useState({
    totalTasks: 0,
    totalStudents: 0,
    avgDuration: 0,
    completionRate: 0,
    projectDistribution: {} as Record<string, number>,
    energyDistribution: {
      PCr: 0,
      Gly: 0,
      CHO: 0,
      Fat: 0,
    },
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      console.log('Statistics - Loading tasks...');
      // 加载所有任务
      const tasksResponse = await api.get('/tasks/');
      console.log('Statistics - API Response:', tasksResponse.data);
      
      // 处理不同的响应格式
      let taskList: Task[] = [];
      if (Array.isArray(tasksResponse.data)) {
        taskList = tasksResponse.data;
      } else if (tasksResponse.data && Array.isArray(tasksResponse.data.results)) {
        // 分页格式
        taskList = tasksResponse.data.results;
      } else if (tasksResponse.data && typeof tasksResponse.data === 'object') {
        // 可能是单个对象，转换为数组
        taskList = [tasksResponse.data];
      }
      
      console.log('Statistics - Processed task list:', taskList.length, 'tasks');
      setTasks(taskList);

      // 计算统计数据
      calculateStats(taskList);
    } catch (err: any) {
      console.error('Statistics - Load error:', err);
      setError('加载统计数据失败：' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (taskList: Task[]) => {
    const completedTasks = taskList.filter(t => t.status === 2);
    const uniqueStudents = new Set(taskList.map(t => t.experiment_config.id)).size;

    // 项目分布
    const projectDist: Record<string, number> = {};
    taskList.forEach(task => {
      const key = `${task.experiment_config.project_type}-${task.experiment_config.subtype}`;
      projectDist[key] = (projectDist[key] || 0) + 1;
    });

    // 平均时长（已完成的任务）
    let totalDuration = 0;
    completedTasks.forEach(task => {
      if (task.completed_at && task.started_at) {
        const duration = new Date(task.completed_at).getTime() - new Date(task.started_at).getTime();
        totalDuration += duration / 1000; // 转换为秒
      }
    });
    const avgDuration = completedTasks.length > 0 ? totalDuration / completedTasks.length : 0;

    // 完成率
    const completionRate = taskList.length > 0 ? (completedTasks.length / taskList.length) * 100 : 0;

    setStats({
      totalTasks: taskList.length,
      totalStudents: uniqueStudents,
      avgDuration,
      completionRate,
      projectDistribution: projectDist,
      energyDistribution: {
        PCr: 25, // 示例数据，实际应从后端获取
        Gly: 30,
        CHO: 30,
        Fat: 15,
      },
    });
  };

  // 格式化时长
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}分${secs}秒`;
  };

  // 导出数据
  const handleExport = () => {
    const csvContent = [
      ['任务ID', '项目类型', '子类型', '状态', '创建时间', '完成时间'].join(','),
      ...tasks.map(task => [
        task.task_id,
        task.experiment_config.project_type,
        task.experiment_config.subtype,
        task.status_display,
        task.created_at,
        task.completed_at || '-',
      ].join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `statistics_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">加载统计数据中...</p>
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
              <BarChart3 className="w-8 h-8 text-cyan-400" />
              统计分析
            </h1>
            <p className="text-gray-400 mt-2">班级实验数据统计与分析</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg
                       transition-all flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              导出数据
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg
                       border border-gray-600 hover:border-gray-500 transition-all"
            >
              返回
            </button>
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="text-red-400">{error}</div>
          </div>
        )}

        {/* 概览卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-8 h-8 text-cyan-400" />
            </div>
            <div className="text-gray-400 text-sm mb-1">总实验数</div>
            <div className="text-3xl font-bold text-white">{stats.totalTasks}</div>
          </div>

          <div className="glass rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-emerald-400" />
            </div>
            <div className="text-gray-400 text-sm mb-1">参与学生</div>
            <div className="text-3xl font-bold text-white">{stats.totalStudents}</div>
          </div>

          <div className="glass rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 text-purple-400" />
            </div>
            <div className="text-gray-400 text-sm mb-1">完成率</div>
            <div className="text-3xl font-bold text-white">{stats.completionRate.toFixed(1)}%</div>
          </div>

          <div className="glass rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <PieChart className="w-8 h-8 text-yellow-400" />
            </div>
            <div className="text-gray-400 text-sm mb-1">平均时长</div>
            <div className="text-xl font-bold text-white">{formatDuration(stats.avgDuration)}</div>
          </div>
        </div>

        {/* 项目分布 */}
        <div className="glass rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-6">项目分布</h2>
          <div className="space-y-4">
            {Object.entries(stats.projectDistribution).map(([key, count]) => {
              const [type, subtype] = key.split('-');
              const percentage = (count / stats.totalTasks) * 100;
              return (
                <div key={key}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-300">
                      {type === 'race' ? '比赛' : '训练'} - {subtype}
                    </span>
                    <span className="text-cyan-400 font-mono">
                      {count} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-emerald-500 h-2 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 供能系统分析 */}
        <div className="glass rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-6">平均供能占比</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-5xl font-bold text-cyan-400 mb-2">
                {stats.energyDistribution.PCr}%
              </div>
              <div className="text-gray-400">磷酸原系统</div>
              <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-cyan-500 h-2 rounded-full"
                  style={{ width: `${stats.energyDistribution.PCr}%` }}
                />
              </div>
            </div>

            <div className="text-center">
              <div className="text-5xl font-bold text-yellow-400 mb-2">
                {stats.energyDistribution.Gly}%
              </div>
              <div className="text-gray-400">糖酵解系统</div>
              <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-yellow-500 h-2 rounded-full"
                  style={{ width: `${stats.energyDistribution.Gly}%` }}
                />
              </div>
            </div>

            <div className="text-center">
              <div className="text-5xl font-bold text-emerald-400 mb-2">
                {stats.energyDistribution.CHO}%
              </div>
              <div className="text-gray-400">糖有氧系统</div>
              <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-emerald-500 h-2 rounded-full"
                  style={{ width: `${stats.energyDistribution.CHO}%` }}
                />
              </div>
            </div>

            <div className="text-center">
              <div className="text-5xl font-bold text-purple-400 mb-2">
                {stats.energyDistribution.Fat}%
              </div>
              <div className="text-gray-400">脂肪有氧系统</div>
              <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${stats.energyDistribution.Fat}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 最近实验 */}
        <div className="glass rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-6">最近实验记录</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">任务ID</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">项目</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">状态</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">创建时间</th>
                </tr>
              </thead>
              <tbody>
                {tasks.slice(0, 10).map((task) => (
                  <tr
                    key={task.id}
                    className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
                  >
                    <td className="py-3 px-4 text-gray-300 font-mono text-sm">
                      {task.task_id.slice(0, 8)}...
                    </td>
                    <td className="py-3 px-4 text-white">
                      {task.experiment_config.project_type === 'race' ? '比赛' : '训练'} - {task.experiment_config.subtype}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          task.status === 2
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : task.status === 3
                            ? 'bg-red-500/20 text-red-400'
                            : task.status === 1
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-gray-500/20 text-gray-400'
                        }`}
                      >
                        {task.status_display}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-400 text-sm">
                      {new Date(task.created_at).toLocaleString('zh-CN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};