import { useState, useEffect, useRef } from 'react';

/**
 * 独立的回放引擎Hook
 * 不依赖全局store，可用于测试和独立组件
 */
export function usePlaybackStandalone(totalFrames: number, samplingInterval: number) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  
  const intervalRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  // 播放逻辑
  useEffect(() => {
    if (!isPlaying || isDraggingRef.current) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    if (currentIndex >= totalFrames - 1) {
      setIsPlaying(false);
      return;
    }

    // 计算推进间隔
    const interval = (samplingInterval * 1000) / playbackSpeed;

    intervalRef.current = window.setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= totalFrames - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, currentIndex, playbackSpeed, totalFrames, samplingInterval]);

  // 控制函数
  const play = () => {
    if (currentIndex >= totalFrames - 1) {
      setCurrentIndex(0);
    }
    setIsPlaying(true);
  };

  const pause = () => {
    setIsPlaying(false);
  };

  const reset = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  const seek = (index: number) => {
    setCurrentIndex(Math.max(0, Math.min(index, totalFrames - 1)));
  };

  const setSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
  };

  const handleDragStart = () => {
    isDraggingRef.current = true;
    if (isPlaying) {
      setIsPlaying(false);
    }
  };

  const handleDragEnd = () => {
    isDraggingRef.current = false;
  };

  return {
    currentIndex,
    isPlaying,
    playbackSpeed,
    play,
    pause,
    reset,
    seek,
    setSpeed,
    handleDragStart,
    handleDragEnd,
  };
}