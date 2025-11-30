import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useSimulationStore } from '@/store/simulationStore';
import { usePlayback } from '@/hooks/usePlayback';
import api from '@/lib/axios';
import { SimulationRequest, SimulationResponse, SimulationData, TaskStatusResponse, ProjectType, RaceSubtype, TrainingSubtype } from '@/types/schema';
import { EnergyChart, ATPChart } from '@/components/charts';
import { PlaybackControls } from '@/components/playback';
import { Play, Settings, AlertCircle, Loader2 } from 'lucide-react';
import { getSamplingInterval } from '@/lib/utils';

/**
 * 模拟实验页面 - 核心功能页面
 * - 模式选择（比赛/训练）
 * - 参数配置
 * - 触发模拟
 * - 轮询任务状态
 * - 数据可视化
 * - 回放控制
 */
export const Simulate: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    simulationData,
    isPlaying,
    currentIndex,
    playbackSpeed,
    setSimulationData,
    setCurrentIndex,
    setPlaybackState,
    setPlaybackSpeed,
    resetSimulation,
  } = useSimulationStore();

  // 模拟配置状态
  const [projectType, setProjectType] = useState<ProjectType>('race');
  const [raceSubtype, setRaceSubtype] = useState<RaceSubtype>('100m');
  const [trainingSubtype, setTrainingSubtype] = useState<TrainingSubtype>('E');
  const [trainingIntensity, setTrainingIntensity] = useState<number>(69); // E跑默认69%
  const [intervalConfig, setIntervalConfig] = useState({
    duration: 30, // 秒
    rest: 60, // 秒
    repeats: 5,
  });

  // 任务状态
  const [taskId, setTaskId] = useState<string>('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPolling, setIsPolling] = useState(false);

  // 使用回放Hook
  usePlayback();

  // 轮询任务状态
  useEffect(() => {
    if (!taskId || !isPolling) return;

    const pollInterval = setInterval(async () => {
      try {
        const response = await api.get<TaskStatusResponse>(`/task/${taskId}/`);
        const { status, result_url, error: taskError } = response.data;

        if (status === 2) {
          // 任务完成，获取数据
          const dataResponse = await api.get<SimulationData>(`/data/${taskId}/`);
          console.log('数据加载完成，数据点数量:', dataResponse.data.chart_a.time.length);
          setSimulationData(dataResponse.data);
          console.log('setSimulationData调用后，currentIndex应该被重置为0');
          setIsPolling(false);
          setError('');
        } else if (status === 3) {
          // 任务失败
          setError(taskError || '模拟计算失败');
          setIsPolling(false);
        }
        // status === 0 或 1 继续轮询
      } catch (err: any) {
        setError(err.response?.data?.detail || '获取任务状态失败');
        setIsPolling(false);
      }
    }, 3000); // 每3秒轮询一次

    return () => clearInterval(pollInterval);
  }, [taskId, isPolling, setSimulationData]);
  
  // 调试：监控currentIndex变化
  useEffect(() => {
    if (simulationData) {
      console.log('currentIndex变化:', currentIndex, '/', simulationData.chart_a.time.length);
    }
  }, [currentIndex, simulationData]);

  // 训练强度范围
  const TRAINING_INTENSITY_RANGES: Record<TrainingSubtype, { min: number; max: number; default: number }> = {
    E: { min: 65, max: 79, default: 69 },
    M: { min: 80, max: 89, default: 84 },
    T: { min: 88, max: 92, default: 90 },
    I: { min: 95, max: 100, default: 98 },
    R: { min: 105, max: 120, default: 110 },
  };

  // 处理项目类型切换
  const handleProjectTypeChange = (type: ProjectType) => {
    setProjectType(type);
    setError('');
  };

  // 处理训练类型切换
  const handleTrainingSubtypeChange = (subtype: TrainingSubtype) => {
    setTrainingSubtype(subtype);
    setTrainingIntensity(TRAINING_INTENSITY_RANGES[subtype].default);
  };

  // 触发模拟
  const handleStartSimulation = async () => {
    setError('');
    setIsSubmitting(true);

    try {
      // 构建请求参数
      const request: SimulationRequest = {
        experiment_config: {
          project_type: projectType,
          subtype: projectType === 'race' ? raceSubtype : trainingSubtype,
          params:
            projectType === 'race'
              ? {}
              : trainingSubtype === 'I' || trainingSubtype === 'R'
              ? {
                  intensity: trainingIntensity,
                  duration: intervalConfig.duration,
                  rest: intervalConfig.rest,
                  repeats: intervalConfig.repeats,
                }
              : {
                  intensity: trainingIntensity,
                },
        },
      };

      // 发送模拟请求
      const response = await api.post<SimulationResponse>('/simulate/', request);
      const { task_id } = response.data;

      setTaskId(task_id);
      resetSimulation();
      setIsPolling(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || '启动模拟失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 回放控制函数
  const handlePlayPause = () => {
    setPlaybackState(!isPlaying);
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setPlaybackState(false);
  };

  const handleSeek = (index: number) => {
    setCurrentIndex(index);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
  };

  // 计算当前时间和总时间
  const currentTime = simulationData?.chart_a.time[currentIndex] || 0;
  const totalTime = simulationData?.chart_a.time[simulationData.chart_a.time.length - 1] || 0;
  const samplingInterval = simulationData ? getSamplingInterval(simulationData.sampling_rate) : 0.1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* 页面头部 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
              模拟实验
            </h1>
            <p className="text-gray-400 mt-2">运动能量代谢动态模拟</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/parameters')}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg
                       border border-gray-600 hover:border-gray-500 transition-all
                       flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              参数设置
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

        {/* 配置面板 */}
        <div className="glass rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-6">实验配置</h2>

          {/* 模式选择 */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                选择模式
              </label>
              <div className="flex gap-4">
                <button
                  onClick={() => handleProjectTypeChange('race')}
                  className={`flex-1 px-6 py-4 rounded-lg border-2 transition-all
                    ${
                      projectType === 'race'
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                        : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'
                    }`}
                >
                  <div className="text-2xl mb-2">🏃</div>
                  <div className="font-semibold">模拟比赛</div>
                  <div className="text-xs mt-1 opacity-75">
                    100m / 200m / 400m / 800m / 1500m / 马拉松
                  </div>
                </button>

                <button
                  onClick={() => handleProjectTypeChange('training')}
                  className={`flex-1 px-6 py-4 rounded-lg border-2 transition-all
                    ${
                      projectType === 'training'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'
                    }`}
                >
                  <div className="text-2xl mb-2">💪</div>
                  <div className="font-semibold">模拟训练</div>
                  <div className="text-xs mt-1 opacity-75">
                    E跑 / M跑 / T跑 / I跑 / R跑
                  </div>
                </button>
              </div>
            </div>

            {/* 比赛项目选择 */}
            {projectType === 'race' && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  选择比赛项目
                </label>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                  {(['100m', '200m', '400m', '800m', '1500m', 'marathon'] as RaceSubtype[]).map(
                    (race) => (
                      <button
                        key={race}
                        onClick={() => setRaceSubtype(race)}
                        className={`px-4 py-3 rounded-lg border-2 transition-all font-medium
                          ${
                            raceSubtype === race
                              ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                              : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'
                          }`}
                      >
                        {race === 'marathon' ? '马拉松' : race}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {/* 训练类型选择 */}
            {projectType === 'training' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    选择训练类型
                  </label>
                  <div className="grid grid-cols-5 gap-3">
                    {(['E', 'M', 'T', 'I', 'R'] as TrainingSubtype[]).map((training) => (
                      <button
                        key={training}
                        onClick={() => handleTrainingSubtypeChange(training)}
                        className={`px-4 py-3 rounded-lg border-2 transition-all font-medium
                          ${
                            trainingSubtype === training
                              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                              : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'
                          }`}
                      >
                        {training}跑
                      </button>
                    ))}
                  </div>
                </div>

                {/* 训练强度 */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    训练强度：{trainingIntensity}% VO₂max
                  </label>
                  <input
                    type="range"
                    min={TRAINING_INTENSITY_RANGES[trainingSubtype].min}
                    max={TRAINING_INTENSITY_RANGES[trainingSubtype].max}
                    value={trainingIntensity}
                    onChange={(e) => setTrainingIntensity(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer
                             [&::-webkit-slider-thumb]:appearance-none
                             [&::-webkit-slider-thumb]:w-4
                             [&::-webkit-slider-thumb]:h-4
                             [&::-webkit-slider-thumb]:rounded-full
                             [&::-webkit-slider-thumb]:bg-emerald-500
                             [&::-webkit-slider-thumb]:cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{TRAINING_INTENSITY_RANGES[trainingSubtype].min}%</span>
                    <span>{TRAINING_INTENSITY_RANGES[trainingSubtype].max}%</span>
                  </div>
                </div>

                {/* 间歇训练配置 (I跑和R跑) */}
                {(trainingSubtype === 'I' || trainingSubtype === 'R') && (
                  <div className="bg-gray-800/50 rounded-lg p-4 space-y-4">
                    <h3 className="text-sm font-medium text-emerald-400">间歇训练配置</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-gray-400 mb-2">
                          快跑时间 (秒)
                        </label>
                        <input
                          type="number"
                          value={intervalConfig.duration}
                          onChange={(e) =>
                            setIntervalConfig({
                              ...intervalConfig,
                              duration: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg
                                   text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-2">
                          休息时间 (秒)
                        </label>
                        <input
                          type="number"
                          value={intervalConfig.rest}
                          onChange={(e) =>
                            setIntervalConfig({
                              ...intervalConfig,
                              rest: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg
                                   text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-2">重复次数</label>
                        <input
                          type="number"
                          value={intervalConfig.repeats}
                          onChange={(e) =>
                            setIntervalConfig({
                              ...intervalConfig,
                              repeats: parseInt(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg
                                   text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* 开始按钮 */}
          <div className="mt-6">
            <button
              onClick={handleStartSimulation}
              disabled={isSubmitting || isPolling}
              className="w-full px-6 py-4 bg-gradient-to-r from-cyan-500 to-emerald-500
                       hover:from-cyan-600 hover:to-emerald-600 text-white rounded-lg
                       transition-all font-semibold text-lg shadow-lg
                       hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed
                       flex items-center justify-center gap-3"
            >
              {isSubmitting || isPolling ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>
                    {isSubmitting ? '提交中...' : '计算中，请稍候...'}
                  </span>
                </>
              ) : (
                <>
                  <Play className="w-6 h-6" />
                  <span>开始模拟</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 数据可视化区域 */}
        {simulationData && (
          <>
            {/* 回放控制 */}
            <PlaybackControls
              isPlaying={isPlaying}
              currentIndex={currentIndex}
              totalFrames={simulationData.chart_a.time.length}
              currentTime={currentTime}
              totalTime={totalTime}
              playbackSpeed={playbackSpeed}
              onPlayPause={handlePlayPause}
              onReset={handleReset}
              onSeek={handleSeek}
              onSpeedChange={handleSpeedChange}
            />

            {/* 图表A：四大供能系统 */}
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-cyan-400">
                四大供能系统动态曲线
              </h2>
              <EnergyChart
                data={simulationData.chart_a}
                currentIndex={currentIndex}
                samplingRate={samplingInterval}
              />
            </div>

            {/* 图表B：ATP消耗与恢复 */}
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-cyan-400">
                ATP总消耗与恢复曲线
              </h2>
              <ATPChart
                data={simulationData.chart_b}
                currentIndex={currentIndex}
                samplingRate={samplingInterval}
              />
            </div>
          </>
        )}

        {/* 空状态提示 */}
        {!simulationData && !isPolling && (
          <div className="glass rounded-lg p-12 text-center border border-gray-700">
            <div className="text-6xl mb-4">🏃‍♂️</div>
            <h3 className="text-xl font-semibold text-white mb-2">
              准备开始模拟实验
            </h3>
            <p className="text-gray-400">
              选择模式和项目，点击"开始模拟"按钮
            </p>
          </div>
        )}
      </div>
    </div>
  );
};