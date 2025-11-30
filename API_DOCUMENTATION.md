# API接口文档

运动能量代谢动态模拟实验系统 - 完整API接口说明

## 基础信息

- **Base URL**: `http://localhost:8000/api`
- **认证方式**: JWT Bearer Token
- **Content-Type**: `application/json`
- **字符编码**: UTF-8

## 状态码说明

| 状态码 | 说明 |
|--------|------|
| 200 | 请求成功 |
| 201 | 创建成功 |
| 202 | 已接受（异步任务） |
| 400 | 请求参数错误 |
| 401 | 未认证 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

## 任务状态码

| 状态 | 值 | 说明 |
|------|---|------|
| 待执行 | 0 | 任务已创建，等待执行 |
| 进行中 | 1 | 任务正在计算 |
| 完成 | 2 | 任务成功完成 |
| 失败 | 3 | 任务执行失败 |

## 采样率规则

| 项目类型 | 耗时范围 | 采样率 | 采样逻辑 |
|---------|---------|--------|---------|
| 短跑（100m/200m/400m） | ≤60s | 0.1s | 全量数据（N=1） |
| 中长跑（800m/1500m） | 60-120s | 1s | 每10个点取1个（N=10） |
| 马拉松/长训练 | >120s | 10s | 每100个点取1个（N=100） |

---

## 1. 认证接口

### 1.1 用户注册

**接口**: `POST /api/users/`

**权限**: 公开

**请求体**:
```json
{
  "username": "student1",
  "password": "password123",
  "password2": "password123",
  "email": "student1@example.com",
  "role": "student",
  "class_name": "2024级1班",
  "first_name": "张",
  "last_name": "三"
}
```

**字段说明**:
- `username` (必填): 用户名，唯一
- `password` (必填): 密码
- `password2` (必填): 确认密码，必须与password一致
- `email` (可选): 邮箱
- `role` (必填): 角色，可选值：`student`/`teacher`/`admin`
- `class_name` (可选): 班级名称
- `first_name` (可选): 名
- `last_name` (可选): 姓

**响应示例**:
```json
{
  "id": 1,
  "username": "student1",
  "email": "student1@example.com",
  "role": "student",
  "class_name": "2024级1班",
  "first_name": "张",
  "last_name": "三"
}
```

**注意**: 注册成功后会自动创建运动员参数记录（使用默认值）

---

### 1.2 用户登录

**接口**: `POST /api/auth/login/`

**权限**: 公开

**请求体**:
```json
{
  "username": "student1",
  "password": "password123"
}
```

**响应示例**:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

**Token使用**:
```http
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
```

**Token有效期**:
- Access Token: 24小时
- Refresh Token: 7天

---

### 1.3 刷新Token

**接口**: `POST /api/auth/refresh/`

**权限**: 公开

**请求体**:
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

**响应示例**:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

---

### 1.4 获取当前用户信息

**接口**: `GET /api/users/me/`

**权限**: 已认证用户

**响应示例**:
```json
{
  "id": 1,
  "username": "student1",
  "email": "student1@example.com",
  "role": "student",
  "class_name": "2024级1班",
  "first_name": "张",
  "last_name": "三"
}
```

---

## 2. 运动员参数接口

### 2.1 获取我的运动员参数

**接口**: `GET /api/athlete-params/my_params/`

**权限**: 已认证用户

**响应示例**:
```json
{
  "id": 1,
  "VO2max": 65.0,
  "vVO2max": 5.5,
  "PCr_pool": 20.0,
  "Lac_thresh": 4.0,
  "Lac_tol": 15.0,
  "updated_at": "2024-01-01T10:00:00Z"
}
```

**参数说明**:
- `VO2max`: 最大摄氧量 (ml/kg/min)，范围：40-80，默认：65.0
- `vVO2max`: 最大摄氧量速度 (m/s)，范围：4.0-7.0，默认：5.5
- `PCr_pool`: 磷酸肌酸库存 (mmol/kg)，范围：15-25，默认：20.0
- `Lac_thresh`: 乳酸阈值 (mmol/L)，范围：3.0-6.0，默认：4.0
- `Lac_tol`: 乳酸耐受 (mmol/L)，范围：12-18，默认：15.0

---

### 2.2 更新我的运动员参数

**接口**: `PUT /api/athlete-params/my_params/`

**权限**: 已认证用户

**请求体**:
```json
{
  "VO2max": 70.0,
  "vVO2max": 6.0,
  "PCr_pool": 22.0,
  "Lac_thresh": 4.5,
  "Lac_tol": 16.0
}
```

**响应示例**:
```json
{
  "id": 1,
  "VO2max": 70.0,
  "vVO2max": 6.0,
  "PCr_pool": 22.0,
  "Lac_thresh": 4.5,
  "Lac_tol": 16.0,
  "updated_at": "2024-01-01T11:00:00Z"
}
```

**错误示例**（参数超出范围）:
```json
{
  "VO2max": ["参数超出范围 [40.0, 80.0]"]
}
```

---

## 3. 模拟接口（核心功能）

### 3.1 触发模拟

**接口**: `POST /api/simulate/`

**权限**: 已认证用户

**请求体（模拟比赛）**:
```json
{
  "experiment_config": {
    "project_type": "race",
    "subtype": "100m",
    "params": {}
  }
}
```

**请求体（模拟训练）**:
```json
{
  "experiment_config": {
    "project_type": "training",
    "subtype": "E",
    "params": {
      "intensity": 69
    }
  }
}
```

**请求体（自定义运动员参数）**:
```json
{
  "athlete_params": {
    "VO2max": 70.0,
    "vVO2max": 6.0,
    "PCr_pool": 22.0,
    "Lac_thresh": 4.5,
    "Lac_tol": 16.0
  },
  "experiment_config": {
    "project_type": "race",
    "subtype": "400m",
    "params": {}
  }
}
```

**比赛项目（subtype）**:
- `100m`: 100米
- `200m`: 200米
- `400m`: 400米
- `800m`: 800米
- `1500m`: 1500米
- `marathon`: 马拉松

**训练类型（subtype）**:
- `E`: E跑（轻松跑），强度59-74% VO₂max
- `M`: M跑（马拉松配速），强度75-84% VO₂max
- `T`: T跑（乳酸阈值跑），强度83-88% VO₂max
- `I`: I跑（间歇跑），强度95-100% VO₂max
- `R`: R跑（重复跑），强度105-120% VO₂max

**响应示例** (202 Accepted):
```json
{
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": 202,
  "message": "计算进行中，请轮询状态"
}
```

**重要说明**:
1. 接口立即返回，不等待计算完成
2. 使用返回的`task_id`轮询任务状态
3. 如果不提供`athlete_params`，使用用户保存的参数
4. 长时间模拟（如马拉松）在后台线程执行

---

### 3.2 查询任务状态（轮询接口）

**接口**: `GET /api/task/<task_id>/`

**权限**: 已认证用户（只能查询自己的任务，教师可查询学生任务）

**响应示例（进行中）**:
```json
{
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": 1,
  "status_display": "进行中"
}
```

**响应示例（完成）**:
```json
{
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": 2,
  "status_display": "完成",
  "result_url": "/api/data/550e8400-e29b-41d4-a716-446655440000/",
  "message": "完成比赛: 100.00m"
}
```

**响应示例（失败）**:
```json
{
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": 3,
  "status_display": "失败",
  "error": "乳酸力竭: Level_Lac=15.50mmol/L ≥ 15.00mmol/L"
}
```

**轮询建议**:
- 轮询间隔：5秒
- 短跑（<60s）：轮询1-2次即可完成
- 中长跑（60-120s）：轮询10-20次
- 马拉松（>2小时）：轮询数百次

---

### 3.3 获取降采样数据

**接口**: `GET /api/data/<task_id>/`

**权限**: 已认证用户（只能获取自己的数据，教师可获取学生数据）

**前置条件**: 任务状态必须为2（完成）

**响应示例**:
```json
{
  "chart_a": {
    "time": [0, 0.1, 0.2, 0.3, ...],
    "P_PCr": [8.5234, 8.3421, 8.1567, ...],
    "P_Gly": [0, 0, 0.5234, 1.2345, ...],
    "P_CHO": [2.1234, 2.3456, 2.5678, ...],
    "P_Fat": [0.5123, 0.6234, 0.7345, ...],
    "Level_PCr": [20.0, 19.8234, 19.6456, ...],
    "Level_Lac": [0, 0, 0.1234, 0.3456, ...],
    "VO2": [10.52, 15.23, 20.34, ...],
    "Gap": [5.2345, 4.8234, 4.3456, ...]
  },
  "chart_b": {
    "time": [0, 0.1, 0.2, 0.3, ...],
    "ATP_net_rate": [5.2345, 4.8234, 4.3456, ...],
    "ATP_cumulative": [0, 0.5234, 1.0456, ...]
  }
}
```

**数据字段说明**:

**chart_a（四大供能动态曲线）**:
- `time`: 时间序列（秒）
- `P_PCr`: 磷酸原功率（mmol ATP·kg⁻¹·s⁻¹）
- `P_Gly`: 糖酵解功率（mmol ATP·kg⁻¹·s⁻¹）
- `P_CHO`: 糖有氧功率（mmol ATP·kg⁻¹·s⁻¹）
- `P_Fat`: 脂肪有氧功率（mmol ATP·kg⁻¹·s⁻¹）
- `Level_PCr`: PCr库存（mmol/kg）
- `Level_Lac`: 血乳酸浓度（mmol/L）
- `VO2`: 摄氧量（ml/kg/min）
- `Gap`: 供需缺口（mmol ATP·kg⁻¹·s⁻¹）

**chart_b（ATP消耗恢复曲线）**:
- `time`: 时间序列（秒）
- `ATP_net_rate`: ATP净消耗率（正=消耗，负=恢复，mmol ATP·kg⁻¹·s⁻¹）
- `ATP_cumulative`: ATP累计变化（mmol ATP·kg⁻¹）

**数据格式特点**:
- 使用结构化数组，字段名仅出现一次
- 所有数组长度相同
- 数值已四舍五入（功率/库存：4位小数，VO2：2位小数）

---

## 4. 教师端接口

### 4.1 获取学生列表

**接口**: `GET /api/users/students/`

**权限**: 教师/管理员

**响应示例**:
```json
[
  {
    "id": 2,
    "username": "student1",
    "email": "student1@example.com",
    "role": "student",
    "class_name": "2024级1班",
    "first_name": "张",
    "last_name": "三"
  },
  {
    "id": 3,
    "username": "student2",
    "email": "student2@example.com",
    "role": "student",
    "class_name": "2024级1班",
    "first_name": "李",
    "last_name": "四"
  }
]
```

**说明**:
- 教师只能看到本班学生
- 管理员可以看到所有学生

---

### 4.2 获取学生快照（轮询接口）

**接口**: `GET /api/snapshots/<student_id>/`

**权限**: 教师/管理员

**响应示例（有实验）**:
```json
{
  "id": 1,
  "task": 5,
  "student": 2,
  "student_name": "student1",
  "snapshot_time": "2024-01-01T10:30:00Z",
  "current_time": 45.5,
  "Level_PCr": 12.3456,
  "Level_Lac": 8.5234,
  "Gap": 2.1234,
  "energy_ratio": {
    "PCr": 30.5,
    "Gly": 25.3,
    "CHO": 35.2,
    "Fat": 9.0
  },
  "remaining": 54.5
}
```

**响应示例（未开始）**:
```json
{
  "status": "未开始"
}
```

**字段说明**:
- `snapshot_time`: 快照生成时间
- `current_time`: 当前模拟时间（秒）
- `Level_PCr`: 当前PCr库存（mmol/kg）
- `Level_Lac`: 当前血乳酸（mmol/L）
- `Gap`: 当前供需缺口（mmol ATP·kg⁻¹·s⁻¹）
- `energy_ratio`: 供能占比（百分比）
- `remaining`: 剩余时间/距离

**轮询建议**:
- 轮询间隔：30秒
- 用于实时监控学生实验进度

---

### 4.3 统计分析

**接口**: `GET /api/statistics/`

**权限**: 教师/管理员

**查询参数**:
- `class_name` (可选): 班级名称
- `project_type` (可选): 项目类型（race/training）

**请求示例**:
```http
GET /api/statistics/?class_name=2024级1班&project_type=race
```

**响应示例**:
```json
{
  "total_tasks": 25,
  "students": 20,
  "avg_duration": 125.5,
  "energy_distribution": {
    "PCr": 28.5,
    "Gly": 22.3,
    "CHO": 35.7,
    "Fat": 13.5
  }
}
```

**字段说明**:
- `total_tasks`: 完成的任务总数
- `students`: 参与学生数
- `avg_duration`: 平均时长（秒）
- `energy_distribution`: 平均供能占比（百分比）

---

### 4.4 发布作业

**接口**: `POST /api/assignments/`

**权限**: 教师/管理员

**请求体**:
```json
{
  "title": "100米短跑模拟实验",
  "description": "请使用默认参数完成100米短跑模拟，并分析供能系统变化",
  "class_name": "2024级1班",
  "param_constraints": {
    "VO2max": [60, 70],
    "vVO2max": [5.0, 6.0]
  },
  "project_type": "race",
  "deadline": "2024-01-15T23:59:59Z"
}
```

**响应示例**:
```json
{
  "id": 1,
  "teacher": 1,
  "teacher_name": "teacher1",
  "title": "100米短跑模拟实验",
  "description": "请使用默认参数完成100米短跑模拟，并分析供能系统变化",
  "class_name": "2024级1班",
  "param_constraints": {
    "VO2max": [60, 70],
    "vVO2max": [5.0, 6.0]
  },
  "project_type": "race",
  "deadline": "2024-01-15T23:59:59Z",
  "created_at": "2024-01-01T10:00:00Z"
}
```

---

### 4.5 批改作业

**接口**: `POST /api/submissions/<submission_id>/grade/`

**权限**: 教师/管理员

**请求体**:
```json
{
  "score": 95,
  "feedback": "实验完成质量高，分析深入，建议进一步探讨糖酵解系统的启动时机。"
}
```

**响应示例**:
```json
{
  "id": 1,
  "assignment": 1,
  "assignment_title": "100米短跑模拟实验",
  "student": 2,
  "student_name": "student1",
  "task": 5,
  "report": "实验报告内容...",
  "score": 95,
  "feedback": "实验完成质量高，分析深入，建议进一步探讨糖酵解系统的启动时机。",
  "submitted_at": "2024-01-10T15:30:00Z",
  "graded_at": "2024-01-11T09:00:00Z"
}
```

---

## 5. 学生端接口

### 5.1 提交作业

**接口**: `POST /api/submissions/`

**权限**: 学生

**请求体**:
```json
{
  "assignment": 1,
  "task": 5,
  "report": "# 实验报告\n\n## 一、实验目的\n...\n\n## 二、实验过程\n...\n\n## 三、数据分析\n..."
}
```

**响应示例**:
```json
{
  "id": 1,
  "assignment": 1,
  "assignment_title": "100米短跑模拟实验",
  "student": 2,
  "student_name": "student1",
  "task": 5,
  "report": "# 实验报告\n\n## 一、实验目的\n...",
  "score": null,
  "feedback": null,
  "submitted_at": "2024-01-10T15:30:00Z",
  "graded_at": null
}
```

---

### 5.2 查看我的作业提交

**接口**: `GET /api/submissions/`

**权限**: 学生

**响应示例**:
```json
[
  {
    "id": 1,
    "assignment": 1,
    "assignment_title": "100米短跑模拟实验",
    "student": 2,
    "student_name": "student1",
    "task": 5,
    "report": "实验报告内容...",
    "score": 95,
    "feedback": "实验完成质量高...",
    "submitted_at": "2024-01-10T15:30:00Z",
    "graded_at": "2024-01-11T09:00:00Z"
  }
]
```

---

### 5.3 查看我的任务列表

**接口**: `GET /api/tasks/`

**权限**: 学生

**响应示例**:
```json
[
  {
    "id": 5,
    "task_id": "550e8400-e29b-41d4-a716-446655440000",
    "status": 2,
    "status_display": "完成",
    "experiment_config": {
      "id": 3,
      "project_type": "race",
      "subtype": "100m",
      "params": {},
      "created_at": "2024-01-10T14:00:00Z"
    },
    "error_message": "完成比赛: 100.00m",
    "created_at": "2024-01-10T14:00:00Z",
    "started_at": "2024-01-10T14:00:01Z",
    "completed_at": "2024-01-10T14:00:12Z"
  }
]
```

---

## 6. 错误响应格式

### 6.1 参数验证错误（400）

```json
{
  "VO2max": ["参数超出范围 [40.0, 80.0]"],
  "subtype": ["无效的比赛项目，有效值: ['100m', '200m', '400m', '800m', '1500m', 'marathon']"]
}
```

### 6.2 认证错误（401）

```json
{
  "detail": "未提供认证凭据。"
}
```

### 6.3 权限错误（403）

```json
{
  "error": "无权访问此数据"
}
```

### 6.4 资源不存在（404）

```json
{
  "error": "任务不存在"
}
```

### 6.5 服务器错误（500）

```json
{
  "error": "服务器内部错误",
  "detail": "错误详情..."
}
```

---

## 7. 前端对接示例

### 7.1 完整模拟流程（JavaScript）

```javascript
// 1. 登录获取Token
async function login(username, password) {
  const response = await fetch('http://localhost:8000/api/auth/login/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await response.json();
  localStorage.setItem('access_token', data.access);
  return data.access;
}

// 2. 触发模拟
async function startSimulation(token, config) {
  const response = await fetch('http://localhost:8000/api/simulate/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ experiment_config: config })
  });
  const data = await response.json();
  return data.task_id;
}

// 3. 轮询任务状态
async function pollTaskStatus(token, taskId) {
  return new Promise((resolve, reject) => {
    const interval = setInterval(async () => {
      const response = await fetch(`http://localhost:8000/api/task/${taskId}/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.status === 2) {
        // 完成
        clearInterval(interval);
        resolve(data);
      } else if (data.status === 3) {
        // 失败
        clearInterval(interval);
        reject(new Error(data.error));
      }
      // status === 1 继续轮询
    }, 5000); // 每5秒轮询一次
  });
}

// 4. 获取数据并绘图
async function getDataAndPlot(token, taskId) {
  const response = await fetch(`http://localhost:8000/api/data/${taskId}/`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await response.json();
  
  // 使用ECharts绘制图表A
  const chartA = echarts.init(document.getElementById('chart-a'));
  chartA.setOption({
    title: { text: '四大供能系统动态' },
    xAxis: { type: 'category', data: data.chart_a.time },
    yAxis: { type: 'value' },
    series: [
      { name: '磷酸原', type: 'line', data: data.chart_a.P_PCr },
      { name: '糖酵解', type: 'line', data: data.chart_a.P_Gly },
      { name: '糖有氧', type: 'line', data: data.chart_a.P_CHO },
      { name: '脂肪有氧', type: 'line', data: data.chart_a.P_Fat }
    ]
  });
  
  // 绘制图表B
  const chartB = echarts.init(document.getElementById('chart-b'));
  chartB.setOption({
    title: { text: 'ATP消耗与恢复' },
    xAxis: { type: 'category', data: data.chart_b.time },
    yAxis: { type: 'value' },
    series: [
      { name: 'ATP净消耗率', type: 'line', data: data.chart_b.ATP_net_rate },
      { name: 'ATP累计变化', type: 'line', data: data.chart_b.ATP_cumulative }
    ]
  });
}

// 5. 完整流程
async function runExperiment() {
  try {
    // 登录
    const token = await login('student1', 'password123');
    
    // 触发模拟
    const taskId = await startSimulation(token, {
      project_type: 'race',
      subtype: '100m',
      params: {}
    });
    
    console.log('任务已创建:', taskId);
    
    // 轮询状态
    const result = await pollTaskStatus(token, taskId);
    console.log('任务完成:', result.message);
    
    // 获取数据并绘图
    await getDataAndPlot(token, taskId);
    
  } catch (error) {
    console.error('实验失败:', error);
  }
}
```

---

## 8. 注意事项

### 8.1 并发限制
- SQLite配置了20秒超时，但仍建议避免大量并发写