import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { User, RegisterRequest } from '@/types/schema';
import { Users, UserPlus, Edit, Trash2, Ban, CheckCircle, AlertCircle, Loader2, Search } from 'lucide-react';

/**
 * 学生管理页面（教师端）
 * - 学生列表展示
 * - 添加学生
 * - 编辑学生信息
 * - 禁用/启用学生
 * - 删除学生
 * - 搜索和筛选
 */
export const Students: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // 添加/编辑学生
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<User | null>(null);
  const [formData, setFormData] = useState<RegisterRequest>({
    username: '',
    password: '',
    password2: '',
    email: '',
    role: 'student',
    class_name: '',
    first_name: '',
    last_name: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // 删除确认
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // 加载学生列表
  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/users/');
      console.log('API Response:', response.data); // 调试日志
      
      // 处理不同的响应格式
      let userList: User[] = [];
      if (Array.isArray(response.data)) {
        userList = response.data;
      } else if (response.data && Array.isArray(response.data.results)) {
        // 分页格式
        userList = response.data.results;
      } else if (response.data && typeof response.data === 'object') {
        // 可能是单个对象，转换为数组
        userList = [response.data];
      }
      
      // 只显示学生
      const studentList = userList.filter(u => u.role === 'student');
      setStudents(studentList);
    } catch (err: any) {
      console.error('Load students error:', err);
      setError('加载学生列表失败：' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  // 打开添加学生模态框
  const handleAddStudent = () => {
    setEditingStudent(null);
    setFormData({
      username: '',
      password: '',
      password2: '',
      email: '',
      role: 'student',
      class_name: user?.class_name || '',
      first_name: '',
      last_name: '',
    });
    setShowModal(true);
  };

  // 打开编辑学生模态框
  const handleEditStudent = (student: User) => {
    setEditingStudent(student);
    setFormData({
      username: student.username,
      password: '',
      password2: '',
      email: student.email || '',
      role: 'student',
      class_name: student.class_name || '',
      first_name: student.first_name || '',
      last_name: student.last_name || '',
    });
    setShowModal(true);
  };

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 验证
    if (!editingStudent && formData.password !== formData.password2) {
      setError('两次密码输入不一致');
      return;
    }

    setSubmitting(true);
    try {
      if (editingStudent) {
        // 编辑学生 - 使用 PATCH 进行部分更新
        const updateData = {
          email: formData.email,
          class_name: formData.class_name,
          first_name: formData.first_name,
          last_name: formData.last_name,
        };
        console.log('Updating student:', editingStudent.id, updateData);
        const response = await api.patch(`/users/${editingStudent.id}/`, updateData);
        console.log('Update response:', response.data);
      } else {
        // 添加学生
        console.log('Creating student:', formData);
        const response = await api.post('/auth/register/', formData);
        console.log('Create response:', response.data);
      }
      setShowModal(false);
      loadStudents();
    } catch (err: any) {
      console.error('Submit error:', err.response?.data);
      const errorMsg = err.response?.data?.detail
        || err.response?.data?.username?.[0]
        || err.response?.data?.password?.[0]
        || JSON.stringify(err.response?.data)
        || '操作失败';
      setError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // 删除学生
  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个学生吗？此操作不可恢复。')) {
      return;
    }

    setDeletingId(id);
    try {
      await api.delete(`/users/${id}/`);
      loadStudents();
    } catch (err: any) {
      setError('删除失败：' + (err.response?.data?.detail || err.message));
    } finally {
      setDeletingId(null);
    }
  };

  // 禁用/启用学生
  const handleToggleActive = async (student: User) => {
    try {
      console.log('Toggling active status for student:', student.id, !student.is_active);
      const response = await api.patch(`/users/${student.id}/`, {
        is_active: !student.is_active,
      });
      console.log('Toggle response:', response.data);
      loadStudents();
    } catch (err: any) {
      console.error('Toggle active error:', err.response?.data);
      setError('操作失败：' + (err.response?.data?.detail || err.message));
    }
  };

  // 搜索过滤
  const filteredStudents = students.filter(
    (s) =>
      s.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.class_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.last_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">加载学生列表中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* 页面头部 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 flex items-center gap-3">
              <Users className="w-8 h-8 text-cyan-400" />
              学生管理
            </h1>
            <p className="text-gray-400 mt-2">管理学生账号和信息</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg
                     border border-gray-600 hover:border-gray-500 transition-all"
          >
            返回
          </button>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="text-red-400">{error}</div>
          </div>
        )}

        {/* 工具栏 */}
        <div className="glass rounded-lg p-4 border border-gray-700">
          <div className="flex items-center justify-between gap-4">
            {/* 搜索框 */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索学生（用户名、姓名、班级）"
                className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg
                         text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {/* 添加按钮 */}
            <button
              onClick={handleAddStudent}
              className="px-6 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg
                       transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/30"
            >
              <UserPlus className="w-5 h-5" />
              添加学生
            </button>
          </div>

          {/* 统计信息 */}
          <div className="mt-4 flex items-center gap-6 text-sm text-gray-400">
            <span>总计：{students.length} 人</span>
            <span>当前显示：{filteredStudents.length} 人</span>
            {user?.class_name && <span>班级：{user.class_name}</span>}
          </div>
        </div>

        {/* 学生列表 */}
        <div className="glass rounded-lg p-6 border border-gray-700">
          {filteredStudents.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">
                {searchTerm ? '未找到匹配的学生' : '暂无学生'}
              </p>
              {!searchTerm && (
                <button
                  onClick={handleAddStudent}
                  className="mt-4 px-6 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg
                           transition-all"
                >
                  添加第一个学生
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">用户名</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">姓名</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">班级</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">邮箱</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">状态</th>
                    <th className="text-right py-3 px-4 text-gray-400 font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
                    >
                      <td className="py-3 px-4 text-white font-medium">{student.username}</td>
                      <td className="py-3 px-4 text-gray-300">
                        {student.first_name || student.last_name
                          ? `${student.first_name || ''} ${student.last_name || ''}`.trim()
                          : '-'}
                      </td>
                      <td className="py-3 px-4 text-gray-300">{student.class_name || '-'}</td>
                      <td className="py-3 px-4 text-gray-300">{student.email || '-'}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            student.is_active
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-gray-500/20 text-gray-400'
                          }`}
                        >
                          {student.is_active ? '正常' : '已禁用'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditStudent(student)}
                            className="p-2 text-cyan-400 hover:bg-cyan-500/20 rounded-lg transition-all"
                            title="编辑"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleToggleActive(student)}
                            className={`p-2 rounded-lg transition-all ${
                              student.is_active
                                ? 'text-yellow-400 hover:bg-yellow-500/20'
                                : 'text-emerald-400 hover:bg-emerald-500/20'
                            }`}
                            title={student.is_active ? '禁用' : '启用'}
                          >
                            {student.is_active ? (
                              <Ban className="w-4 h-4" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(student.id)}
                            disabled={deletingId === student.id}
                            className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-all
                                     disabled:opacity-50 disabled:cursor-not-allowed"
                            title="删除"
                          >
                            {deletingId === student.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 添加/编辑模态框 */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass rounded-lg p-6 max-w-md w-full border border-gray-700">
            <h2 className="text-2xl font-bold text-white mb-6">
              {editingStudent ? '编辑学生' : '添加学生'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 用户名 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  用户名 *
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  disabled={!!editingStudent}
                  className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg
                           text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500
                           disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                />
              </div>

              {/* 密码（仅添加时） */}
              {!editingStudent && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      密码 *
                    </label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg
                               text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      确认密码 *
                    </label>
                    <input
                      type="password"
                      value={formData.password2}
                      onChange={(e) => setFormData({ ...formData, password2: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg
                               text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      required
                    />
                  </div>
                </>
              )}

              {/* 姓名 */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">姓</label>
                  <input
                    type="text"
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg
                             text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">名</label>
                  <input
                    type="text"
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg
                             text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              {/* 班级 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">班级</label>
                <input
                  type="text"
                  value={formData.class_name}
                  onChange={(e) => setFormData({ ...formData, class_name: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg
                           text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              {/* 邮箱 */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">邮箱</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg
                           text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              {/* 按钮 */}
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg
                           border border-gray-600 hover:border-gray-500 transition-all"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg
                           transition-all disabled:opacity-50 disabled:cursor-not-allowed
                           flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>保存中...</span>
                    </>
                  ) : (
                    <span>{editingStudent ? '保存' : '添加'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};