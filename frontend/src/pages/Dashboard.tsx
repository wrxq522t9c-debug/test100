import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

/**
 * 仪表板页面
 * - 显示用户信息
 * - 根据角色显示不同内容
 */
function Dashboard() {
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <div className="min-h-screen p-8">
      {/* 头部 */}
      <div className="glass rounded-lg p-6 mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-cyan-400 mb-2">
              运动能量代谢系统
            </h1>
            <p className="text-gray-400">
              欢迎回来，{user?.username}！
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg
                     transition-all duration-200 hover:shadow-lg hover:shadow-red-500/50"
          >
            退出登录
          </button>
        </div>
      </div>

      {/* 用户信息卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-300 mb-2">用户名</h3>
          <p className="text-2xl font-bold text-cyan-400">{user?.username}</p>
        </div>
        
        <div className="glass rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-300 mb-2">角色</h3>
          <p className="text-2xl font-bold text-emerald-400">
            {user?.role === 'student' && '学生'}
            {user?.role === 'teacher' && '教师'}
            {user?.role === 'admin' && '管理员'}
          </p>
        </div>
        
        <div className="glass rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-300 mb-2">班级</h3>
          <p className="text-2xl font-bold text-purple-400">
            {user?.class_name || '未设置'}
          </p>
        </div>
      </div>

      {/* 功能区域 */}
      <div className="glass rounded-lg p-8">
        <h2 className="text-2xl font-bold text-white mb-6">快速开始</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* 学生功能 */}
          {(user?.role === 'student' || user?.role === 'admin') && (
            <>
              <FeatureCard
                title="参数设置"
                description="自定义运动员生理参数"
                icon="⚙️"
                color="cyan"
                onClick={() => navigate('/parameters')}
              />
              <FeatureCard
                title="模拟实验"
                description="开始能量代谢模拟"
                icon="🏃"
                color="emerald"
                onClick={() => navigate('/simulate')}
              />
              <FeatureCard
                title="历史记录"
                description="查看实验历史数据"
                icon="📊"
                color="purple"
                onClick={() => navigate('/history')}
              />
            </>
          )}
          
          {/* 教师功能 */}
          {(user?.role === 'teacher' || user?.role === 'admin') && (
            <>
              <FeatureCard
                title="学生管理"
                description="管理学生账号和班级"
                icon="👥"
                color="blue"
                onClick={() => navigate('/students')}
              />
              <FeatureCard
                title="实验监测"
                description="实时监控学生实验"
                icon="📡"
                color="yellow"
                onClick={() => navigate('/monitor')}
              />
              <FeatureCard
                title="统计分析"
                description="查看班级统计数据"
                icon="📈"
                color="pink"
                onClick={() => navigate('/statistics')}
              />
            </>
          )}
        </div>

        {/* 测试链接 */}
        <div className="mt-8 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
          <p className="text-emerald-300 text-sm mb-3">
            ✨ <strong>新功能：</strong>图表组件已完成！点击下方按钮查看演示
          </p>
          <button
            onClick={() => navigate('/chart-test')}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg
                     transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/50"
          >
            查看图表演示
          </button>
        </div>

        {/* 提示信息 */}
        <div className="mt-4 p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
          <p className="text-cyan-300 text-sm">
            💡 <strong>提示：</strong>前端UI组件正在开发中。
            当前可以通过API测试所有功能：<code className="bg-gray-800 px-2 py-1 rounded">python3 test_api.py</code>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
export { Dashboard };

/**
 * 功能卡片组件
 */
function FeatureCard({ title, description, icon, color, onClick }: {
  title: string;
  description: string;
  icon: string;
  color: string;
  onClick?: () => void;
}) {
  const colorClasses = {
    cyan: 'border-cyan-500/30 hover:border-cyan-500 hover:shadow-cyan-500/20',
    emerald: 'border-emerald-500/30 hover:border-emerald-500 hover:shadow-emerald-500/20',
    purple: 'border-purple-500/30 hover:border-purple-500 hover:shadow-purple-500/20',
    blue: 'border-blue-500/30 hover:border-blue-500 hover:shadow-blue-500/20',
    yellow: 'border-yellow-500/30 hover:border-yellow-500 hover:shadow-yellow-500/20',
    pink: 'border-pink-500/30 hover:border-pink-500 hover:shadow-pink-500/20',
  };

  return (
    <div
      onClick={onClick}
      className={`glass rounded-lg p-6 border-2 ${colorClasses[color as keyof typeof colorClasses]}
                    hover:shadow-xl transition-all duration-300 cursor-pointer group`}
    >
      <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-gray-400 text-sm">{description}</p>
    </div>
  );
}