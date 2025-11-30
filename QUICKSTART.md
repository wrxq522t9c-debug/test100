# 快速入门指南

5分钟快速启动运动能量代谢动态模拟实验系统

## 第一步：安装依赖

```bash
# 安装Python依赖包
pip install -r requirements.txt
```

## 第二步：初始化数据库

```bash
# 创建数据库表
python manage.py makemigrations
python manage.py migrate

# 创建管理员账号（可选）
python manage.py createsuperuser
```

## 第三步：启动服务器

```bash
# 启动Django开发服务器
python manage.py runserver
```

服务器将在 `http://localhost:8000` 启动

## 第四步：测试API

### 方式一：使用curl测试

```bash
# 1. 注册用户
curl -X POST http://localhost:8000/api/users/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student1",
    "password": "test123456",
    "password2": "test123456",
    "role": "student",
    "class_name": "2024级1班"
  }'

# 2. 登录获取Token
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student1",
    "password": "test123456"
  }'

# 保存返回的access token，例如：
# TOKEN="eyJ0eXAiOiJKV1QiLCJhbGc..."

# 3. 触发100米模拟
curl -X POST http://localhost:8000/api/simulate/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "experiment_config": {
      "project_type": "race",
      "subtype": "100m",
      "params": {}
    }
  }'

# 保存返回的task_id，例如：
# TASK_ID="550e8400-e29b-41d4-a716-446655440000"

# 4. 查询任务状态（轮询）
curl -X GET http://localhost:8000/api/task/$TASK_ID/ \
  -H "Authorization: Bearer $TOKEN"

# 5. 获取数据（任务完成后）
curl -X GET http://localhost:8000/api/data/$TASK_ID/ \
  -H "Authorization: Bearer $TOKEN"
```

### 方式二：使用Python测试

创建测试脚本 `test_api.py`：

```python
import requests
import time

BASE_URL = "http://localhost:8000/api"

# 1. 注册
response = requests.post(f"{BASE_URL}/users/", json={
    "username": "student1",
    "password": "test123456",
    "password2": "test123456",
    "role": "student",
    "class_name": "2024级1班"
})
print("注册:", response.json())

# 2. 登录
response = requests.post(f"{BASE_URL}/auth/login/", json={
    "username": "student1",
    "password": "test123456"
})
token = response.json()["access"]
print("登录成功，Token:", token[:50] + "...")

# 3. 触发模拟
headers = {"Authorization": f"Bearer {token}"}
response = requests.post(f"{BASE_URL}/simulate/", 
    headers=headers,
    json={
        "experiment_config": {
            "project_type": "race",
            "subtype": "100m",
            "params": {}
        }
    }
)
task_id = response.json()["task_id"]
print("任务创建:", task_id)

# 4. 轮询状态
while True:
    response = requests.get(f"{BASE_URL}/task/{task_id}/", headers=headers)
    data = response.json()
    print(f"状态: {data['status_display']}")
    
    if data["status"] == 2:
        print("任务完成!")
        break
    elif data["status"] == 3:
        print("任务失败:", data["error"])
        break
    
    time.sleep(2)

# 5. 获取数据
response = requests.get(f"{BASE_URL}/data/{task_id}/", headers=headers)
chart_data = response.json()
print("数据点数:", len(chart_data["chart_a"]["time"]))
print("时长:", chart_data["chart_a"]["time"][-1], "秒")
```

运行测试：
```bash
python test_api.py
```

## 第五步：访问管理后台

1. 访问 `http://localhost:8000/admin`
2. 使用超级用户账号登录
3. 可以查看和管理所有数据

## 常见问题

### Q1: 端口被占用
```bash
# 使用其他端口
python manage.py runserver 8080
```

### Q2: 数据库锁错误
- 已配置20秒超时，正常情况不会出现
- 如果出现，检查是否有多个进程同时写入

### Q3: 模拟任务一直进行中
- 短跑（100m）约10-15秒完成
- 中长跑（800m）约2分钟完成
- 马拉松约需要较长时间（根据配置）

### Q4: Token过期
```bash
# 使用refresh token刷新
curl -X POST http://localhost:8000/api/auth/refresh/ \
  -H "Content-Type: application/json" \
  -d '{"refresh": "your_refresh_token"}'
```

## 下一步

- 查看 [`README.md`](README.md) 了解完整功能
- 查看 [`API_DOCUMENTATION.md`](API_DOCUMENTATION.md) 了解所有API接口
- 开始开发前端界面对接API

## 一键脚本（Linux/Mac）

```bash
# 给脚本添加执行权限
chmod +x setup.sh run.sh

# 运行安装脚本
./setup.sh

# 启动服务器
./run.sh
```

## 系统要求

- Python 3.8+
- pip
- 约50MB磁盘空间

## 技术支持

遇到问题请查看：
1. Django日志输出
2. 浏览器开发者工具（Network标签）
3. 数据库文件 `db.sqlite3`（可用SQLite浏览器查看）