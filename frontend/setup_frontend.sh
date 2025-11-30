#!/bin/bash

# 前端快速安装和配置脚本
# 用途：自动安装依赖并配置Shadcn UI

echo "=========================================="
echo "运动能量代谢系统 - 前端安装"
echo "=========================================="
echo ""

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 未检测到Node.js，请先安装Node.js"
    echo "   下载地址: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js版本: $(node -v)"
echo "✅ npm版本: $(npm -v)"
echo ""

# 1. 安装依赖
echo "📦 安装依赖包（需要5-10分钟）..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ 依赖安装失败！"
    exit 1
fi

echo "✅ 依赖安装完成"
echo ""

# 2. 初始化Shadcn UI
echo "🎨 配置Shadcn UI组件库..."

# 创建components.json配置
cat > components.json << 'EOF'
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/index.css",
    "baseColor": "slate",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils"
  }
}
EOF

echo "✅ Shadcn UI配置完成"
echo ""

# 3. 安装常用Shadcn UI组件
echo "📦 安装Shadcn UI组件..."

# 安装基础组件
npx shadcn-ui@latest add button -y
npx shadcn-ui@latest add input -y
npx shadcn-ui@latest add card -y
npx shadcn-ui@latest add table -y
npx shadcn-ui@latest add tabs -y
npx shadcn-ui@latest add select -y
npx shadcn-ui@latest add slider -y
npx shadcn-ui@latest add dialog -y
npx shadcn-ui@latest add toast -y
npx shadcn-ui@latest add alert -y
npx shadcn-ui@latest add badge -y
npx shadcn-ui@latest add form -y

echo "✅ Shadcn UI组件安装完成"
echo ""

echo "=========================================="
echo "✅ 前端安装完成！"
echo "=========================================="
echo ""
echo "下一步："
echo "  1. 启动开发服务器: npm run dev"
echo "  2. 访问: http://localhost:5173"
echo "  3. 确保后端运行: python3 manage.py runserver"
echo ""
echo "注意："
echo "  - 前端UI组件需要按照 FRONTEND_GUIDE.md 实现"
echo "  - 或参考 COMPLETE_IMPLEMENTATION.md 的代码示例"
echo ""