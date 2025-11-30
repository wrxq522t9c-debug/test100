#!/bin/bash
# 一键安装和初始化脚本

echo "=========================================="
echo "运动能量代谢动态模拟实验系统 - 安装脚本"
echo "=========================================="

# 1. 检查Python版本
echo "检查Python版本..."
python3 --version

# 2. 创建虚拟环境（可选）
echo "是否创建虚拟环境？(y/n)"
read -r create_venv
if [ "$create_venv" = "y" ]; then
    echo "创建虚拟环境..."
    python3 -m venv venv
    source venv/bin/activate
fi

# 3. 安装依赖
echo "安装依赖包..."
pip install -r requirements.txt

# 4. 数据库迁移
echo "执行数据库迁移..."
python manage.py makemigrations
python manage.py migrate

# 5. 创建超级用户
echo "是否创建管理员账号？(y/n)"
read -r create_admin
if [ "$create_admin" = "y" ]; then
    echo "创建管理员账号..."
    python manage.py createsuperuser
fi

# 6. 收集静态文件
echo "收集静态文件..."
python manage.py collectstatic --noinput

echo "=========================================="
echo "安装完成！"
echo "运行命令启动服务器："
echo "  python manage.py runserver"
echo "或使用快捷脚本："
echo "  ./run.sh"
echo "=========================================="