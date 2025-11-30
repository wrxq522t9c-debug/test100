import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { SimulationData } from '@/types/schema';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ATPChartProps {
  data: SimulationData['chart_b'];
  currentIndex: number;
  samplingRate: number;
}

/**
 * ATP池总量变化曲线图表
 * - 显示ATP池的实时总量（mmol/kg）
 * - 短跑：持续下降（无恢复）
 * - 长跑：可能有轻微恢复阶段
 */
export const ATPChart: React.FC<ATPChartProps> = ({
  data,
  currentIndex,
  samplingRate,
}) => {
  // 截取当前播放进度的数据
  const visibleData = {
    time: data.time.slice(0, currentIndex + 1),
    ATP_pool: data.ATP_pool.slice(0, currentIndex + 1),
  };

  // 计算ATP池的初始值和当前值
  const initialATP = visibleData.ATP_pool[0] || 7.0;
  const currentATP = visibleData.ATP_pool[visibleData.ATP_pool.length - 1] || initialATP;
  const atpChange = currentATP - initialATP;
  const atpChangePercent = ((atpChange / initialATP) * 100).toFixed(1);

  // 找出最低点
  const minATP = Math.min(...visibleData.ATP_pool);
  const maxDepletion = initialATP - minATP;
  const maxDepletionPercent = ((maxDepletion / initialATP) * 100).toFixed(1);

  // Chart.js 配置
  const chartData = {
    labels: visibleData.time.map((t: number) => t.toFixed(1)),
    datasets: [
      {
        label: 'ATP池总量',
        data: visibleData.ATP_pool,
        borderColor: '#06b6d4',
        backgroundColor: (context: any) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, 'rgba(6, 182, 212, 0.3)');
          gradient.addColorStop(1, 'rgba(6, 182, 212, 0.05)');
          return gradient;
        },
        borderWidth: 3,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
      },
      // 基线水平线（7 mmol/kg）
      {
        label: '基线水平 (7 mmol/kg)',
        data: visibleData.time.map(() => 7.0),
        borderColor: '#6b7280',
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointRadius: 0,
        borderDash: [10, 5],
        fill: false,
      },
      // 疲劳阈值线（3 mmol/kg）
      {
        label: '疲劳阈值 (3 mmol/kg)',
        data: visibleData.time.map(() => 3.0),
        borderColor: '#ef4444',
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointRadius: 0,
        borderDash: [5, 5],
        fill: false,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: samplingRate * 500,
      easing: 'easeInOutQuad',
    },
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#e5e7eb',
          font: {
            size: 12,
          },
          usePointStyle: true,
          padding: 15,
        },
      },
      title: {
        display: true,
        text: 'ATP池总量变化',
        color: '#06b6d4',
        font: {
          size: 18,
          weight: 'bold',
        },
        padding: {
          top: 10,
          bottom: 20,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        titleColor: '#06b6d4',
        bodyColor: '#e5e7eb',
        borderColor: '#374151',
        borderWidth: 1,
        padding: 12,
        displayColors: true,
        callbacks: {
          label: (context) => {
            const value = (context.parsed.y ?? 0).toFixed(2);
            const yValue = context.parsed.y ?? 0;
            const change = (yValue - initialATP).toFixed(2);
            const changeNum = parseFloat(change);
            const changePercent = (((yValue - initialATP) / initialATP) * 100).toFixed(1);
            return [
              `ATP池: ${value} mmol/kg`,
              `变化: ${changeNum >= 0 ? '+' : ''}${change} mmol/kg (${changePercent}%)`,
            ];
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: '时间 (s)',
          color: '#9ca3af',
          font: {
            size: 13,
          },
        },
        ticks: {
          color: '#9ca3af',
          maxTicksLimit: 20,
        },
        grid: {
          color: 'rgba(75, 85, 99, 0.3)',
        },
      },
      y: {
        title: {
          display: true,
          text: 'ATP池总量 (mmol/kg)',
          color: '#06b6d4',
          font: {
            size: 13,
          },
        },
        ticks: {
          color: '#06b6d4',
          callback: function (value) {
            return typeof value === 'number' ? value.toFixed(1) : value;
          },
        },
        grid: {
          color: 'rgba(6, 182, 212, 0.1)',
        },
        min: 0,
        max: 10,
      },
    },
  };

  return (
    <div className="w-full space-y-4">
      <div className="w-full h-[500px] bg-gray-900/50 rounded-lg p-4 border border-gray-700">
        <Line data={chartData} options={options} />
      </div>

      {/* 关键指标卡片 */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-cyan-900/20 border border-cyan-700/50 rounded-lg p-4">
          <div className="text-cyan-400 text-sm font-medium mb-1">初始ATP</div>
          <div className="text-2xl font-bold text-cyan-300">
            {initialATP.toFixed(2)}
          </div>
          <div className="text-xs text-gray-400 mt-1">mmol/kg</div>
        </div>

        <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4">
          <div className="text-blue-400 text-sm font-medium mb-1">当前ATP</div>
          <div className="text-2xl font-bold text-blue-300">
            {currentATP.toFixed(2)}
          </div>
          <div className="text-xs text-gray-400 mt-1">mmol/kg</div>
        </div>

        <div className={`${atpChange < 0 ? 'bg-red-900/20 border-red-700/50' : 'bg-emerald-900/20 border-emerald-700/50'} border rounded-lg p-4`}>
          <div className={`${atpChange < 0 ? 'text-red-400' : 'text-emerald-400'} text-sm font-medium mb-1`}>
            ATP变化
          </div>
          <div className={`text-2xl font-bold ${atpChange < 0 ? 'text-red-300' : 'text-emerald-300'}`}>
            {atpChange >= 0 ? '+' : ''}{atpChange.toFixed(2)}
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {parseFloat(atpChangePercent) >= 0 ? '+' : ''}{atpChangePercent}%
          </div>
        </div>

        <div className="bg-orange-900/20 border border-orange-700/50 rounded-lg p-4">
          <div className="text-orange-400 text-sm font-medium mb-1">最大消耗</div>
          <div className="text-2xl font-bold text-orange-300">
            {maxDepletion.toFixed(2)}
          </div>
          <div className="text-xs text-gray-400 mt-1">
            {maxDepletionPercent}% 消耗
          </div>
        </div>
      </div>

      {/* 说明文字 */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
        <div className="text-sm text-gray-300 space-y-2">
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
            <span><strong>ATP池总量</strong>：细胞内ATP总量，基线约7 mmol/kg</span>
          </p>
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
            <span><strong>基线水平</strong>：静息状态ATP池水平（7 mmol/kg）</span>
          </p>
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
            <span><strong>疲劳阈值</strong>：ATP池低于3 mmol/kg时出现严重疲劳</span>
          </p>
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
            <span><strong>短跑（100m/200m）</strong>：指数衰减，无恢复（高强度爆发，磷酸原系统主导）</span>
          </p>
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
            <span><strong>中距离（400m-1500m）</strong>：初期下降，后期轻微恢复（有氧系统逐渐介入）</span>
          </p>
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            <span><strong>马拉松</strong>：初始稳定→中期下降（30km"撞墙"）→后期恢复（脂肪氧化主导）</span>
          </p>
        </div>
      </div>
    </div>
  );
};