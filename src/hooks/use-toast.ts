"use client";

import { useCallback, useEffect, useState } from "react";
import type { ToastMessage } from "@/types/image-compressor";

export function useToast() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = crypto.randomUUID();
      setToasts((current) => [...current, { ...toast, id }]);
      window.setTimeout(() => dismissToast(id), 3500);
    },
    [dismissToast],
  );

  useEffect(() => {
    return () => {
      setToasts([]);
    };
  }, []);

  return { toasts, showToast, dismissToast };
}
