# 如何运行项目 - 详细步骤

## 前提条件

确保您的系统已安装：
- **Python 3.8+** （检查：`python --version` 或 `python3 --version`）
- **Node.js 16+** （检查：`npm --version`）
- **pip** （Python包管理器）

## 方式一：快速启动（推荐）

### 第一步：启动后端

```bash
# 1. 进入项目根目录
cd /Users/zhaojinliang/Desktop/energy\ system/test100

# 2. 安装Python依赖
pip install -r requirements.txt

# 3. 初始化数据库
python manage.py makemigrations
python manage.py migrate

# 4. 创建管理员账号（可选）
python manage.py createsuperuser
# 按提示输入用户名、邮箱、密码

# 5. 启动Django服务器
python manage.py runserver
```

**成功标志**：看到以下输出
```
Starting development server at http://127.0.0.1:8000/
Quit the server with CONTROL-C.
```

后端现在运行在：`http://localhost:8000`

### 第二步：测试后端API（可选）

打开新终端窗口：

```bash
# 测试API是否正常
python test_api.py
```

如果看到 `✓ 所有测试通过!`，说明后端运行正常。

### 第三步：启动前端（如果需要）

**注意**：前端目前只有配置文件和文档，完整代码需要根据 `frontend/FRONTEND_GUIDE.md` 实现。

如果您想测试前端框架：

```bash
# 1. 进入前端目录
cd frontend

# 2. 安装依赖（首次运行）
npm install

# 3. 初始化Shadcn UI（首次运行）
npx shadcn-ui@latest init
# 选择默认选项即可

# 4. 启动开发服务器
npm run dev
```

**成功标志**：看到
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
```

前端现在运行在：`http://localhost:3000`

## 方式二：使用脚本启动（Linux/Mac）

### 后端

```bash
# 给脚本添加执行权限（首次运行）
chmod +x setup.sh run.sh

# 运行安装脚本（首次运行）
./setup.sh

# 启动服务器
./run.sh
```

## 方式三：分步详细说明

### 后端详细步骤

#### 1. 安装Python依赖

```bash
pip install -r requirements.txt
```

**安装的包**：
- Django 4.2.7
- djangorestframework 3.14.0
- djangorestframework-simplejwt 5.3.0
- django-cors-headers 4.3.0
- PyJWT 2.8.0

#### 2. 创建数据库表

```bash
# 生成迁移文件
python manage.py makemigrations

# 应用迁移（创建表）
python manage.py migrate
```

**创建的表**：
- users（用户）
- athlete_params（运动员参数）
- experiment_configs（实验配置）
- tasks（任务）
- timeseries_data（全量数据）
- sampled_data（降采样数据）
- snapshots（快照）
- assignments（作业）
- submissions（提交）

#### 3. 创建管理员账号（可选）

```bash
python manage.py createsuperuser
```

按提示输入：
- Username: `admin`
- Email: `admin@example.com`（可留空）
- Password: `admin123`（输入时不显示）
- Password (again): `admin123`

#### 4. 启动服务器

```bash
python manage.py runserver
```

或指定端口：
```bash
python manage.py runserver 8080
```

## 测试系统

### 1. 访问管理后台

打开浏览器访问：`http://localhost:8000/admin`

使用刚才创建的管理员账号登录。

### 2. 测试API接口

#### 方式A：使用测试脚本

```bash
python test_api.py
```

#### 方式B：使用curl

```bash
# 1. 注册用户
curl -X POST http://localhost:8000/api/users/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student1",
    "password": "test123456",
    "password2": "test123456",
    "role": "student"
  }'

# 2. 登录
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "student1",
    "password": "test123456"
  }'

# 保存返回的access token
```

#### 方式C：使用Postman或其他API工具

导入以下接口：
- POST `http://localhost:8000/api/users/` - 注册
- POST `http://localhost:8000/api/auth/login/` - 登录
- POST `http://localhost:8000/api/simulate/` - 触发模拟
- GET `http://localhost:8000/api/task/<task_id>/` - 查询状态
- GET `http://localhost:8000/api/data/<task_id>/` - 获取数据

### 3. 完整测试流程

```bash
# 运行完整测试
python test_api.py
```

测试流程：
1. ✓ 注册用户
2. ✓ 登录获取Token
3. ✓ 获取运动员参数
4. ✓ 触发100米模拟
5. ✓ 轮询任务状态
6. ✓ 获取降采样数据

## 常见问题

### Q1: 端口被占用

**错误**：`Error: That port is already in use.`

**解决**：
```bash
# 使用其他端口
python manage.py runserver 8080
```

### Q2: 找不到Python命令

**错误**：`command not found: python`

**解决**：
```bash
# 尝试使用python3
python3 manage.py runserver
```

### Q3: pip安装失败

**错误**：`ERROR: Could not find a version that satisfies the requirement...`

**解决**：
```bash
# 升级pip
pip install --upgrade pip

# 或使用pip3
pip3 install -r requirements.txt
```

### Q4: 数据库迁移错误

**错误**：`django.db.utils.OperationalError: no such table`

**解决**：
```bash
# 删除旧的迁移文件和数据库
rm -rf core/migrations/
rm db.sqlite3

# 重新创建
python manage.py makemigrations core
python manage.py migrate
```

### Q5: 模块导入错误

**错误**：`ModuleNotFoundError: No module named 'rest_framework'`

**解决**：
```bash
# 确保已安装依赖
pip install -r requirements.txt
```

### Q6: 前端npm install失败

**错误**：`npm ERR! code ENOENT`

**解决**：
```bash
# 确保在frontend目录
cd frontend

# 清除缓存
npm cache clean --force

# 重新安装
npm install
```

## 验证运行成功

### 后端验证

1. **服务器启动成功**：
   ```
   Starting development server at http://127.0.0.1:8000/
   ```

2. **访问API根路径**：
   ```bash
   curl http://localhost:8000/api/
   ```
   应该返回可用接口列表

3. **访问管理后台**：
   打开 `http://localhost:8000/admin`
   能看到登录页面

### 前端验证（如果已实现）

1. **开发服务器启动**：
   ```
   ➜  Local:   http://localhost:3000/
   ```

2. **访问首页**：
   打开 `http://localhost:3000`
   能看到登录页面

## 停止服务

### 停止后端

在运行 `python manage.py runserver` 的终端按 `Ctrl+C`

### 停止前端

在运行 `npm run dev` 的终端按 `Ctrl+C`

## 下一步

1. **后端已完全实现**，可以直接使用
2. **前端需要实现**，请参考：
   - [`frontend/FRONTEND_GUIDE.md`](frontend/FRONTEND_GUIDE.md) - 完整实现指南
   - [`frontend/README.md`](frontend/README.md) - 前端文档

3. **查看文档**：
   - [`README.md`](README.md) - 完整系统文档
   - [`API_DOCUMENTATION.md`](API_DOCUMENTATION.md) - API接口文档
   - [`QUICKSTART.md`](QUICKSTART.md) - 快速入门

## 开发建议

### 后端开发

```bash
# 创建新的数据模型后
python manage.py makemigrations
python manage.py migrate

# 创建超级用户
python manage.py createsuperuser

# 收集静态文件（生产环境）
python manage.py collectstatic
```

### 前端开发

```bash
# 安装新的Shadcn UI组件
npx shadcn-ui@latest add button

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

## 生产部署

### 后端部署

```bash
# 安装Gunicorn
pip install gunicorn

# 启动Gunicorn
gunicorn energy_system.wsgi:application --bind 0.0.0.0:8000
```

### 前端部署

```bash
# 构建
npm run build

# dist目录包含静态文件，使用Nginx服务
```

## 获取帮助

如果遇到问题：

1. 查看错误日志
2. 检查 `requirements.txt` 依赖是否正确安装
3. 确认Python和Node.js版本符合要求
4. 查看项目文档
5. 检查端口是否被占用

## 快速命令参考

```bash
# 后端
pip install -r requirements.txt          # 安装依赖
python manage.py makemigrations          # 生成迁移
python manage.py migrate                 # 应用迁移
python manage.py createsuperuser         # 创建管理员
python manage.py runserver               # 启动服务器
python test_api.py                       # 测试API

# 前端
cd frontend                              # 进入前端目录
npm install                              # 安装依赖
npx shadcn-ui@latest init               # 初始化Shadcn UI
npm run dev                              # 启动开发服务器
npm run build                            # 构建生产版本
```

---

**祝您使用愉快！** 🚀