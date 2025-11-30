import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { User, SnapshotResponse } from '@/types/schema';
import { Activity, RefreshCw, AlertCircle, Loader2, TrendingUp, Zap, Droplet } from 'lucide-react';

/**
 * 实验监测页面（教师端）
 * - 实时监控学生实验
 * - 快照轮询（每30秒）
 * - 学生列表展示
 * - 当前进度显示
 * - 生理指标监控
 */
export const Monitor: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [students, setStudents] = useState<User[]>([]);
  const [snapshots, setSnapshots] = useState<Record<number, SnapshotResponse>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isPolling, setIsPolling] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // 加载学生列表
  useEffect(() => {
    loadStudents();
  }, []);

  // 轮询快照
  useEffect(() => {
    if (students.length === 0) return;

    // 立即加载一次
    loadSnapshots();

    // 每30秒轮询一次
    const interval = setInterval(() => {
      loadSnapshots();
    }, 30000);

    return () => clearInterval(interval);
  }, [students]);

  const loadStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/users/');
      console.log('Monitor - API Response:', response.data); // 调试日志
      
      // 处理不同的响应格式
      let userList: User[] = [];
      if (Array.isArray(response.data)) {
        userList = response.data;
      } else if (response.data && Array.isArray(response.data.results)) {
        // 分页格式
        userList = response.data.results;
      } else if (response.data && typeof response.data === 'object') {
        // 可能是单个对象，转换为数组
        userList = [response.data];
      }
      
      // 只显示学生
      const studentList = userList.filter(u => u.role === 'student');
      setStudents(studentList);
    } catch (err: any) {
      console.error('Monitor - Load students error:', err);
      setError('加载学生列表失败：' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const loadSnapshots = async () => {
    setIsPolling(true);
    const newSnapshots: Record<number, SnapshotResponse> = {};

    try {
      // 并发获取所有学生的快照
      const promises = students.map(async (student) => {
        try {
          const response = await api.get<SnapshotResponse>(`/snapshots/${student.id}/`);
          newSnapshots[student.id] = response.data;
        } catch (err) {
          // 学生没有实验时返回404，这是正常的
          newSnapshots[student.id] = { status: '未开始' };
        }
      });

      await Promise.all(promises);
      setSnapshots(newSnapshots);
      setLastUpdate(new Date());
    } catch (err: any) {
      console.error('加载快照失败:', err);
    } finally {
      setIsPolling(false);
    }
  };

  // 手动刷新
  const handleRefresh = () => {
    loadSnapshots();
  };

  // 格式化时间
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 格式化更新时间
  const formatLastUpdate = (): string => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - lastUpdate.getTime()) / 1000);
    if (diff < 60) return `${diff}秒前`;
    const mins = Math.floor(diff / 60);
    return `${mins}分钟前`;
  };

  // 获取状态颜色
  const getStatusColor = (snapshot: SnapshotResponse) => {
    if (snapshot.status === '未开始') return 'text-gray-400';
    if (snapshot.Level_Lac && snapshot.Level_Lac >= 12) return 'text-red-400';
    if (snapshot.Level_Lac && snapshot.Level_Lac >= 8) return 'text-yellow-400';
    return 'text-emerald-400';
  };

  // 获取状态图标
  const getStatusIcon = (snapshot: SnapshotResponse) => {
    if (snapshot.status === '未开始') {
      return <Activity className="w-5 h-5 text-gray-400" />;
    }
    return <Zap className="w-5 h-5 text-cyan-400 animate-pulse" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">加载监测数据中...</p>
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
              <Activity className="w-8 h-8 text-cyan-400" />
              实验监测
            </h1>
            <p className="text-gray-400 mt-2">实时监控学生实验进度</p>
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

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass rounded-lg p-4 border border-gray-700">
            <div className="text-gray-400 text-sm mb-1">总学生数</div>
            <div className="text-3xl font-bold text-white">{students.length}</div>
          </div>
          <div className="glass rounded-lg p-4 border border-gray-700">
            <div className="text-gray-400 text-sm mb-1">进行中</div>
            <div className="text-3xl font-bold text-cyan-400">
              {Object.values(snapshots).filter(s => s.status !== '未开始').length}
            </div>
          </div>
          <div className="glass rounded-lg p-4 border border-gray-700">
            <div className="text-gray-400 text-sm mb-1">未开始</div>
            <div className="text-3xl font-bold text-gray-400">
              {Object.values(snapshots).filter(s => s.status === '未开始').length}
            </div>
          </div>
          <div className="glass rounded-lg p-4 border border-gray-700">
            <div className="text-gray-400 text-sm mb-1">最后更新</div>
            <div className="text-lg font-bold text-emerald-400">{formatLastUpdate()}</div>
          </div>
        </div>

        {/* 刷新按钮 */}
        <div className="flex justify-end">
          <button
            onClick={handleRefresh}
            disabled={isPolling}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg
                     transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${isPolling ? 'animate-spin' : ''}`} />
            {isPolling ? '刷新中...' : '手动刷新'}
          </button>
        </div>

        {/* 学生监控列表 */}
        <div className="glass rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-6">学生实验状态</h2>

          {students.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">暂无学生</p>
              <button
                onClick={() => navigate('/students')}
                className="mt-4 px-6 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg
                         transition-all"
              >
                添加学生
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {students.map((student) => {
                const snapshot = snapshots[student.id] || { status: '未开始' };
                const isActive = snapshot.status !== '未开始';

                return (
                  <div
                    key={student.id}
                    className={`bg-gray-800/50 rounded-lg p-4 border-2 transition-all ${
                      isActive
                        ? 'border-cyan-500/50 hover:border-cyan-500'
                        : 'border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    {/* 学生信息 */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(snapshot)}
                        <div>
                          <div className="text-white font-medium">{student.username}</div>
                          {student.class_name && (
                            <div className="text-xs text-gray-400">{student.class_name}</div>
                          )}
                        </div>
                      </div>
                      <div className={`text-sm font-medium ${getStatusColor(snapshot)}`}>
                        {isActive ? '进行中' : '未开始'}
                      </div>
                    </div>

                    {/* 实验数据 */}
                    {isActive && snapshot.current_time !== undefined ? (
                      <div className="space-y-2">
                        {/* 当前时间 */}
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">当前时间</span>
                          <span className="text-white font-mono">
                            {formatTime(snapshot.current_time)}
                          </span>
                        </div>

                        {/* PCr库存 */}
                        {snapshot.Level_PCr !== undefined && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-400 flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" />
                                PCr库存
                              </span>
                              <span className="text-cyan-400 font-mono">
                                {snapshot.Level_PCr.toFixed(1)} mmol/kg
                              </span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2">
                              <div
                                className="bg-cyan-500 h-2 rounded-full transition-all"
                                style={{
                                  width: `${Math.max(0, Math.min(100, (snapshot.Level_PCr / 20) * 100))}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {/* 血乳酸 */}
                        {snapshot.Level_Lac !== undefined && (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-400 flex items-center gap-1">
                                <Droplet className="w-3 h-3" />
                                血乳酸
                              </span>
                              <span
                                className={`font-mono ${
                                  snapshot.Level_Lac >= 12
                                    ? 'text-red-400'
                                    : snapshot.Level_Lac >= 8
                                    ? 'text-yellow-400'
                                    : 'text-emerald-400'
                                }`}
                              >
                                {snapshot.Level_Lac.toFixed(1)} mmol/L
                              </span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full transition-all ${
                                  snapshot.Level_Lac >= 12
                                    ? 'bg-red-500'
                                    : snapshot.Level_Lac >= 8
                                    ? 'bg-yellow-500'
                                    : 'bg-emerald-500'
                                }`}
                                style={{
                                  width: `${Math.min(100, (snapshot.Level_Lac / 15) * 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {/* 供能占比 */}
                        {snapshot.energy_ratio && (
                          <div className="mt-3 pt-3 border-t border-gray-700">
                            <div className="text-xs text-gray-400 mb-2">供能占比</div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div className="flex justify-between">
                                <span className="text-gray-400">PCr:</span>
                                <span className="text-cyan-400">
                                  {snapshot.energy_ratio.PCr.toFixed(1)}%
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">糖酵解:</span>
                                <span className="text-yellow-400">
                                  {snapshot.energy_ratio.Gly.toFixed(1)}%
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">糖有氧:</span>
                                <span className="text-emerald-400">
                                  {snapshot.energy_ratio.CHO.toFixed(1)}%
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-400">脂肪:</span>
                                <span className="text-purple-400">
                                  {snapshot.energy_ratio.Fat.toFixed(1)}%
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 剩余距离/时间 */}
                        {snapshot.remaining !== undefined && (
                          <div className="mt-2 text-xs text-gray-400 text-center">
                            剩余: {snapshot.remaining.toFixed(0)}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500 text-sm">
                        学生尚未开始实验
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 自动刷新提示 */}
        <div className="glass rounded-lg p-4 border border-cyan-500/30">
          <div className="flex items-center gap-2 text-cyan-400 text-sm">
            <RefreshCw className="w-4 h-4" />
            <span>自动刷新：每30秒更新一次数据</span>
          </div>
        </div>
      </div>
    </div>
  );
};