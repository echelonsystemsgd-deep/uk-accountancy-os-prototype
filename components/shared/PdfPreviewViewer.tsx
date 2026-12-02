"use client";

import React, { useEffect, useState } from "react";
import { Download, ExternalLink, FileText, ShieldCheck } from "lucide-react";

interface PdfPreviewViewerProps {
  dataUrl?: string;
  fileName: string;
  mimeType?: string;
  subtitle?: string;
  emptyMessage?: string;
}

function dataUrlToBlobUrl(dataUrl: string, fallbackMime = "application/pdf"): string | null {
  try {
    if (!dataUrl.startsWith("data:")) return dataUrl;
    const commaIdx = dataUrl.indexOf(",");
    if (commaIdx === -1) return null;
    const header = dataUrl.slice(5, commaIdx);
    const base64 = dataUrl.slice(commaIdx + 1);
    const mimeMatch = header.match(/^([^;]+)/);
    const mime = mimeMatch?.[1] || fallbackMime;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mime });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export default function PdfPreviewViewer({
  dataUrl,
  fileName,
  mimeType,
  subtitle,
  emptyMessage,
}: PdfPreviewViewerProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  const isImage =
    Boolean(mimeType?.startsWith("image/")) ||
    Boolean(dataUrl?.startsWith("data:image/"));

  useEffect(() => {
    if (!dataUrl || isImage) {
      setBlobUrl(null);
      return;
    }
    const created = dataUrlToBlobUrl(dataUrl, mimeType || "application/pdf");
    setBlobUrl(created);
    return () => {
      if (created && created.startsWith("blob:")) {
        URL.revokeObjectURL(created);
      }
    };
  }, [dataUrl, mimeType, isImage]);

  if (!dataUrl) {
    return (
      <div className="p-8 text-center space-y-2.5">
        <FileText className="w-10 h-10 text-emerald-400 mx-auto" />
        <p className="text-sm text-white font-semibold">{fileName}</p>
        <p className="text-xs text-neutral-400 max-w-sm mx-auto">
          {emptyMessage ||
            "Uploaded document metadata is archived on this ledger record."}
        </p>
      </div>
    );
  }

  if (isImage) {
    return (
      <img
        src={dataUrl}
        alt={fileName}
        className="max-w-full max-h-[65vh] object-contain mx-auto rounded-lg"
      />
    );
  }

  const effectiveUrl = blobUrl || dataUrl;

  return (
    <div className="w-full h-full flex flex-col">
      {/* Mobile / iOS Safari Native PDF Launcher (avoids iOS WebKit white '?' iframe bug) */}
      <div className="sm:hidden flex flex-col items-center justify-center text-center p-6 space-y-4 min-h-[280px]">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
          <FileText className="w-7 h-7 text-emerald-400" />
        </div>
        <div className="space-y-1 max-w-xs">
          <div className="text-sm font-bold text-white break-all">{fileName}</div>
          {subtitle && (
            <div className="text-[11px] font-mono text-neutral-400">{subtitle}</div>
          )}
          <div className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 mt-1">
            <ShieldCheck className="w-3 h-3" />
            <span>PDF Verified &amp; Ready for Mobile Viewer</span>
          </div>
        </div>
        <div className="w-full max-w-xs flex flex-col gap-2.5 pt-2">
          <a
            href={effectiveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm min-h-[44px]"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open Full PDF in Safari Viewer</span>
          </a>
          <a
            href={effectiveUrl}
            download={fileName}
            className="w-full px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 text-xs font-semibold inline-flex items-center justify-center gap-2 min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            <span>Save / Download PDF</span>
          </a>
        </div>
      </div>

      {/* Desktop Inline Blob PDF Viewer */}
      <div className="hidden sm:flex flex-col w-full">
        <div className="flex items-center justify-between px-3 py-2 bg-white/[0.03] border-b border-white/10">
          <span className="text-[11px] font-mono text-neutral-400 truncate">
            Inline Blob PDF Preview
          </span>
          <a
            href={effectiveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Open Full Tab</span>
          </a>
        </div>
        <object
          data={effectiveUrl}
          type="application/pdf"
          className="w-full h-[65vh] rounded-b-xl bg-white"
        >
          <div className="p-8 text-center space-y-3 bg-[#0c0c0c] text-white">
            <FileText className="w-10 h-10 text-emerald-400 mx-auto" />
            <p className="text-sm font-semibold">
              Browser inline PDF preview is disabled on this device.
            </p>
            <a
              href={effectiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-emerald-500 text-black text-xs font-bold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Full PDF</span>
            </a>
          </div>
        </object>
      </div>
    </div>
  );
}
