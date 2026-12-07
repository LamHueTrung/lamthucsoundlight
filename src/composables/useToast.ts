import { ref } from 'vue';
import type { ToastMessage } from '@/types/stage';

const toasts = ref<ToastMessage[]>([]);
let nextToastId = 1;

export function useToast() {
  function pushToast(
    title: string,
    detail?: string,
    variant: ToastMessage['variant'] = 'info',
    durationMs = 3600
  ): void {
    const id = nextToastId++;
    toasts.value = [...toasts.value, { id, title, detail, variant }];
    window.setTimeout(() => {
      dismissToast(id);
    }, durationMs);
  }

  function dismissToast(id: number): void {
    toasts.value = toasts.value.filter((item) => item.id !== id);
  }

  return {
    toasts,
    pushToast,
    dismissToast,
  };
}
