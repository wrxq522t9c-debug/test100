import React, { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { SimulationData } from '@/types/schema';
import { detectExhaustion } from '@/lib/utils';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface EnergyChartProps {
  data: SimulationData['chart_a'];
  currentIndex: number;
  samplingRate: number;
}

/**
 * 四大供能系统动态曲线图表
 * - 左Y轴：功率（mmol ATP·kg⁻¹·s⁻¹）- P_PCr, P_Gly, P_CHO, P_Fat
 * - 右Y轴：生理状态量 - Level_PCr, Level_Lac, VO2, Gap
 * - 支持力竭检测（血乳酸≥Lac_tol时标红）
 */
export const EnergyChart: React.FC<EnergyChartProps> = ({
  data,
  currentIndex,
  samplingRate,
}) => {
  const chartRef = useRef<ChartJS<'line'>>(null);

  // 检测力竭状态
  const exhaustionResult = detectExhaustion(data.Level_Lac, 15.0);
  const isExhausted = exhaustionResult.exhausted && currentIndex >= exhaustionResult.index;

  // 截取当前播放进度的数据
  const visibleData = {
    time: data.time.slice(0, currentIndex + 1),
    P_PCr: data.P_PCr.slice(0, currentIndex + 1),
    P_Gly: data.P_Gly.slice(0, currentIndex + 1),
    P_CHO: data.P_CHO.slice(0, currentIndex + 1),
    P_Fat: data.P_Fat.slice(0, currentIndex + 1),
    Level_PCr: data.Level_PCr.slice(0, currentIndex + 1),
    Level_Lac: data.Level_Lac.slice(0, currentIndex + 1),
    VO2: data.VO2.slice(0, currentIndex + 1),
    Gap: data.Gap.slice(0, currentIndex + 1),
  };

  // Chart.js 配置 - 仅显示四大供能系统功率
  const chartData = {
    labels: visibleData.time.map((t: number) => t.toFixed(1)),
    datasets: [
      {
        label: '磷酸原功率 (P_PCr)',
        data: visibleData.P_PCr,
        borderColor: '#06b6d4', // cyan
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        borderWidth: 3,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
      },
      {
        label: '糖酵解功率 (P_Gly)',
        data: visibleData.P_Gly,
        borderColor: '#f59e0b', // amber
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderWidth: 3,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
      },
      {
        label: '糖有氧功率 (P_CHO)',
        data: visibleData.P_CHO,
        borderColor: '#10b981', // emerald
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 3,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
      },
      {
        label: '脂肪有氧功率 (P_Fat)',
        data: visibleData.P_Fat,
        borderColor: '#8b5cf6', // violet
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        borderWidth: 3,
        pointRadius: 0,
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: samplingRate * 500, // 动画时长 = 采样率 × 500ms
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
            size: 11,
          },
          usePointStyle: true,
          padding: 10,
        },
      },
      title: {
        display: true,
        text: '四大供能系统动态曲线',
        color: '#06b6d4',
        font: {
          size: 18,
          weight: 'bold',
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
            const label = context.dataset.label || '';
            const value = (context.parsed.y ?? 0).toFixed(2);
            return `${label}: ${value} mmol ATP·kg⁻¹·s⁻¹`;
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
            size: 12,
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
        type: 'linear',
        title: {
          display: true,
          text: '功率 (mmol ATP·kg⁻¹·s⁻¹)',
          color: '#06b6d4',
          font: {
            size: 14,
            weight: 'bold',
          },
        },
        ticks: {
          color: '#9ca3af',
        },
        grid: {
          color: 'rgba(75, 85, 99, 0.3)',
        },
      },
    },
  };

  return (
    <div className="w-full h-[500px] bg-gray-900/50 rounded-lg p-4 border border-gray-700">
      <Line ref={chartRef} data={chartData} options={options} />
    </div>
  );
};