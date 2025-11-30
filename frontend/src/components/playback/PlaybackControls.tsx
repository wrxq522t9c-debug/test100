import React from 'react';
import { Play, Pause, RotateCcw, FastForward } from 'lucide-react';

interface PlaybackControlsProps {
  isPlaying: boolean;
  currentIndex: number;
  totalFrames: number;
  currentTime: number;
  totalTime: number;
  playbackSpeed: number;
  onPlayPause: () => void;
  onReset: () => void;
  onSeek: (index: number) => void;
  onSpeedChange: (speed: number) => void;
}

/**
 * 回放控制组件
 * - 播放/暂停按钮
 * - 进度条（可拖动）
 * - 倍速控制（0.5x, 1x, 2x, 4x）
 * - 时间显示（当前时间/总时间）
 * - 重置按钮
 */
export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  currentIndex,
  totalFrames,
  currentTime,
  totalTime,
  playbackSpeed,
  onPlayPause,
  onReset,
  onSeek,
  onSpeedChange,
}) => {
  // 格式化时间（秒 -> MM:SS）
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  // 进度百分比
  const progress = totalFrames > 0 ? (currentIndex / totalFrames) * 100 : 0;

  // 处理进度条拖动
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newIndex = parseInt(e.target.value, 10);
    onSeek(newIndex);
  };

  // 倍速选项
  const speedOptions = [0.5, 1, 2, 4];

  return (
    <div className="w-full bg-gray-900/80 backdrop-blur-sm rounded-lg p-6 border border-gray-700 space-y-4">
      {/* 进度条 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-gray-400">
          <span>{formatTime(currentTime)}</span>
          <span className="text-cyan-400 font-mono">
            {currentIndex + 1} / {totalFrames}
          </span>
          <span>{formatTime(totalTime)}</span>
        </div>

        <div className="relative">
          <input
            type="range"
            min="0"
            max={totalFrames - 1}
            value={currentIndex}
            onChange={handleSeek}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-4
                     [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-cyan-500
                     [&::-webkit-slider-thumb]:cursor-pointer
                     [&::-webkit-slider-thumb]:shadow-lg
                     [&::-webkit-slider-thumb]:shadow-cyan-500/50
                     [&::-webkit-slider-thumb]:hover:bg-cyan-400
                     [&::-webkit-slider-thumb]:transition-colors
                     [&::-moz-range-thumb]:w-4
                     [&::-moz-range-thumb]:h-4
                     [&::-moz-range-thumb]:rounded-full
                     [&::-moz-range-thumb]:bg-cyan-500
                     [&::-moz-range-thumb]:cursor-pointer
                     [&::-moz-range-thumb]:border-0
                     [&::-moz-range-thumb]:hover:bg-cyan-400
                     [&::-moz-range-thumb]:transition-colors"
            style={{
              background: `linear-gradient(to right, #06b6d4 0%, #06b6d4 ${progress}%, #374151 ${progress}%, #374151 100%)`,
            }}
          />
        </div>
      </div>

      {/* 控制按钮 */}
      <div className="flex items-center justify-between">
        {/* 左侧：播放控制 */}
        <div className="flex items-center gap-3">
          {/* 重置按钮 */}
          <button
            onClick={onReset}
            className="p-3 rounded-lg bg-gray-800 hover:bg-gray-700 
                     text-gray-300 hover:text-white transition-all
                     border border-gray-600 hover:border-gray-500
                     disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={currentIndex === 0}
            title="重置到开始"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* 播放/暂停按钮 */}
          <button
            onClick={onPlayPause}
            className="p-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 
                     text-white transition-all shadow-lg shadow-cyan-500/30
                     hover:shadow-cyan-500/50 hover:scale-105
                     active:scale-95"
            title={isPlaying ? '暂停' : '播放'}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6" />
            )}
          </button>

          {/* 播放状态指示 */}
          <div className="flex items-center gap-2">
            {isPlaying && (
              <div className="flex items-center gap-1.5 text-cyan-400 animate-pulse">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
                <span className="text-sm font-medium">播放中</span>
              </div>
            )}
            {!isPlaying && currentIndex === totalFrames - 1 && (
              <div className="flex items-center gap-1.5 text-emerald-400">
                <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                <span className="text-sm font-medium">已完成</span>
              </div>
            )}
          </div>
        </div>

        {/* 右侧：倍速控制 */}
        <div className="flex items-center gap-2">
          <FastForward className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-400 mr-2">倍速:</span>
          <div className="flex gap-1">
            {speedOptions.map((speed) => (
              <button
                key={speed}
                onClick={() => onSpeedChange(speed)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all
                  ${
                    playbackSpeed === speed
                      ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/30'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
                  }`}
                title={`${speed}倍速播放`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 进度信息 */}
      <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-700">
        <div className="flex items-center gap-4">
          <span>进度: {progress.toFixed(1)}%</span>
          <span>
            剩余: {formatTime(totalTime - currentTime)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-600">当前倍速:</span>
          <span className="text-cyan-400 font-mono">{playbackSpeed}x</span>
        </div>
      </div>
    </div>
  );
};