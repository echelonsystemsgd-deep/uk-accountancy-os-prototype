"use client";

import React from "react";
import { useAccounting } from "@/lib/store";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export default function ToastContainer() {
  const { toasts, dismissToast } = useAccounting();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-6 right-4 z-[120] flex flex-col space-y-2 max-w-sm w-[calc(100vw-2rem)] sm:w-full pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const accentBorder =
          toast.type === "success"
            ? "border-l-emerald-400 border-emerald-500/25"
            : toast.type === "error"
            ? "border-l-rose-400 border-rose-500/25"
            : "border-l-cyan-400 border-cyan-500/25";

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start space-x-3 p-3.5 bg-[#0c110f]/95 border border-l-4 ${accentBorder} rounded-xl shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-2 duration-200`}
          >
            <div className="mt-0.5 flex-shrink-0">
              {toast.type === "success" && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              )}
              {toast.type === "error" && (
                <AlertCircle className="w-4 h-4 text-rose-400" />
              )}
              {toast.type === "info" && (
                <Info className="w-4 h-4 text-cyan-400" />
              )}
            </div>
            <div className="flex-1 text-xs text-neutral-100 leading-relaxed font-sans">
              {toast.message}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="flex-shrink-0 text-neutral-400 hover:text-white p-0.5 rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
