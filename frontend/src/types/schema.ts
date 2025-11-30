/**
 * TypeScript类型定义
 * 基于Django后端serializers.py的输出格式
 * 注意：字段名必须与后端JSON完全一致（大小写敏感）
 */

// ==================== 用户相关 ====================

export interface User {
  id: number;
  username: string;
  email?: string;
  role: 'student' | 'teacher' | 'admin';
  class_name?: string;
  first_name?: string;
  last_name?: string;
  is_active?: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  password2: string;
  email?: string;
  role: 'student' | 'teacher' | 'admin';
  class_name?: string;
  first_name?: string;
  last_name?: string;
}

// ==================== 运动员参数 ====================

export interface AthleteParams {
  id: number;
  VO2max: number;        // 40-80 ml/kg/min
  vVO2max: number;       // 4.0-7.0 m/s
  PCr_pool: number;      // 15-25 mmol/kg
  Lac_thresh: number;    // 3.0-6.0 mmol/L
  Lac_tol: number;       // 12-18 mmol/L
  updated_at: string;
}

export interface AthleteParamsUpdate {
  VO2max?: number;
  vVO2max?: number;
  PCr_pool?: number;
  Lac_thresh?: number;
  Lac_tol?: number;
}

// ==================== 实验配置 ====================

export type ProjectType = 'race' | 'training';
export type RaceSubtype = '100m' | '200m' | '400m' | '800m' | '1500m' | 'marathon';
export type TrainingSubtype = 'E' | 'M' | 'T' | 'I' | 'R';

export interface ExperimentConfig {
  id: number;
  project_type: ProjectType;
  subtype: RaceSubtype | TrainingSubtype;
  params: Record<string, any>;
  created_at: string;
}

export interface SimulationRequest {
  athlete_params?: AthleteParamsUpdate;
  experiment_config: {
    project_type: ProjectType;
    subtype: RaceSubtype | TrainingSubtype;
    params: Record<string, any>;
  };
}

// ==================== 任务相关 ====================

export type TaskStatus = 0 | 1 | 2 | 3; // 0=待执行, 1=进行中, 2=完成, 3=失败

export interface Task {
  id: number;
  task_id: string;
  status: TaskStatus;
  status_display: string;
  experiment_config: ExperimentConfig;
  error_message?: string;
  created_at: string;
  started_at?: string;
  completed_at?: string;
}

export interface SimulationResponse {
  task_id: string;
  status: number;
  message: string;
}

export interface TaskStatusResponse {
  task_id: string;
  status: TaskStatus;
  status_display: string;
  result_url?: string;
  message?: string;
  error?: string;
}

// ==================== 数据结构（结构化数组） ====================

/**
 * 结构化数组格式
 * 字段名仅出现一次，所有数组长度相同
 */
export interface StructuredArray {
  time: number[];
  P_PCr: number[];
  P_Gly: number[];
  P_CHO: number[];
  P_Fat: number[];
  Level_PCr: number[];
  Level_Lac: number[];
  VO2: number[];
  Gap: number[];
  ATP_net_rate: number[];
  ATP_cumulative: number[];
}

export interface ChartData {
  chart_a: {
    time: number[];
    P_PCr: number[];
    P_Gly: number[];
    P_CHO: number[];
    P_Fat: number[];
    Level_PCr: number[];
    Level_Lac: number[];
    VO2: number[];
    Gap: number[];
  };
  chart_b: {
    time: number[];
    ATP_net_rate: number[];
    ATP_cumulative: number[];
    ATP_pool: number[];
    ATP_net_change: number[];
  };
}

/**
 * 完整的模拟数据（包含图表A和图表B）
 */
export interface SimulationData {
  task_id: string;
  sampling_rate: string; // "0.1s" | "1s" | "10s" | "60s"
  chart_a: {
    time: number[];
    P_PCr: number[];
    P_Gly: number[];
    P_CHO: number[];
    P_Fat: number[];
    Level_PCr: number[];
    Level_Lac: number[];
    VO2: number[];
    Gap: number[];
  };
  chart_b: {
    time: number[];
    ATP_net_rate: number[];
    ATP_cumulative: number[];
    ATP_pool: number[];
    ATP_net_change: number[];
  };
  metadata?: {
    project_type: ProjectType;
    subtype: string;
    duration: number;
    exhaustion?: boolean;
    exhaustion_reason?: string;
  };
}

// ==================== 快照（教师端监控） ====================

export interface Snapshot {
  id: number;
  task: number;
  student: number;
  student_name: string;
  snapshot_time: string;
  current_time: number;
  Level_PCr: number;
  Level_Lac: number;
  Gap: number;
  energy_ratio: {
    PCr: number;
    Gly: number;
    CHO: number;
    Fat: number;
  };
  remaining: number;
}

export interface SnapshotResponse {
  status?: string; // "未开始"
  id?: number;
  task?: number;
  student?: number;
  student_name?: string;
  snapshot_time?: string;
  current_time?: number;
  Level_PCr?: number;
  Level_Lac?: number;
  Gap?: number;
  energy_ratio?: {
    PCr: number;
    Gly: number;
    CHO: number;
    Fat: number;
  };
  remaining?: number;
}

// ==================== 作业相关 ====================

export interface Assignment {
  id: number;
  teacher: number;
  teacher_name: string;
  title: string;
  description: string;
  class_name: string;
  param_constraints: Record<string, any>;
  project_type: ProjectType;
  deadline: string;
  created_at: string;
}

export interface Submission {
  id: number;
  assignment: number;
  assignment_title: string;
  student: number;
  student_name: string;
  task: number;
  report: string;
  score?: number;
  feedback?: string;
  submitted_at: string;
  graded_at?: string;
}

export interface SubmissionCreate {
  assignment: number;
  task: number;
  report: string;
}

export interface GradeSubmission {
  score?: number;
  feedback?: string;
}

// ==================== 统计分析 ====================

export interface Statistics {
  total_tasks: number;
  students: number;
  avg_duration: number;
  energy_distribution: {
    PCr: number;
    Gly: number;
    CHO: number;
    Fat: number;
  };
}

// ==================== 系统配置 ====================

export interface SystemConfig {
  ATHLETE_PARAMS: {
    VO2max: number;
    vVO2max: number;
    PCr_pool: number;
    Lac_thresh: number;
    Lac_tol: number;
  };
  PARAM_RANGES: {
    VO2max: [number, number];
    vVO2max: [number, number];
    PCr_pool: [number, number];
    Lac_thresh: [number, number];
    Lac_tol: [number, number];
  };
  TRAINING_INTENSITY: {
    [key in TrainingSubtype]: {
      min: number;
      max: number;
      default: number;
    };
  };
  RACE_STANDARDS: {
    [key in RaceSubtype]: {
      distance: number;
      time_avg: number;
    };
  };
}

// ==================== API错误响应 ====================

export interface APIError {
  detail?: string;
  error?: string;
  [key: string]: any; // 字段级错误
}