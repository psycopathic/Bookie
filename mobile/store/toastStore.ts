import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

export type ToastState = {
  visible: boolean;
  title: string;
  message?: string;
  type: ToastType;
  duration: number;
  showToast: (options: {
    title: string;
    message?: string;
    type?: ToastType;
    duration?: number;
  }) => void;
  hideToast: () => void;
};

export const useToastStore = create<ToastState>((set) => ({
  visible: false,
  title: '',
  message: undefined,
  type: 'info',
  duration: 3000,
  showToast: ({ title, message, type = 'info', duration = 3000 }) =>
    set({ visible: true, title, message, type, duration }),
  hideToast: () => set({ visible: false }),
}));
