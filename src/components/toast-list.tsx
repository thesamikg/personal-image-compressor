"use client";

import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import type { ToastMessage } from "@/types/image-compressor";

interface ToastListProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const toneStyles = {
  success: {
    icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-950",
  },
  error: {
    icon: TriangleAlert,
    className: "border-red-200 bg-red-50 text-red-950",
  },
  info: {
    icon: Info,
    className: "border-sky-200 bg-sky-50 text-sky-950",
  },
};

export function ToastList({ toasts, onDismiss }: ToastListProps) {
  return (
    <div className="fixed right-4 top-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3">
      {toasts.map((toast) => {
        const tone = toneStyles[toast.tone];
        const Icon = tone.icon;

        return (
          <div
            className={`flex items-start gap-3 rounded-lg border px-4 py-3 shadow-sm ${tone.className}`}
            key={toast.id}
            role="status"
          >
            <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p className="min-w-0 flex-1 text-sm font-medium">{toast.title}</p>
            <button
              aria-label="Dismiss notification"
              className="rounded-md p-1 transition hover:bg-black/10"
              onClick={() => onDismiss(toast.id)}
              type="button"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
