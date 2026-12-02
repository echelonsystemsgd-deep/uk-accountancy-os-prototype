"use client";

import React, { useEffect, useState } from "react";
import { useAccounting } from "@/lib/store";
import {
  FolderLock,
  FileText,
  Eye,
  Download,
  Search,
  ShieldCheck,
  X,
  Lock,
  ExternalLink,
} from "lucide-react";

interface VaultFile {
  name: string;
  relPath: string;
  sizeKB: number;
  ext: string;
}

interface VaultFolder {
  key: string;
  label: string;
  count: number;
  files: VaultFile[];
}

export default function VaultClient() {
  const { activeEntity } = useAccounting();
  const [folders, setFolders] = useState<VaultFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFolder, setSelectedFolder] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [previewFile, setPreviewFile] = useState<VaultFile | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch("/api/vault", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : { ok: false, folders: [] }))
      .then((d) => {
        if (Array.isArray(d?.folders)) setFolders(d.folders);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeEntity.id]);

  const totalFiles = folders.reduce((s, f) => s + f.count, 0);
  const visibleFolders = folders
    .filter((f) => selectedFolder === "all" || f.key === selectedFolder)
    .map((f) => ({
      ...f,
      files: f.files.filter(
        (file) => !search.trim() || file.name.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((f) => f.files.length > 0 || (selectedFolder !== "all" && f.key === selectedFolder));

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-[#0c0c0c] border border-white/10 hud-panel">
        <span className="hud-bracket hud-bracket-tl" />
        <span className="hud-bracket hud-bracket-tr" />
        <span className="hud-bracket hud-bracket-bl" />
        <span className="hud-bracket hud-bracket-br" />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 inline-flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Private Authenticated Vault</span>
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Co. Reg: {activeEntity.companyNumber} &bull; UTR: {activeEntity.utrNumber || "68639 28640"}
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-cinzel font-bold tracking-tight text-white mt-1.5">
            Accountant Document Vault
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            28 Longwood Avenue (SL3 8GB) &bull; Organised statutory pack for Pritpal Chaggar — zero public web access.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-mono">
            {totalFiles} Organised Documents
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search TR1, SDLT, mortgage, bank statement, Niraj Jewellers..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0c0c0c] border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
        <select
          value={selectedFolder}
          onChange={(e) => setSelectedFolder(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-[#0c0c0c] border border-white/10 text-xs text-white focus:outline-none"
        >
          <option value="all">All Statutory Folders ({totalFiles})</option>
          {folders.map((f) => (
            <option key={f.key} value={f.key}>
              {f.label} ({f.count})
            </option>
          ))}
        </select>
      </div>

      {/* Folder Cards */}
      {loading ? (
        <div className="p-10 text-center text-xs font-mono text-neutral-400 rounded-2xl bg-[#0c0c0c] border border-white/10">
          Loading private vault index...
        </div>
      ) : visibleFolders.length === 0 ? (
        <div className="p-10 text-center text-xs font-mono text-neutral-400 rounded-2xl bg-[#0c0c0c] border border-white/10">
          No matching documents found in private vault.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleFolders.map((folder) => (
            <div
              key={folder.key}
              className="rounded-2xl bg-[#0c0c0c] border border-white/10 overflow-hidden"
            >
              <div className="px-4 py-3 bg-white/[0.03] border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FolderLock className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white">{folder.label}</span>
                </div>
                <span className="text-[11px] font-mono text-neutral-400">
                  {folder.files.length} {folder.files.length === 1 ? "file" : "files"}
                </span>
              </div>
              <div className="divide-y divide-white/5">
                {folder.files.map((file) => {
                  const fileUrl = `/api/vault?file=${encodeURIComponent(file.relPath)}`;
                  return (
                    <div
                      key={file.relPath}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-white/[0.02] text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="font-medium text-white truncate">{file.name}</div>
                          <div className="text-[10px] font-mono text-neutral-500">
                            {file.sizeKB >= 1024
                              ? `${(file.sizeKB / 1024).toFixed(2)} MB`
                              : `${file.sizeKB} KB`}{" "}
                            &bull; {file.ext.replace(".", "").toUpperCase()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => setPreviewFile(file)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <a
                          href={fileUrl}
                          download={file.name}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/10 inline-flex items-center justify-center"
                          title={`Download ${file.name}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Privacy Notice */}
      <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex items-start gap-3 text-xs text-neutral-400">
        <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
        <p>
          All files in this vault are stored outside <code className="text-neutral-200">public/</code> inside{" "}
          <code className="text-neutral-200">private-vault/</code>, blocked from Git and Vercel deployments, and only streamed to authenticated sessions for {activeEntity.name}.
        </p>
      </div>

      {/* Inline Document Preview Modal (Zero Disk Storage Used) */}
      {previewFile && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-[#0c0c0c] border border-white/15 p-4 sm:p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white truncate">{previewFile.name}</h3>
                <p className="text-[11px] font-mono text-neutral-400">
                  Private Vault Preview &bull; {previewFile.sizeKB} KB
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <a
                  href={`/api/vault?file=${encodeURIComponent(previewFile.relPath)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Tab</span>
                </a>
                <a
                  href={`/api/vault?file=${encodeURIComponent(previewFile.relPath)}`}
                  download={previewFile.name}
                  className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  onClick={() => setPreviewFile(null)}
                  className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex-1 overflow-auto rounded-xl bg-black border border-white/10 min-h-[360px] flex items-center justify-center">
              {[".png", ".jpg", ".jpeg", ".webp"].includes(previewFile.ext) ? (
                <img
                  src={`/api/vault?file=${encodeURIComponent(previewFile.relPath)}`}
                  alt={previewFile.name}
                  className="max-w-full max-h-[70vh] object-contain"
                />
              ) : previewFile.ext === ".pdf" ? (
                <object
                  data={`/api/vault?file=${encodeURIComponent(previewFile.relPath)}`}
                  type="application/pdf"
                  className="w-full h-[70vh] rounded-xl bg-white"
                >
                  <div className="p-8 text-center text-xs text-neutral-300 space-y-3">
                    <p>Tap Open Tab above to view this PDF in your browser viewer.</p>
                  </div>
                </object>
              ) : (
                <div className="p-8 text-center text-xs text-neutral-300 space-y-2">
                  <FileText className="w-8 h-8 text-emerald-400 mx-auto" />
                  <p>Use Download above to open {previewFile.name}.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
