"use client";

import React, { useEffect } from "react";
import { Download, X } from "lucide-react";
import PdfPreviewViewer from "@/components/shared/PdfPreviewViewer";

export interface PreviewPdfPayload {
  blobUrl: string;
  fileName: string;
  subtitle?: string;
}

interface GeneratedPdfPreviewModalProps {
  pdf: PreviewPdfPayload | null;
  onClose: () => void;
}

export default function GeneratedPdfPreviewModal({
  pdf,
  onClose,
}: GeneratedPdfPreviewModalProps) {
  useEffect(() => {
    if (!pdf) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [pdf]);

  useEffect(() => {
    const url = pdf?.blobUrl;
    return () => {
      if (url && url.startsWith("blob:")) {
        URL.revokeObjectURL(url);
      }
    };
  }, [pdf?.blobUrl]);

  if (!pdf) return null;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-[#0c0c0c] border border-white/15 p-4 sm:p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-white truncate">
              {pdf.fileName}
            </h3>
            <p className="text-[11px] font-mono text-neutral-400 truncate">
              {pdf.subtitle || "Live in-browser preview — zero storage used until you click Download"}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <a
              href={pdf.blobUrl}
              download={pdf.fileName}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center gap-1.5 min-h-[38px]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5 min-h-[38px] min-w-[38px] flex items-center justify-center"
              aria-label="Close PDF preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex-1 overflow-auto rounded-xl bg-black border border-white/10 min-h-[320px] flex items-center justify-center">
          <PdfPreviewViewer
            dataUrl={pdf.blobUrl}
            fileName={pdf.fileName}
            mimeType="application/pdf"
            subtitle={pdf.subtitle}
          />
        </div>
      </div>
    </div>
  );
}
