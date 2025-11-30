# 运动能量代谢动态模拟实验系统

基于Django + React的前后端分离Web应用，实现运动生理学中的能量代谢动态模拟。

## 🌟 系统特点

- ✅ **前后端分离**：Django REST API + React + TypeScript + Vite
- ✅ **现代化UI**：Tailwind CSS + shadcn/ui组件库
- ✅ **实时可视化**：ECharts图表 + 回放控制
- ✅ **无外部依赖**：不使用Redis/Celery，仅依赖Django+SQLite
- ✅ **轻量化异步**：使用Python线程处理长时间模拟
- ✅ **智能轮询**：完整的任务状态查询机制
- ✅ **后端降采样**：根据项目类型自动选择采样率
- ✅ **角色权限**：学生/教师/管理员三级权限管理

## 📦 技术栈

### 后端
- **框架**：Django 4.2.7
- **API**：Django REST Framework 3.14.0
- **认证**：JWT (djangorestframework-simplejwt)
- **数据库**：SQLite3（配置20秒超时防止并发锁）
- **跨域**：django-cors-headers

### 前端
- **框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **UI库**：Tailwind CSS + shadcn/ui
- **图表库**：Apache ECharts
- **状态管理**：Zustand
- **HTTP客户端**：Axios
- **路由**：React Router v6

## 🚀 快速开始

### 1. 后端安装与启动

```bash
# 安装Python依赖
pip install -r requirements.txt

# 初始化数据库
python manage.py makemigrations
python manage.py migrate

# 创建管理员账号
python manage.py createsuperuser

# 启动后端服务（默认端口8000）
python manage.py runserver
```

后端服务将在 `http://localhost:8000` 启动

### 2. 前端安装与启动

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 启动开发服务器（默认端口3000）
npm run dev
```

前端应用将在 `http://localhost:3000` 启动

### 3. 访问系统

- **前端应用**：http://localhost:3000
- **后端API**：http://localhost:8000/api/
- **管理后台**：http://localhost:8000/admin

## 📱 功能模块

### 用户认证与权限

#### 学生端
- 注册/登录
- 自定义运动员参数
- 运行模拟实验
- 查看个人历史记录
- 实时图表可视化
- 回放控制功能

#### 教师端
- 学生端全部功能
- 学生管理
- 作业发布与批改
- 实验监控（伪实时）
- 统计分析

#### 管理员
- 教师端全部功能
- 系统配置管理

### 运动员参数配置

可自定义的生理参数：
- **VO₂max**：最大摄氧量 (40-80 ml/kg/min，默认65.0)
- **vVO₂max**：最大摄氧量速度 (4.0-7.0 m/s，默认5.5)
- **PCr_pool**：磷酸肌酸库存 (15-25 mmol/kg，默认20.0)
- **Lac_thresh**：乳酸阈值 (3.0-6.0 mmol/L，默认4.0)
- **Lac_tol**：乳酸耐受 (12-18 mmol/L，默认15.0)

### 实验模拟

#### 模拟比赛
- 100米、200米、400米、800米、1500米、马拉松
- 基于二级/一级运动员平均成绩计算速度

#### 模拟训练（Jack Daniels体系）
- **E跑**（轻松跑）：59-74% VO₂max
- **M跑**（马拉松配速）：75-84% VO₂max
- **T跑**（乳酸阈值跑）：83-88% VO₂max
- **I跑**（间歇跑）：95-100% VO₂max
- **R跑**（重复跑）：105-120% VO₂max

### 数据可视化

#### 图表A：能量供应系统
- 磷酸原系统（PCr）功率曲线
- 糖酵解系统（Gly）功率曲线
- 糖有氧系统（CHO）功率曲线
- 脂肪有氧系统（Fat）功率曲线
- PCr库存水平
- 乳酸堆积水平
- 摄氧量（VO₂）
- 供需缺口（Gap）

#### 图表B：ATP净变化
- ATP净生成速率
- ATP累积变化

#### 回放控制
- 播放/暂停
- 速度调节（0.5x, 1x, 2x, 5x）
- 进度条拖动
- 时间显示

## 🔧 核心计算引擎

### 刚性需求计算
- **短跑**（v > vVO₂max）：`R_demand = 12 + 0.8v`
- **中长跑**（v ≤ vVO₂max）：`VO₂ = 5.0 + 3.5v + 0.1v²` → `R_demand = (VO₂/60) × 0.223`

### 有氧供给计算
- **VO₂爬升**：`VO₂(t) = VO₂max × (1 - e^(-t/τ))`
  - 短跑：τ = 5秒
  - 中长跑：τ = 30秒
- **底物竞争**：根据强度自动分配糖有氧/脂肪有氧比例

### 四大供能系统
1. **磷酸原系统**（PCr）：优先填补供需缺口
2. **糖酵解系统**（Gly）：补位供能，产生乳酸
3. **糖有氧系统**（CHO）：有氧供能主力
4. **脂肪有氧系统**（Fat）：低强度主要供能

### 降采样策略

| 项目类型 | 耗时 | 采样率 | 说明 |
|---------|------|--------|------|
| 短跑（100m/200m/400m） | ≤60s | 0.1s | 全量数据 |
| 中长跑（800m/1500m） | 60-120s | 1s | 每10个点取1个 |
| 马拉松/长训练 | >120s | 10s | 每100个点取1个 |

## 📡 API接口文档

### 认证接口

#### 注册
```http
POST /api/users/
Content-Type: application/json

{
  "username": "student1",
  "password": "password123",
  "password2": "password123",
  "role": "student",
  "class_name": "2024级1班"
}
```

#### 登录
```http
POST /api/auth/login/
Content-Type: application/json

{
  "username": "student1",
  "password": "password123"
}

Response:
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### 模拟接口

#### 1. 触发模拟（立即返回）
```http
POST /api/simulate/
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "experiment_config": {
    "project_type": "race",
    "subtype": "100m",
    "params": {}
  }
}

Response (202 Accepted):
{
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": 202,
  "message": "计算进行中，请轮询状态"
}
```

#### 2. 查询任务状态（轮询）
```http
GET /api/task/<task_id>/
Authorization: Bearer <access_token>

Response (进行中):
{
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": 1,
  "status_display": "进行中"
}

Response (完成):
{
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": 2,
  "status_display": "完成",
  "result_url": "/api/data/550e8400-e29b-41d4-a716-446655440000/",
  "message": "完成比赛: 100.00m"
}
```

#### 3. 获取降采样数据
```http
GET /api/data/<task_id>/
Authorization: Bearer <access_token>

Response:
{
  "chart_a": {
    "time": [0, 0.1, 0.2, ...],
    "P_PCr": [8.5, 8.3, 8.1, ...],
    "P_Gly": [0, 0, 0.5, ...],
    "P_CHO": [2.1, 2.3, 2.5, ...],
    "P_Fat": [0.5, 0.6, 0.7, ...],
    "Level_PCr": [20.0, 19.8, 19.6, ...],
    "Level_Lac": [0, 0, 0.1, ...],
    "VO2": [10.5, 15.2, 20.3, ...],
    "Gap": [5.2, 4.8, 4.3, ...]
  },
  "chart_b": {
    "time": [0, 0.1, 0.2, ...],
    "ATP_net_rate": [5.2, 4.8, 4.3, ...],
    "ATP_cumulative": [0, 0.52, 1.00, ...]
  }
}
```

## 📁 项目结构

```
test100/
├── energy_system/          # Django项目配置
│   ├── settings.py        # 系统配置
│   ├── urls.py            # 主路由
│   └── wsgi.py            # WSGI入口
├── core/                  # 核心应用
│   ├── models.py          # 数据模型
│   ├── serializers.py     # 序列化器
│   ├── views.py           # API视图
│   ├── urls.py            # 路由配置
│   ├── permissions.py     # 权限控制
│   ├── simulation_engine.py  # 模拟引擎
│   └── admin.py           # 管理后台
├── frontend/              # 前端应用
│   ├── src/
│   │   ├── components/   # React组件
│   │   │   ├── charts/  # 图表组件
│   │   │   └── playback/ # 回放控制
│   │   ├── pages/       # 页面组件
│   │   ├── hooks/       # 自定义Hooks
│   │   ├── store/       # 状态管理
│   │   ├── types/       # TypeScript类型
│   │   └── main.tsx     # 入口文件
│   ├── package.json     # 依赖配置
│   └── vite.config.ts   # Vite配置
├── manage.py              # Django管理脚本
├── requirements.txt       # Python依赖
├── setup.sh              # 后端安装脚本
├── run.sh                # 后端启动脚本
└── README.md             # 本文档
```

## 🗄️ 数据库表结构

1. **users** - 用户表（角色：学生/教师/管理员）
2. **athlete_params** - 运动员参数表
3. **experiment_configs** - 实验配置表
4. **tasks** - 任务表（状态：0待执行/1进行中/2完成/3失败）
5. **timeseries_data** - 全量时序数据表（0.1s步长，存档用）
6. **sampled_data** - 降采样数据表（结构化数组）
7. **snapshots** - 快照表（教师监控用）
8. **assignments** - 作业表（教师端）
9. **submissions** - 作业提交表

## 📊 数据结构说明

### 结构化数组格式
系统使用结构化数组而非对象数组，大幅减少数据传输量：

❌ **对象数组（不使用）**：
```json
[
  {"time": 0, "P_PCr": 8.5, "P_Gly": 0},
  {"time": 0.1, "P_PCr": 8.3, "P_Gly": 0}
]
```

✅ **结构化数组（使用）**：
```json
{
  "time": [0, 0.1, 0.2, ...],
  "P_PCr": [8.5, 8.3, 8.1, ...],
  "P_Gly": [0, 0, 0.5, ...]
}
```

## ⚠️ 注意事项

1. **SQLite并发**：已配置20秒超时，避免多线程写入时的锁错误
2. **长时间模拟**：马拉松等长时间项目使用线程异步处理，不阻塞主进程
3. **数据量控制**：通过后端降采样，确保前端数据传输高效
4. **权限隔离**：学生只能访问自己的数据，教师可访问本班学生数据
5. **CORS配置**：开发环境允许localhost:3000跨域访问

## 🛠️ 开发建议

### 前端开发
1. 使用轮询机制查询任务状态（建议间隔2-5秒）
2. 任务完成后获取降采样数据绘制图表
3. 使用结构化数组格式直接传给ECharts
4. 利用Zustand进行状态管理
5. 使用shadcn/ui组件保持UI一致性

### 后端开发
1. 遵循Django REST Framework最佳实践
2. 使用序列化器进行数据验证
3. 合理使用权限类控制访问
4. 注意SQLite并发写入问题
5. 优化查询性能，避免N+1问题

### 扩展功能
- 可添加更多训练类型
- 可调整采样率配置
- 可添加数据导出功能（CSV/Excel）
- 可集成更复杂的生理模型
- 可添加WebSocket实现真实时推送

## 📚 相关文档

- [API文档](API_DOCUMENTATION.md) - 完整的API接口说明
- [快速开始](QUICK_START.md) - 详细的安装和运行指南
- [故障排除](TROUBLESHOOTING.md) - 常见问题解决方案

## 📄 许可证

本项目仅供教学和研究使用。

## 📧 联系方式

如有问题，请联系系统管理员。