import { useEffect, useState, useCallback } from 'react';
import {
  supabase,
  IS_DEMO,
  getProjects,
  addProject,
  toggleProject,
  deleteProject,
} from '../lib/supabase';
import type { Project } from '../types';

export function useProjects(householdId: string) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getProjects(householdId);
      setProjects(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [householdId]);

  useEffect(() => {
    load();

    if (IS_DEMO || !supabase) return;

    const channel = supabase
      .channel(`projects:${householdId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'projects', filter: `household_id=eq.${householdId}` },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [householdId, load]);

  const toggle = useCallback(async (id: string, isComplete: boolean) => {
    setProjects(prev => prev.map(p => (p.id === id ? { ...p, is_complete: isComplete } : p)));
    try {
      await toggleProject(id, isComplete);
    } catch {
      setProjects(prev => prev.map(p => (p.id === id ? { ...p, is_complete: !isComplete } : p)));
    }
  }, []);

  const add = useCallback(
    async (title: string) => {
      const newProject = await addProject(householdId, title);
      setProjects(prev => [...prev, newProject]);
    },
    [householdId]
  );

  const remove = useCallback(async (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    try {
      await deleteProject(id);
    } catch {
      // silent
    }
  }, []);

  return { projects, loading, error, toggle, add, remove, refresh: load };
}
