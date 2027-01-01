"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export type ToastTone = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  tone: ToastTone;
  title: string;
  description?: string;
}

export function useToasts() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, description }]);
    },
    []
  );

  return {
    toasts,
    dismiss,
    success: useCallback(
      (title: string, description?: string) => push("success", title, description),
      [push]
    ),
    error: useCallback(
      (title: string, description?: string) => push("error", title, description),
      [push]
    ),
    info: useCallback(
      (title: string, description?: string) => push("info", title, description),
      [push]
    ),
  };
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(
      () => onDismiss(toast.id),
      toast.tone === "error" ? 6500 : 4500
    );
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.tone, onDismiss]);

  const toneStyles =
    toast.tone === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
      : toast.tone === "error"
        ? "border-red-200 bg-red-50 text-red-900"
        : "border-[#BFDBFE] bg-[#EEF5FF] text-[#0A2453]";

  const Icon =
    toast.tone === "success"
      ? CheckCircle2
      : toast.tone === "error"
        ? AlertCircle
        : Info;

  return (
    <div
      role={toast.tone === "error" ? "alert" : "status"}
      className={`pointer-events-auto flex w-full max-w-[380px] items-start gap-2.5 rounded-2xl border px-4 py-3 shadow-[0_14px_34px_-12px_rgba(10,36,83,0.28)] backdrop-blur-sm ${toneStyles}`}
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1 text-xs">
        <p className="font-bold leading-snug">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-[11px] opacity-90">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="rounded-md p-0.5 opacity-60 transition hover:opacity-100 cursor-pointer"
      >
        <X size={14} />
      </button>
    </div>
  );
}

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[70] flex w-[calc(100vw-2.5rem)] max-w-[380px] flex-col gap-2.5">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
