import { useCallback, useEffect, useState } from 'react';
import { getPersonalData, getGoalsData, getProgressData } from './data_manager';
import type { PersonalData, GoalsData, ProgressData } from '../../constants/data_struct/data_interface';


// Hook to load and expose personal data (data, setData, loading, reload)
export function usePersonalData(): { data: PersonalData | null; setData: (d: PersonalData | null) => void; loading: boolean; reload: () => Promise<void>; } {
  const [data, setData] = useState<PersonalData | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const d = await getPersonalData();
      setData(d ?? null);
    } catch (e) {
      console.error('Failed loading personal data (hook)', e);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { let mounted = true; reload().then(() => { if (!mounted) return; }); return () => { mounted = false; }; }, [reload]);

  return { data, setData, loading, reload };
}


// Hook to load and expose goals data (data, setData, loading, reload)
export function useGoalsData(): { data: GoalsData | null; setData: (d: GoalsData | null) => void; loading: boolean; reload: () => Promise<void>; } {
  const [data, setData] = useState<GoalsData | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const d = await getGoalsData();
      setData(d ?? null);
    } catch (e) {
      console.error('Failed loading goals data (hook)', e);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { let mounted = true; reload().then(() => { if (!mounted) return; }); return () => { mounted = false; }; }, [reload]);

  return { data, setData, loading, reload };
}


// Hook to load and expose progress data (data, setData, loading, reload)
export function useProgressData(): { data: ProgressData | null; setData: (d: ProgressData | null) => void; loading: boolean; reload: () => Promise<void>; } {
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const d = await getProgressData();
      setData(d ?? null);
    } catch (e) {
      console.error('Failed loading progress data (hook)', e);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { let mounted = true; reload().then(() => { if (!mounted) return; }); return () => { mounted = false; }; }, [reload]);

  return { data, setData, loading, reload };
}
