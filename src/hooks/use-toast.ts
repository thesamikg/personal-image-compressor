"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ToastMessage } from "@/types/image-compressor";

export function useToast() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timeoutIds = useRef(new Set<number>());

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = crypto.randomUUID();
      setToasts((current) => [...current, { ...toast, id }]);
      const timeoutId = window.setTimeout(() => {
        dismissToast(id);
        timeoutIds.current.delete(timeoutId);
      }, 3500);
      timeoutIds.current.add(timeoutId);
    },
    [dismissToast],
  );

  useEffect(() => {
    const timers = timeoutIds.current;

    return () => {
      timers.forEach(window.clearTimeout);
      timers.clear();
    };
  }, []);

  return { toasts, showToast, dismissToast };
}
