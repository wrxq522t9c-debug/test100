# 🚀 快速启动指南

## 系统概述
**运动能量代谢动态模拟实验系统** - 基于Django + React的全栈Web应用，支持运动生理学实验教学。

---

## 一键启动（本地环境）

### 前置要求
- Python 3.8+
- Node.js 16+
- 浏览器（Chrome/Firefox/Safari）

### 启动步骤

#### 1️⃣ 启动后端（Django）

```bash
# 进入项目根目录
cd /Users/zhaojinliang/Desktop/energy\ system/test100

# 启动Django服务器
python manage.py runserver
```

**预期输出：**
```
Django version 5.1.3, using settings 'backend.settings'
Starting development server at http://127.0.0.1:8000/
Quit the server with CONTROL-C.
```

#### 2️⃣ 启动前端（React）

**新开一个终端窗口：**

```bash
# 进入前端目录
cd /Users/zhaojinliang/Desktop/energy\ system/test100/frontend

# 启动Vite开发服务器
npm run dev
```

**预期输出：**
```
VITE v5.4.11  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

#### 3️⃣ 访问系统

在浏览器中打开：**http://localhost:5173**

---

## 测试账号

### 管理员账号
- **用户名：** admin
- **密码：** admin123
- **权限：** 全部功能

### 学生账号
- **用户名：** student1
- **密码：** Student123!
- **权限：** 学生端功能

### 创建新账号
访问注册页面：http://localhost:5173/login（点击"注册"按钮）

**密码要求：**
- 至少8个字符
- 包含字母和数字
- 示例：`Student123!`、`Teacher456!`

---

## 快速测试流程

### 学生端测试

1. **登录系统**
   - 用户名：student1
   - 密码：Student123!

2. **设置运动员参数**
   - 点击"运动员参数"
   - 使用默认值或自定义
   - 点击"保存参数"

3. **开始模拟**
   - 点击"开始模拟"
   - 选择"模拟比赛" → "100m短跑"
   - 点击"开始模拟"

4. **查看结果**
   - 等待2-3秒（自动轮询）
   - 查看四大供能动态曲线
   - 查看ATP消耗恢复曲线
   - 使用播放控制（播放/暂停/快进/慢放）

5. **查看历史记录**
   - 点击"历史记录"
   - 查看所有实验记录
   - 点击任意记录查看详情

### 教师端测试

1. **登录系统**
   - 用户名：admin
   - 密码：admin123

2. **学生管理**
   - 点击"学生管理"
   - 查看学生列表
   - 可禁用/启用学生账号

3. **实验监测**
   - 点击"实验监测"
   - 查看学生实时状态（每30秒刷新）

4. **统计分析**
   - 点击"统计分析"
   - 查看班级/项目统计数据

---

## API测试（curl命令）

### 1. 注册新用户

```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test_student",
    "password": "Test1234!",
    "role": "student"
  }'
```

### 2. 登录获取令牌

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test_student",
    "password": "Test1234!"
  }'
```

**保存返回的access令牌，用于后续请求。**

### 3. 触发模拟

```bash
curl -X POST http://localhost:8000/api/simulate/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <你的access令牌>" \
  -d '{
    "experiment_config": {
      "project_type": "race",
      "subtype": "100m",
      "params": {}
    }
  }'
```

**保存返回的task_id。**

### 4. 查询任务状态

```bash
curl -X GET http://localhost:8000/api/task/<task_id>/ \
  -H "Authorization: Bearer <你的access令牌>"
```

### 5. 获取结果数据

```bash
curl -X GET http://localhost:8000/api/data/<task_id>/ \
  -H "Authorization: Bearer <你的access令牌>"
```

---

## 项目类型说明

### 模拟比赛

| 项目 | 距离 | 平均速度 | 采样率 | 预计耗时 |
|-----|------|---------|--------|---------|
| 100m短跑 | 100m | 8.82 m/s | 0.1s | ~11秒 |
| 200m短跑 | 200m | 8.33 m/s | 0.1s | ~24秒 |
| 400m短跑 | 400m | 7.69 m/s | 0.1s | ~52秒 |
| 800m中跑 | 800m | 6.67 m/s | 1s | ~2分钟 |
| 1500m中长跑 | 1500m | 6.25 m/s | 1s | ~4分钟 |
| 马拉松 | 42195m | 5.56 m/s | 10s | ~2小时 |

### 模拟训练（Jack Daniels体系）

| 类型 | 强度范围 | 默认强度 | 速度 | 用途 |
|-----|---------|---------|------|------|
| E跑（轻松跑） | 59-74% VO₂max | 69% | 3.80 m/s | 有氧基础 |
| M跑（马拉松配速） | 75-84% VO₂max | 82% | 4.51 m/s | 乳酸阈值 |
| T跑（阈值跑） | 83-88% VO₂max | 86% | 4.73 m/s | 乳酸清除 |
| I跑（间歇跑） | 95-100% VO₂max | 95% | 5.23 m/s | VO₂max提升 |
| R跑（重复跑） | 105-120% VO₂max | 110% | 6.05 m/s | 速度储备 |

---

## 常见问题

### Q1: 后端启动失败？
**A:** 检查是否已安装依赖：
```bash
pip install -r requirements.txt
```

### Q2: 前端启动失败？
**A:** 检查是否已安装依赖：
```bash
cd frontend
npm install
```

### Q3: 登录后显示401错误？
**A:** 令牌可能已过期，请重新登录。

### Q4: 模拟一直显示"进行中"？
**A:** 检查后端终端是否有错误信息，或等待更长时间（马拉松需2小时+）。

### Q5: 数据库被锁？
**A:** SQLite配置了20秒超时，正常情况下会自动恢复。如持续出现，重启后端。

### Q6: 密码太简单无法注册？
**A:** 密码需≥8字符且包含字母和数字，如`Student123!`。

---

## 系统架构

```
┌─────────────────────────────────────────────────────────┐
│                    浏览器（前端）                          │
│              React + TypeScript + Vite                   │
│                http://localhost:5173                     │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP请求（JWT认证）
                     ↓
┌─────────────────────────────────────────────────────────┐
│                  Django后端服务器                         │
│                http://localhost:8000                     │
│  ┌──────────────────────────────────────────────────┐   │
│  │  API接口层（views.py）                            │   │
│  │  - 用户认证（JWT）                                │   │
│  │  - 模拟触发（异步）                               │   │
│  │  - 任务轮询                                       │   │
│  │  - 数据获取                                       │   │
│  └──────────────────┬───────────────────────────────┘   │
│                     ↓                                    │
│  ┌──────────────────────────────────────────────────┐   │
│  │  模拟引擎（simulation_engine.py）                 │   │
│  │  - VO₂动态爬升                                    │   │
│  │  - 四大供能系统                                   │   │
│  │  - 供需博弈                                       │   │
│  │  - 力竭判定                                       │   │
│  └──────────────────┬───────────────────────────────┘   │
│                     ↓                                    │
│  ┌──────────────────────────────────────────────────┐   │
│  │  数据库（SQLite）                                 │   │
│  │  - 用户表                                         │   │
│  │  - 任务表                                         │   │
│  │  - 降采样数据表                                   │   │
│  │  - 快照表                                         │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 核心特性

### ✅ 零外部依赖
- 无需Redis/Celery/消息队列
- 使用Python `threading.Thread`实现异步
- SQLite数据库（自带）

### ✅ 一键运行
```bash
python manage.py runserver  # 后端
npm run dev                  # 前端
```

### ✅ 精确生理模型
- VO₂动态爬升（τ短跑=5s，τ中长跑=30s）
- 四大供能系统（PCr/糖酵解/糖有氧/脂肪有氧）
- 供需博弈（Gap>0透支，Gap<0恢复）
- 力竭判定（乳酸≥15mmol/L或PCr耗尽）

### ✅ 高效数据传输
- 结构化数组格式（字段名仅出现一次）
- 后端强制降采样（0.1s/1s/10s）
- 100m短跑：19个数据点（1.5KB）
- 马拉松：720个数据点（~50KB）

### ✅ 完整轮询机制
1. POST /api/simulate/ → 返回task_id（202）
2. GET /api/task/<id>/ → 查询状态（1/2/3）
3. GET /api/data/<id>/ → 获取结果（200）

---

## 技术栈

### 后端
- Django 5.1.3
- Django REST Framework 3.15.2
- djangorestframework-simplejwt 5.4.0
- SQLite 3.x

### 前端
- React 18.3.1
- TypeScript 5.6.2
- Vite 5.4.11
- Zustand 5.0.2（状态管理）
- Axios 1.7.9（HTTP客户端）
- Recharts 2.15.0（图表库）
- Tailwind CSS 3.4.17（样式）

---

## 文档索引

| 文档 | 说明 |
|-----|------|
| [README.md](README.md) | 项目总览 |
| [HOW_TO_RUN.md](HOW_TO_RUN.md) | 详细运行指南 |
| [API_DOCUMENTATION.md](API_DOCUMENTATION.md) | API接口文档 |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md) | 故障排除 |
| [SYSTEM_TEST_REPORT.md](SYSTEM_TEST_REPORT.md) | 系统测试报告 |
| [QUICK_START.md](QUICK_START.md) | 本文档 |

---

## 联系方式

如有问题，请查看：
1. [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - 常见问题解决
2. [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - API详细说明
3. [SYSTEM_TEST_REPORT.md](SYSTEM_TEST_REPORT.md) - 测试验证结果

---

**祝您使用愉快！🎉**

*最后更新：2025-11-25*