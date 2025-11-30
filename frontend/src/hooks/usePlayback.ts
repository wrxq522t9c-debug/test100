import { useEffect, useRef } from 'react';
import { useSimulationStore } from '../store/simulationStore';
import { getSamplingInterval } from '../lib/utils';

/**
 * 动态回放引擎Hook
 * 模拟实时数据生成效果
 */
export function usePlayback() {
  const {
    simulationData,
    isPlaying,
    currentIndex,
    playbackSpeed,
    setCurrentIndex,
    setPlaybackState,
  } = useSimulationStore();

  const intervalRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    if (!simulationData || !isPlaying || isDraggingRef.current) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const totalPoints = simulationData.chart_a.time.length;
    
    if (currentIndex >= totalPoints - 1) {
      setPlaybackState(false);
      return;
    }

    // 计算推进间隔
    const samplingInterval = getSamplingInterval(simulationData.sampling_rate);
    const interval = (samplingInterval * 1000) / playbackSpeed;

    intervalRef.current = window.setInterval(() => {
      setCurrentIndex(Math.min(currentIndex + 1, totalPoints - 1));
    }, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [simulationData, isPlaying, currentIndex, playbackSpeed]);

  // 拖拽控制
  const handleDragStart = () => {
    isDraggingRef.current = true;
    if (isPlaying) {
      setPlaybackState(false);
    }
  };

  const handleDragEnd = () => {
    isDraggingRef.current = false;
  };

  return {
    handleDragStart,
    handleDragEnd,
  };
}