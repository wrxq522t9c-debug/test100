import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import { ChartTest } from './pages/ChartTest';
import { Parameters } from './pages/Parameters';
import { Simulate } from './pages/Simulate';
import { History } from './pages/History';
import { Students } from './pages/Students';
import { Monitor } from './pages/Monitor';
import { Statistics } from './pages/Statistics';

/**
 * 主应用组件
 * - 路由配置
 * - 认证守卫
 */
function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <Routes>
          {/* 公开路由 */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* 受保护路由 */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/chart-test" element={<ProtectedRoute><ChartTest /></ProtectedRoute>} />
          <Route path="/parameters" element={<ProtectedRoute><Parameters /></ProtectedRoute>} />
          <Route path="/simulate" element={<ProtectedRoute><Simulate /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
          <Route path="/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
          <Route path="/monitor" element={<ProtectedRoute><Monitor /></ProtectedRoute>} />
          <Route path="/statistics" element={<ProtectedRoute><Statistics /></ProtectedRoute>} />
          
          {/* 默认路由 */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Router>
  );
}

/**
 * 路由守卫组件
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

/**
 * 404页面
 */
function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-cyan-500 mb-4">404</h1>
        <p className="text-xl text-gray-400 mb-8">页面未找到</p>
        <a href="/login" className="btn-primary">
          返回登录
        </a>
      </div>
    </div>
  );
}

export default App;