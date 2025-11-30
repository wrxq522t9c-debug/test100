import React, { useState, useEffect } from 'react';
import { EnergyChart, ATPChart } from '@/components/charts';
import { PlaybackControls } from '@/components/playback';
import { usePlaybackStandalone } from '@/hooks/usePlaybackStandalone';
import { SimulationData } from '@/types/schema';

/**
 * 图表测试页面
 * 用于测试EnergyChart、ATPChart和PlaybackControls组件
 */
export const ChartTest: React.FC = () => {
  // 生成模拟数据（100个数据点，模拟10秒的运动）
  const generateMockData = (): SimulationData => {
    const points = 100;
    const data: SimulationData = {
      task_id: 'test-task-001',
      sampling_rate: '0.1s',
      chart_a: {
        time: [],
        P_PCr: [],
        P_Gly: [],
        P_CHO: [],
        P_Fat: [],
        Level_PCr: [],
        Level_Lac: [],
        VO2: [],
        Gap: [],
      },
      chart_b: {
        time: [],
        ATP_net_rate: [],
        ATP_cumulative: [],
        ATP_pool: [],
        ATP_net_change: [],
      },
    };

    for (let i = 0; i < points; i++) {
      const t = i * 0.1; // 0.1秒间隔
      data.chart_a.time.push(t);
      data.chart_b.time.push(t);

      // 模拟四大供能系统（随时间变化）
      data.chart_a.P_PCr.push(Math.max(0, 10 - t * 0.8)); // PCr逐渐下降
      data.chart_a.P_Gly.push(Math.min(8, t * 0.5)); // 糖酵解逐渐上升
      data.chart_a.P_CHO.push(5 + Math.sin(t * 0.5) * 2); // 糖有氧波动
      data.chart_a.P_Fat.push(2 + Math.cos(t * 0.3) * 1); // 脂肪有氧缓慢变化

      // 模拟生理状态量
      data.chart_a.Level_PCr.push(Math.max(5, 20 - t * 1.2)); // PCr库存下降
      data.chart_a.Level_Lac.push(Math.min(12, 2 + t * 0.8)); // 乳酸上升
      data.chart_a.VO2.push(Math.min(65, 30 + t * 2)); // VO2上升
      data.chart_a.Gap.push(5 - t * 0.3); // 供需缺口缩小

      // 模拟ATP池变化（从25开始逐渐下降）
      const atpPool = Math.max(15, 25 - t * 0.8); // ATP池从25降到15
      const netChange = t < 5 ? -0.8 : 0.2; // 前5秒消耗，后5秒轻微恢复
      
      data.chart_b.ATP_pool.push(atpPool);
      data.chart_b.ATP_net_change.push(netChange);
      
      // 保留旧字段以兼容
      data.chart_b.ATP_net_rate.push(netChange);
      data.chart_b.ATP_cumulative.push(25 - atpPool);
    }

    return data;
  };

  const [mockData] = useState<SimulationData>(generateMockData());
  const samplingInterval = 0.1; // 0.1秒采样率

  // 使用独立回放Hook
  const {
    currentIndex,
    isPlaying,
    playbackSpeed,
    play,
    pause,
    reset,
    seek,
    setSpeed,
  } = usePlaybackStandalone(mockData.chart_a.time.length, samplingInterval);

  const currentTime = mockData.chart_a.time[currentIndex] || 0;
  const totalTime = mockData.chart_a.time[mockData.chart_a.time.length - 1] || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* 页面标题 */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
            图表组件测试
          </h1>
          <p className="text-gray-400">
            测试 EnergyChart、ATPChart 和 PlaybackControls 组件
          </p>
        </div>

        {/* 回放控制 */}
        <PlaybackControls
          isPlaying={isPlaying}
          currentIndex={currentIndex}
          totalFrames={mockData.chart_a.time.length}
          currentTime={currentTime}
          totalTime={totalTime}
          playbackSpeed={playbackSpeed}
          onPlayPause={() => (isPlaying ? pause() : play())}
          onReset={reset}
          onSeek={seek}
          onSpeedChange={setSpeed}
        />

        {/* 四大供能系统图表 */}
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-cyan-400">
            图表A：四大供能系统动态曲线
          </h2>
          <EnergyChart
            data={mockData.chart_a}
            currentIndex={currentIndex}
            samplingRate={samplingInterval}
          />
        </div>

        {/* ATP消耗与恢复图表 */}
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-cyan-400">
            图表B：ATP总消耗与恢复曲线
          </h2>
          <ATPChart
            data={mockData.chart_b}
            currentIndex={currentIndex}
            samplingRate={samplingInterval}
          />
        </div>

        {/* 数据信息 */}
        <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-cyan-400 mb-4">
            当前数据信息
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-400">当前时间</div>
              <div className="text-white font-mono">{currentTime.toFixed(1)}s</div>
            </div>
            <div>
              <div className="text-gray-400">当前帧</div>
              <div className="text-white font-mono">
                {currentIndex + 1} / {mockData.chart_a.time.length}
              </div>
            </div>
            <div>
              <div className="text-gray-400">采样率</div>
              <div className="text-white font-mono">{mockData.sampling_rate}</div>
            </div>
            <div>
              <div className="text-gray-400">播放速度</div>
              <div className="text-white font-mono">{playbackSpeed}x</div>
            </div>
          </div>
        </div>

        {/* 返回按钮 */}
        <div className="text-center">
          <button
            onClick={() => window.history.back()}
            className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg
                     border border-gray-600 hover:border-gray-500 transition-all"
          >
            返回Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};