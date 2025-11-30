# 问题排查指南

## 已发现并修复的问题

### 1. 注册接口缺失

**问题：** 无法创建学生或教师账号

**原因：** 后端URL配置中缺少注册接口路由

**修复：** 在 `core/urls.py` 中添加了注册路由：
```python
path('auth/register/', UserViewSet.as_view({'post': 'create'}), name='register'),
```

**测试：**
```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "test_student",
    "password": "test123",
    "password2": "test123",
    "role": "student",
    "email": "test@example.com"
  }'
```

### 2. 运动员参数API路径错误

**问题：** 参数设置页面无法加载/保存参数

**原因：** 前端调用的API路径不正确

**修复：** 在 `frontend/src/pages/Parameters.tsx` 中修改了API路径：
- 从 `/athlete-params/` 改为 `/athlete-params/my_params/`

**正确的API端点：**
- GET `/api/athlete-params/my_params/` - 获取当前用户参数
- PUT `/api/athlete-params/my_params/` - 更新当前用户参数

### 3. 模拟实验可能的问题

**检查清单：**

1. **后端是否运行？**
   ```bash
   # 检查Django服务器
   curl http://localhost:8000/api/auth/login/
   ```

2. **是否已设置运动员参数？**
   - 首次使用需要先访问"参数设置"页面
   - 或者在模拟请求中包含 `athlete_params`

3. **检查浏览器控制台错误**
   - 打开浏览器开发者工具（F12）
   - 查看Console和Network标签
   - 检查API请求是否成功

4. **检查后端日志**
   ```bash
   # 在Django运行的终端查看输出
   # 应该能看到API请求和可能的错误信息
   ```

## 常见问题

### 问题：登录后无法访问其他页面

**可能原因：**
- JWT Token未正确保存
- Token已过期
- 权限不足

**解决方法：**
1. 清除浏览器LocalStorage
2. 重新登录
3. 检查用户角色是否正确

### 问题：模拟一直显示"计算中"

**可能原因：**
- 后端计算线程出错
- 数据库锁定
- 参数配置错误

**解决方法：**
1. 检查后端终端的错误信息
2. 查看数据库中的Task表状态
3. 尝试使用更简单的配置（如100m比赛）

### 问题：图表不显示

**可能原因：**
- Chart.js未正确加载
- 数据格式错误
- 采样率问题

**解决方法：**
1. 检查浏览器控制台错误
2. 访问 `/chart-test` 页面测试图表组件
3. 检查API返回的数据格式

## API端点完整列表

### 认证相关
- `POST /api/auth/login/` - 登录
- `POST /api/auth/refresh/` - 刷新Token
- `POST /api/auth/register/` - 注册

### 用户相关
- `GET /api/users/me/` - 获取当前用户信息
- `GET /api/users/` - 获取用户列表（教师/管理员）
- `PUT /api/users/{id}/` - 更新用户信息
- `DELETE /api/users/{id}/` - 删除用户

### 运动员参数
- `GET /api/athlete-params/my_params/` - 获取当前用户参数
- `PUT /api/athlete-params/my_params/` - 更新当前用户参数

### 模拟实验
- `POST /api/simulate/` - 触发模拟
- `GET /api/task/{task_id}/` - 查询任务状态
- `GET /api/data/{task_id}/` - 获取模拟数据
- `GET /api/tasks/` - 获取任务列表

### 教师端
- `GET /api/snapshots/{student_id}/` - 获取学生快照
- `GET /api/statistics/` - 获取统计数据

## 手动测试步骤

### 1. 测试注册
```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student1",
    "password": "pass123",
    "password2": "pass123",
    "role": "student"
  }'
```

### 2. 测试登录
```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

### 3. 测试获取参数（需要Token）
```bash
TOKEN="your_access_token_here"
curl -X GET http://localhost:8000/api/athlete-params/my_params/ \
  -H "Authorization: Bearer $TOKEN"
```

### 4. 测试模拟
```bash
TOKEN="your_access_token_here"
curl -X POST http://localhost:8000/api/simulate/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "experiment_config": {
      "project_type": "race",
      "subtype": "100m",
      "params": {}
    }
  }'
```

## 数据库检查

### 查看任务状态
```bash
python3 manage.py shell
```

```python
from core.models import Task
# 查看所有任务
for task in Task.objects.all():
    print(f"Task {task.task_id}: status={task.status}, error={task.error_message}")

# 查看最新任务
latest = Task.objects.latest('created_at')
print(f"Latest task: {latest.task_id}, status={latest.get_status_display()}")
```

### 重置数据库（如果需要）
```bash
rm db.sqlite3
python3 manage.py migrate
python3 create_admin.py
```

## 前端调试

### 检查API调用
1. 打开浏览器开发者工具（F12）
2. 切换到Network标签
3. 执行操作（如点击"开始模拟"）
4. 查看API请求：
   - 请求URL是否正确
   - 请求方法（GET/POST/PUT）
   - 请求头（Authorization）
   - 请求体（Body）
   - 响应状态码
   - 响应内容

### 检查状态管理
```javascript
// 在浏览器控制台执行
localStorage.getItem('auth-storage')
// 应该能看到保存的认证信息
```

## 性能优化建议

1. **SQLite并发问题**
   - 已在settings.py中设置timeout=20
   - 如果仍有问题，考虑使用PostgreSQL

2. **长时间模拟**
   - 马拉松模拟可能需要几分钟
   - 轮询间隔设置为3秒是合理的
   - 可以在后端添加进度报告

3. **数据传输优化**
   - 已使用结构化数组格式
   - 已实现后端降采样
   - 前端只传输必要数据

## 联系支持

如果问题仍未解决：
1. 检查后端终端的完整错误信息
2. 检查浏览器控制台的完整错误信息
3. 提供复现步骤
4. 提供系统环境信息（Python版本、Node版本等）