/**
 * 模拟实验状态管理 - Zustand Store
 * 管理模拟参数、任务状态、回放控制
 */

import { create } from 'zustand';
import { SimulationData, TaskStatus } from '../types/schema';

interface SimulationState {
  // 运动员参数
  athleteParams: {
    vo2_max: number;
    v_vo2_max: number;
    pcr_pool: number;
    lac_thresh: number;
    lac_tol: number;
  };
  
  // 当前任务
  currentTaskId: string | null;
  taskStatus: TaskStatus | null;
  
  // 模拟数据
  simulationData: SimulationData | null;
  
  // 回放控制
  isPlaying: boolean;
  currentIndex: number;
  playbackSpeed: number;
  
  // Actions
  setAthleteParams: (params: Partial<SimulationState['athleteParams']>) => void;
  setCurrentTask: (taskId: string, status: TaskStatus) => void;
  setSimulationData: (data: SimulationData) => void;
  setPlaybackState: (isPlaying: boolean) => void;
  setCurrentIndex: (index: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  resetSimulation: () => void;
}

const defaultAthleteParams = {
  vo2_max: 65.0,
  v_vo2_max: 5.5,
  pcr_pool: 20.0,
  lac_thresh: 4.0,
  lac_tol: 15.0,
};

export const useSimulationStore = create<SimulationState>((set) => ({
  // Initial state
  athleteParams: defaultAthleteParams,
  currentTaskId: null,
  taskStatus: null,
  simulationData: null,
  isPlaying: false,
  currentIndex: 0,
  playbackSpeed: 1,

  // Actions
  setAthleteParams: (params) =>
    set((state) => ({
      athleteParams: { ...state.athleteParams, ...params },
    })),

  setCurrentTask: (taskId, status) =>
    set({
      currentTaskId: taskId,
      taskStatus: status,
    }),

  setSimulationData: (data) =>
    set({
      simulationData: data,
      currentIndex: 0,
      isPlaying: false, // 确保不自动播放
      playbackSpeed: 1, // 重置播放速度为1x
    }),

  setPlaybackState: (isPlaying) =>
    set({ isPlaying }),

  setCurrentIndex: (index) =>
    set({ currentIndex: index }),

  setPlaybackSpeed: (speed) =>
    set({ playbackSpeed: speed }),

  resetSimulation: () =>
    set({
      currentTaskId: null,
      taskStatus: null,
      simulationData: null,
      isPlaying: false,
      currentIndex: 0,
      playbackSpeed: 1,
    }),
}));