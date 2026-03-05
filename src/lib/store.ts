import { useState, useCallback } from 'react';
import type { Post, Log, PostAnalytics, AppSettings } from './types';

function useLocalStorage<T>(key: string, defaultValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    setState(prev => {
      const next = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      localStorage.setItem(key, JSON.stringify(next));
      return next;
    });
  }, [key]);

  return [state, setValue];
}

export function usePosts() {
  const [posts, setPosts] = useLocalStorage<Post[]>('xauto_posts', []);

  const addPost = useCallback((content: string, scheduledAt: string) => {
    const post: Post = {
      id: crypto.randomUUID(),
      content,
      scheduled_at: scheduledAt,
      status: 'scheduled',
      created_at: new Date().toISOString(),
    };
    setPosts(prev => [post, ...prev]);
    return post;
  }, [setPosts]);

  const updatePost = useCallback((id: string, updates: Partial<Post>) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, [setPosts]);

  const deletePost = useCallback((id: string) => {
    setPosts(prev => prev.filter(p => p.id !== id));
  }, [setPosts]);

  return { posts, addPost, updatePost, deletePost };
}

export function useLogs() {
  const [logs, setLogs] = useLocalStorage<Log[]>('xauto_logs', []);

  const addLog = useCallback((postId: string, eventType: Log['event_type'], message: string) => {
    const log: Log = {
      id: crypto.randomUUID(),
      post_id: postId,
      event_type: eventType,
      message,
      created_at: new Date().toISOString(),
    };
    setLogs(prev => [log, ...prev]);
    return log;
  }, [setLogs]);

  return { logs, addLog };
}

export function useAnalytics() {
  const [analytics, setAnalytics] = useLocalStorage<PostAnalytics[]>('xauto_analytics', []);

  const addAnalytics = useCallback((postId: string) => {
    const impressions = Math.floor(Math.random() * 4900) + 100;
    const likes = Math.floor(Math.random() * impressions * 0.1);
    const retweets = Math.floor(Math.random() * impressions * 0.05);
    const clicks = Math.floor(Math.random() * impressions * 0.08);
    const ctr = parseFloat((clicks / impressions).toFixed(4));

    const entry: PostAnalytics = {
      id: crypto.randomUUID(),
      post_id: postId,
      impressions,
      likes,
      retweets,
      clicks,
      ctr,
    };
    setAnalytics(prev => [entry, ...prev]);
    return entry;
  }, [setAnalytics]);

  return { analytics, addAnalytics };
}

const defaultSettings: AppSettings = {
  api_key: '',
  api_secret: '',
  access_token: '',
  scheduler_frequency: '15min',
  scheduler_active: false,
};

export function useSettings() {
  const [settings, setSettings] = useLocalStorage<AppSettings>('xauto_settings', defaultSettings);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, [setSettings]);

  return { settings, updateSettings };
}
