import { useEffect, useState } from 'react';

export type ToastVariant = 'default' | 'destructive' | 'success';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
}

let state: ToastItem[] = [];
const subscribers = new Set<(t: ToastItem[]) => void>();

function notify() {
  subscribers.forEach((fn) => fn([...state]));
}

export function dismissToast(id: string) {
  state = state.filter((t) => t.id !== id);
  notify();
}

export function toast(item: Omit<ToastItem, 'id'>, durationMs = 4000) {
  const id = Math.random().toString(36).slice(2);
  state = [...state, { ...item, id }];
  notify();
  setTimeout(() => dismissToast(id), durationMs);
}

export function useToasts() {
  const [toasts, setToasts] = useState<ToastItem[]>(state);
  useEffect(() => {
    subscribers.add(setToasts);
    return () => { subscribers.delete(setToasts); };
  }, []);
  return toasts;
}
