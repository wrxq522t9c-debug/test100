import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../lib/axios';
import { LoginRequest, LoginResponse } from '../types/schema';

/**
 * 登录页面
 * - 用户名/密码登录
 * - JWT Token认证
 * - 深色主题 + 霓虹效果
 */
export default function Login() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  
  const [formData, setFormData] = useState<LoginRequest>({
    username: '',
    password: '',
  });
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. 登录获取Token
      const loginRes = await api.post<LoginResponse>('/auth/login/', formData);
      const { access, refresh } = loginRes.data;

      // 2. 获取用户信息
      const userRes = await api.get('/users/me/', {
        headers: { Authorization: `Bearer ${access}` }
      });

      // 3. 保存认证信息
      setAuth(userRes.data, access, refresh);

      // 4. 跳转到仪表板
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>
      </div>

      {/* 登录卡片 */}
      <div className="relative w-full max-w-md">
        <div className="glass rounded-2xl p-8 shadow-2xl glow-cyan">
          {/* Logo */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-cyan-400 mb-2">
              运动能量代谢系统
            </h1>
            <p className="text-gray-400">Sports Energy Metabolism System</p>
          </div>

          {/* 表单 */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 错误提示 */}
            {error && (
              <div className="bg-red-500/20 border border-red-500 rounded-lg p-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* 用户名 */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                用户名
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg 
                         text-white placeholder-gray-500 
                         focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent
                         transition-all duration-200"
                placeholder="请输入用户名"
                required
              />
            </div>

            {/* 密码 */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                密码
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg 
                         text-white placeholder-gray-500 
                         focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent
                         transition-all duration-200"
                placeholder="请输入密码"
                required
              />
            </div>

            {/* 登录按钮 */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-medium py-3 px-4 
                       rounded-lg transition-all duration-200 
                       hover:shadow-lg hover:shadow-cyan-500/50
                       disabled:opacity-50 disabled:cursor-not-allowed
                       flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="loading-spinner w-5 h-5 border-2"></div>
                  <span>登录中...</span>
                </>
              ) : (
                <span>登录</span>
              )}
            </button>
          </form>

          {/* 底部提示 */}
          <div className="mt-6 text-center text-sm text-gray-400">
            <p>测试账号：admin / admin123</p>
            <p className="mt-2">
              没有账号？
              <Link to="/register" className="text-cyan-400 hover:text-cyan-300 ml-1">
                立即注册
              </Link>
            </p>
          </div>
        </div>

        {/* 版本信息 */}
        <div className="text-center mt-6 text-gray-500 text-sm">
          <p>Version 1.0.0 | © 2024 运动能量代谢系统</p>
        </div>
      </div>
    </div>
  );
}