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
    className: "border-[#abefc6] bg-white text-[#085d3a]",
  },
  error: {
    icon: TriangleAlert,
    className: "border-[#fecdca] bg-white text-[#912018]",
  },
  info: {
    icon: Info,
    className: "border-[#b2ddff] bg-white text-[#175cd3]",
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
            className={`animate-fade-up flex items-start gap-3 rounded-lg border px-4 py-3 shadow-[0_16px_40px_rgba(16,24,40,0.12)] ${tone.className}`}
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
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
