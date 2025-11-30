import { useEffect, useRef, useState } from 'react';

interface UsePollingOptions<T> {
  fn: () => Promise<T>;
  interval: number;
  enabled: boolean;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  stopCondition?: (data: T) => boolean;
}

/**
 * 轮询Hook - 用于任务状态查询
 * @param fn 轮询函数
 * @param interval 轮询间隔（毫秒）
 * @param enabled 是否启用轮询
 * @param onSuccess 成功回调
 * @param onError 错误回调
 * @param stopCondition 停止条件
 */
export function usePolling<T>({
  fn,
  interval,
  enabled,
  onSuccess,
  onError,
  stopCondition,
}: UsePollingOptions<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setIsPolling(false);
      return;
    }

    setIsPolling(true);

    const poll = async () => {
      try {
        const result = await fn();
        setData(result);
        setError(null);
        
        if (onSuccess) {
          onSuccess(result);
        }

        // 检查停止条件
        if (stopCondition && stopCondition(result)) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          setIsPolling(false);
        }
      } catch (err) {
        const error = err as Error;
        setError(error);
        if (onError) {
          onError(error);
        }
      }
    };

    // 立即执行一次
    poll();

    // 设置定时轮询
    intervalRef.current = setInterval(poll, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, interval]);

  return { data, error, isPolling };
}