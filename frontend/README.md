# 运动能量代谢动态模拟实验系统 - 前端

基于 React + TypeScript + Vite 的现代化前端应用

## 技术栈

- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **UI组件**: Shadcn UI (基于Radix UI)
- **样式**: Tailwind CSS (深色模式)
- **图表**: Chart.js (Canvas渲染)
- **状态管理**: Zustand
- **HTTP客户端**: Axios
- **路由**: React Router 6

## 核心特性

### 1. 动态回放引擎
- ✅ 模拟实时数据生成效果
- ✅ 支持播放/暂停/重置/变速（0.5x/1x/2x）
- ✅ 进度条拖拽跳转
- ✅ 平滑动画过渡（Chart.js easing）

### 2. 现代UI风格
- ✅ 深色模式（#0f172a背景）
- ✅ 磨砂玻璃效果（backdrop-blur）
- ✅ 霓虹配色（蓝#06b6d4/绿#10b981）
- ✅ Shadcn UI组件库

### 3. 高性能图表
- ✅ Chart.js Canvas渲染
- ✅ 动态数据流（60fps）
- ✅ 多Y轴配置
- ✅ 力竭特效标注

### 4. 完整功能
- ✅ JWT认证（自动刷新Token）
- ✅ 轮询机制（任务状态/快照）
- ✅ 学生端（参数设置/模拟观测/历史记录）
- ✅ 教师端（学生管理/实验监控/统计分析）

## 快速开始

### 安装依赖

```bash
npm install
```

### 初始化Shadcn UI

```bash
# 初始化配置
npx shadcn-ui@latest init

# 安装所需组件
npx shadcn-ui@latest add button input card table dialog tabs slider select badge toast alert
```

### 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:3000`

### 构建生产版本

```bash
npm run build
```

## 项目结构

```
src/
├── api/              # API接口层
├── components/       # 组件
│   ├── ui/          # Shadcn UI组件
│   ├── charts/      # 图表组件
│   ├── playback/    # 回放引擎
│   └── layout/      # 布局组件
├── pages/           # 页面
│   ├── auth/        # 认证页面
│   ├── student/     # 学生端
│   └── teacher/     # 教师端
├── store/           # Zustand状态
├── hooks/           # 自定义Hooks
├── utils/           # 工具函数
├── types/           # TypeScript类型
└── styles/          # 全局样式
```

## 环境变量

创建 `.env` 文件：

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## 核心组件说明

### PlaybackEngine（动态回放引擎）

```typescript
<PlaybackEngine 
  data={chartData}      // 降采样数据
  samplingRate={10}     // 采样率（秒）
/>
```

**功能**:
- 按采样率分批推送数据到图表
- 支持播放控制（播放/暂停/重置/变速）
- 进度条拖拽跳转
- 平滑动画过渡

### EnergyChart（四大供能曲线）

```typescript
<EnergyChart 
  data={data.chart_a}
  samplingRate={10}
/>
```

**显示**:
- 磷酸原/糖酵解/糖有氧/脂肪有氧功率
- PCr库存/血乳酸状态量
- 力竭特效标注

### ATPChart（ATP消耗恢复）

```typescript
<ATPChart 
  data={data.chart_b}
  samplingRate={10}
/>
```

**显示**:
- ATP净消耗率（正=消耗，负=恢复）
- ATP累计变化

## API对接

### 认证

```typescript
import { authAPI } from '@/api/auth';

// 登录
const { access, refresh } = await authAPI.login({
  username: 'student1',
  password: 'password123'
});

// 注册
await authAPI.register({
  username: 'student1',
  password: 'password123',
  password2: 'password123',
  role: 'student'
});
```

### 模拟

```typescript
import { simulationAPI } from '@/api/simulation';

// 1. 触发模拟
const { task_id } = await simulationAPI.trigger({
  experiment_config: {
    project_type: 'race',
    subtype: '100m',
    params: {}
  }
});

// 2. 轮询状态
const status = await simulationAPI.getTaskStatus(task_id);

// 3. 获取数据
if (status.status === 2) {
  const data = await simulationAPI.getData(task_id);
}
```

### 轮询Hook

```typescript
import { usePolling } from '@/hooks/usePolling';

const { data, isPolling, startPolling, stopPolling } = usePolling({
  fn: () => simulationAPI.getTaskStatus(taskId),
  interval: 5000, // 5秒
  shouldStop: (data) => data.status === 2 || data.status === 3,
  onSuccess: (data) => {
    if (data.status === 2) {
      console.log('任务完成');
    }
  }
});

// 开始轮询
startPolling();
```

## 样式指南

### 深色模式

```tsx
<div className="bg-slate-900 text-slate-100">
  深色背景 + 浅色文字
</div>
```

### 磨砂玻璃

```tsx
<div className="bg-white/10 backdrop-blur-lg border border-white/20">
  磨砂玻璃效果
</div>
```

### 霓虹配色

```tsx
<button className="bg-cyan-500 hover:bg-cyan-600 focus:ring-2 focus:ring-cyan-500">
  霓虹蓝按钮
</button>

<button className="bg-emerald-500 hover:bg-emerald-600">
  霓虹绿按钮
</button>
```

### 卡片样式

```tsx
<div className="bg-white/5 backdrop-blur-lg border border-white/20 rounded-lg p-6 shadow-xl shadow-cyan-500/10">
  运动实验室风格卡片
</div>
```

## 性能优化

### 1. Chart.js配置

```typescript
const options = {
  animation: {
    duration: samplingRate * 500, // 采样间隔的一半
    easing: 'easeInOutQuad',
  },
  spanGaps: true, // 大数据集优化
};
```

### 2. 回放引擎

```typescript
// 定时器间隔 = 采样率 / 速度
const interval = (samplingRate * 1000) / speed;
```

### 3. 数据切片

```typescript
// 只渲染当前索引之前的数据
const currentData = {
  time: data.time.slice(0, currentIndex + 1),
  P_PCr: data.P_PCr.slice(0, currentIndex + 1),
  // ...
};
```

## 常见问题

### Q1: Shadcn UI组件找不到

```bash
# 确保已初始化
npx shadcn-ui@latest init

# 安装缺失的组件
npx shadcn-ui@latest add button
```

### Q2: API请求401错误

检查Token是否过期，Axios拦截器会自动刷新。

### Q3: 图表不显示

确保Chart.js已注册所需组件：

```typescript
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  // ...
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  // ...
);
```

### Q4: 回放卡顿

- 检查采样率配置
- 确保动画duration正确
- 大数据集启用spanGaps

## 开发建议

1. **组件化**: 每个功能模块独立组件
2. **类型安全**: 严格使用TypeScript类型
3. **响应式**: 使用Tailwind响应式前缀（sm:/md:/lg:）
4. **性能**: 使用React.memo优化重渲染
5. **错误处理**: 使用Error Boundary捕获错误

## 部署

### 构建

```bash
npm run build
```

### 预览

```bash
npm run preview
```

### Nginx配置

```nginx
server {
    listen 80;
    server_name example.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:8000;
    }
}
```

## 文档

- [完整指南](./FRONTEND_GUIDE.md)
- [API文档](../API_DOCUMENTATION.md)
- [后端文档](../README.md)

## 许可证

本项目仅供教学和研究使用。