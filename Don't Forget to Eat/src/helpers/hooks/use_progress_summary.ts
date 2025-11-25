import { useCallback, useEffect, useState } from 'react';
import { ensureTodayProgress, getGoalsData, getProgressData } from '../data_manager/data_manager';
import type { GoalsData, ProgressData } from '../../constants/data_struct/data_interface';

export interface ProgressSummary {
  goals: GoalsData | null;
  progress: ProgressData | null;
  percent: number;
  loading: boolean;
  reload: () => Promise<void>;
}

// Hook that computes and returns a progress summary (goals, progress, percent)
export function useProgressSummary(): ProgressSummary {
  const [goals, setGoals] = useState<GoalsData | null>(null);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      await ensureTodayProgress();
      const [g, p] = await Promise.all([getGoalsData(), getProgressData()]);
      setGoals(g || null);
      setProgress(p || null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  // Compute percent; guard against division by zero and NaN
  const percent = (() => {
    const target: number = goals?.goal_target ?? 0;
    if (!target) return 0;
    const current: number = progress?.achieved_target ?? 0;
    const raw = (current / target) * 100;
    if (!isFinite(raw) || Number.isNaN(raw)) return 0;
    return Math.min(100, Math.round(raw));
  })();

  return { goals, progress, percent, loading, reload };
}
