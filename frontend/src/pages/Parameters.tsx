import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/axios';
import { AthleteParams, AthleteParamsUpdate } from '@/types/schema';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

/**
 * 参数设置页面
 * - 运动员生理参数配置
 * - 参数范围校验
 * - 默认值加载
 * - 保存到后端
 */
export const Parameters: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  // 参数范围定义
  const PARAM_RANGES = {
    VO2max: { min: 40, max: 80, default: 65.0, unit: 'ml/kg/min', label: '最大摄氧量' },
    vVO2max: { min: 4.0, max: 7.0, default: 5.5, unit: 'm/s', label: '最大摄氧速度' },
    PCr_pool: { min: 15, max: 25, default: 20.0, unit: 'mmol/kg', label: 'PCr库存' },
    Lac_thresh: { min: 3.0, max: 6.0, default: 4.0, unit: 'mmol/L', label: '乳酸阈值' },
    Lac_tol: { min: 12, max: 18, default: 15.0, unit: 'mmol/L', label: '乳酸耐受' },
  };

  const [params, setParams] = useState<AthleteParamsUpdate>({
    VO2max: PARAM_RANGES.VO2max.default,
    vVO2max: PARAM_RANGES.vVO2max.default,
    PCr_pool: PARAM_RANGES.PCr_pool.default,
    Lac_thresh: PARAM_RANGES.Lac_thresh.default,
    Lac_tol: PARAM_RANGES.Lac_tol.default,
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // 加载现有参数
  useEffect(() => {
    loadParams();
  }, []);

  const loadParams = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get<AthleteParams>('/athlete-params/my_params/');
      setParams({
        VO2max: response.data.VO2max,
        vVO2max: response.data.vVO2max,
        PCr_pool: response.data.PCr_pool,
        Lac_thresh: response.data.Lac_thresh,
        Lac_tol: response.data.Lac_tol,
      });
    } catch (err: any) {
      // 如果没有参数，使用默认值
      if (err.response?.status === 404) {
        console.log('使用默认参数');
      } else {
        setError('加载参数失败：' + (err.response?.data?.detail || err.message));
      }
    } finally {
      setLoading(false);
    }
  };

  // 参数校验
  const validateParam = (key: keyof typeof PARAM_RANGES, value: number): string => {
    const range = PARAM_RANGES[key];
    if (isNaN(value)) {
      return '请输入有效数字';
    }
    if (value < range.min || value > range.max) {
      return `范围：${range.min} - ${range.max} ${range.unit}`;
    }
    return '';
  };

  // 处理输入变化
  const handleChange = (key: keyof AthleteParamsUpdate, value: string) => {
    const numValue = parseFloat(value);
    setParams({ ...params, [key]: numValue });
    
    // 实时校验
    const error = validateParam(key as keyof typeof PARAM_RANGES, numValue);
    setValidationErrors({ ...validationErrors, [key]: error });
    
    // 清除成功消息
    if (success) setSuccess('');
  };

  // 重置为默认值
  const handleReset = () => {
    setParams({
      VO2max: PARAM_RANGES.VO2max.default,
      vVO2max: PARAM_RANGES.vVO2max.default,
      PCr_pool: PARAM_RANGES.PCr_pool.default,
      Lac_thresh: PARAM_RANGES.Lac_thresh.default,
      Lac_tol: PARAM_RANGES.Lac_tol.default,
    });
    setValidationErrors({});
    setSuccess('');
    setError('');
  };

  // 保存参数
  const handleSave = async () => {
    // 全面校验
    const errors: Record<string, string> = {};
    Object.keys(params).forEach((key) => {
      const error = validateParam(
        key as keyof typeof PARAM_RANGES,
        params[key as keyof AthleteParamsUpdate] as number
      );
      if (error) errors[key] = error;
    });

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setError('请修正参数错误后再保存');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await api.put('/athlete-params/my_params/', params);
      setSuccess('参数保存成功！');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('保存失败：' + (err.response?.data?.detail || err.message));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner w-12 h-12 border-4 mx-auto mb-4"></div>
          <p className="text-gray-400">加载参数中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* 页面头部 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
              运动员参数设置
            </h1>
            <p className="text-gray-400 mt-2">
              自定义数字运动员的生理参数
            </p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg
                     border border-gray-600 hover:border-gray-500 transition-all"
          >
            返回
          </button>
        </div>

        {/* 用户信息 */}
        <div className="glass rounded-lg p-4 border border-cyan-500/30">
          <div className="flex items-center gap-2 text-cyan-400">
            <Info className="w-5 h-5" />
            <span className="font-medium">当前用户：{user?.username}</span>
            <span className="text-gray-500">|</span>
            <span className="text-gray-400">
              角色：{user?.role === 'student' ? '学生' : user?.role === 'teacher' ? '教师' : '管理员'}
            </span>
          </div>
        </div>

        {/* 消息提示 */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="text-red-400">{error}</div>
          </div>
        )}

        {success && (
          <div className="bg-emerald-500/20 border border-emerald-500 rounded-lg p-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="text-emerald-400">{success}</div>
          </div>
        )}

        {/* 参数表单 */}
        <div className="glass rounded-lg p-8 border border-gray-700">
          <h2 className="text-xl font-semibold text-white mb-6">生理参数</h2>
          
          <div className="space-y-6">
            {Object.entries(PARAM_RANGES).map(([key, config]) => (
              <div key={key} className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  {config.label} ({config.unit})
                </label>
                
                <div className="flex items-center gap-4">
                  {/* 输入框 */}
                  <input
                    type="number"
                    step={key === 'vVO2max' || key === 'Lac_thresh' ? '0.1' : '1'}
                    value={params[key as keyof AthleteParamsUpdate] || ''}
                    onChange={(e) => handleChange(key as keyof AthleteParamsUpdate, e.target.value)}
                    className={`flex-1 px-4 py-3 bg-gray-800/50 border rounded-lg 
                             text-white placeholder-gray-500 
                             focus:outline-none focus:ring-2 transition-all
                             ${validationErrors[key]
                               ? 'border-red-500 focus:ring-red-500'
                               : 'border-gray-700 focus:ring-cyan-500 focus:border-transparent'
                             }`}
                    placeholder={`${config.min} - ${config.max}`}
                  />
                  
                  {/* 范围滑块 */}
                  <input
                    type="range"
                    min={config.min}
                    max={config.max}
                    step={key === 'vVO2max' || key === 'Lac_thresh' ? '0.1' : '1'}
                    value={params[key as keyof AthleteParamsUpdate] || config.default}
                    onChange={(e) => handleChange(key as keyof AthleteParamsUpdate, e.target.value)}
                    className="flex-1 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer
                             [&::-webkit-slider-thumb]:appearance-none
                             [&::-webkit-slider-thumb]:w-4
                             [&::-webkit-slider-thumb]:h-4
                             [&::-webkit-slider-thumb]:rounded-full
                             [&::-webkit-slider-thumb]:bg-cyan-500
                             [&::-webkit-slider-thumb]:cursor-pointer
                             [&::-moz-range-thumb]:w-4
                             [&::-moz-range-thumb]:h-4
                             [&::-moz-range-thumb]:rounded-full
                             [&::-moz-range-thumb]:bg-cyan-500
                             [&::-moz-range-thumb]:border-0
                             [&::-moz-range-thumb]:cursor-pointer"
                  />
                </div>
                
                {/* 错误提示或范围提示 */}
                <div className="flex items-center justify-between text-xs">
                  {validationErrors[key] ? (
                    <span className="text-red-400">{validationErrors[key]}</span>
                  ) : (
                    <span className="text-gray-500">
                      范围：{config.min} - {config.max} {config.unit}
                    </span>
                  )}
                  <span className="text-gray-500">
                    默认：{config.default} {config.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 参数说明 */}
        <div className="glass rounded-lg p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">参数说明</h3>
          <div className="space-y-3 text-sm text-gray-400">
            <div>
              <span className="text-cyan-400 font-medium">VO₂max：</span>
              最大摄氧量，反映有氧能力的核心指标
            </div>
            <div>
              <span className="text-cyan-400 font-medium">vVO₂max：</span>
              达到VO₂max时的最小速度，用于判断运动强度
            </div>
            <div>
              <span className="text-cyan-400 font-medium">PCr_pool：</span>
              磷酸肌酸库存，决定无氧供能的持续时间
            </div>
            <div>
              <span className="text-cyan-400 font-medium">Lac_thresh：</span>
              乳酸阈值，超过此值乳酸快速堆积
            </div>
            <div>
              <span className="text-cyan-400 font-medium">Lac_tol：</span>
              乳酸耐受值，达到此值运动员力竭
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-4">
          <button
            onClick={handleReset}
            className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg
                     border border-gray-600 hover:border-gray-500 transition-all
                     font-medium"
          >
            重置为默认值
          </button>
          <button
            onClick={handleSave}
            disabled={saving || Object.keys(validationErrors).some(k => validationErrors[k])}
            className="flex-1 px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg
                     transition-all font-medium shadow-lg shadow-cyan-500/30
                     hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed
                     flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <div className="loading-spinner w-5 h-5 border-2"></div>
                <span>保存中...</span>
              </>
            ) : (
              <span>保存参数</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};