'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export interface ProgressMap {
  [taskId: string]: boolean;
}

export function useProgress(initialProgressMap?: ProgressMap) {
  const [progressMap, setProgressMap] = useState<ProgressMap>(initialProgressMap || {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingToggles = useRef<Set<string>>(new Set());

  // Function to fetch progress from database and set it as map state
  const getProgress = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/progress');
      if (!res.ok) {
        throw new Error(`Failed to fetch progress: ${res.statusText}`);
      }
      const data = await res.json();
      const map: ProgressMap = {};
      if (data.progress) {
        data.progress.forEach((p: { task_id: string; completed: boolean }) => {
          map[p.task_id] = p.completed;
        });
      }
      setProgressMap(map);
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching progress.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch progress on load if no initial map was provided
  useEffect(() => {
    if (!initialProgressMap) {
      getProgress();
    }
  }, [initialProgressMap, getProgress]);

  // Toggle function that implements optimistic state updates and rollback on error
  const toggleTask = useCallback(async (taskId: string) => {
    // Prevent double calls (rapid clicks)
    if (pendingToggles.current.has(taskId)) {
      return;
    }

    pendingToggles.current.add(taskId);
    const previousValue = !!progressMap[taskId];

    // Optimistic Update
    setProgressMap((prev) => ({
      ...prev,
      [taskId]: !previousValue,
    }));

    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ taskId }),
      });

      if (!res.ok) {
        throw new Error(`Failed to update task progress: ${res.statusText}`);
      }

      const result = await res.json();
      if (result.success && result.progress) {
        // Enforce synchronization with the actual DB return status
        setProgressMap((prev) => ({
          ...prev,
          [taskId]: result.progress.completed,
        }));
      } else {
        throw new Error('API did not return a valid progress record.');
      }
    } catch (err: any) {
      // Rollback optimistic update
      setProgressMap((prev) => ({
        ...prev,
        [taskId]: previousValue,
      }));
      setError(err.message || 'An error occurred during task toggle.');
    } finally {
      pendingToggles.current.delete(taskId);
    }
  }, [progressMap]);

  return {
    progressMap,
    loading,
    error,
    getProgress,
    toggleTask,
  };
}
