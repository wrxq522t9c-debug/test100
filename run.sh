#!/bin/bash
# 快速启动脚本

echo "启动运动能量代谢动态模拟实验系统..."

# 激活虚拟环境（如果存在）
if [ -d "venv" ]; then
    source venv/bin/activate
fi

# 启动Django开发服务器
python manage.py runserver 0.0.0.0:8000