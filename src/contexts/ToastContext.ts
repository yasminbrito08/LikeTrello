import { create } from "zustand";

export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastStore {
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastType) => void;
  dismissToast: (id: string) => void;
}

const TOAST_DURATION_MS = 3500;

export const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],

  showToast(message, type = "success") {
    const trimmed = message.trim();
    if (!trimmed) return;

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    set((state) => ({
      toasts: [...state.toasts, { id, message: trimmed, type }],
    }));

    window.setTimeout(() => {
      get().dismissToast(id);
    }, TOAST_DURATION_MS);
  },

  dismissToast(id) {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },
}));

export function showToast(message: string, type: ToastType = "success") {
  useToastStore.getState().showToast(message, type);
}
