"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useAccounting } from "@/lib/store";
import {
  FolderLock,
  FileText,
  Eye,
  Download,
  Search,
  X,
  Lock,
  ExternalLink,
  ChevronDown,
  UploadCloud,
  Trash2,
  Copy,
  ChevronsUpDown,
  AlertTriangle,
  ArrowUpRight,
  Loader2,
} from "lucide-react";

export interface VaultFile {
  name: string;
  relPath: string;
  sizeKB: number;
  ext: string;
}

export interface VaultFolder {
  key: string;
  label: string;
  count: number;
  files: VaultFile[];
}

interface VaultAccordionProps {
  embedded?: boolean;
}

function splitFolderLabel(label: string): { code: string; title: string } {
  const parts = label.split("•");
  if (parts.length >= 2) {
    return { code: parts[0].trim(), title: parts.slice(1).join("•").trim() };
  }
  return { code: "00", title: label };
}

function formatSize(sizeKB: number): string {
  if (sizeKB >= 1024) return `${(sizeKB / 1024).toFixed(2)} MB`;
  return `${sizeKB.toFixed(sizeKB < 10 ? 1 : 0)} KB`;
}

export default function VaultAccordion({ embedded = false }: VaultAccordionProps) {
  const { activeEntity, showToast } = useAccounting();
  const [folders, setFolders] = useState<VaultFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({});
  const [previewFile, setPreviewFile] = useState<{ file: VaultFile; folderLabel: string } | null>(null);
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<VaultFile | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Upload Modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadFolder, setUploadFolder] = useState<string>("");
  const [uploadFileObj, setUploadFileObj] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadVault = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/vault", { credentials: "same-origin" });
      const data = res.ok ? await res.json() : { ok: false, folders: [] };
      if (Array.isArray(data?.folders)) {
        setFolders(data.folders);
        setUploadFolder((prev) => prev || data.folders[0]?.key || "");
      }
    } catch {
      showToast("Could not load private document vault.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadVault();
  }, [activeEntity.id, loadVault]);

  const totalFiles = folders.reduce((s, f) => s + f.count, 0);
  const query = search.trim().toLowerCase();

  const visibleFolders = folders
    .map((f) => ({
      ...f,
      files: f.files.filter((file) => !query || file.name.toLowerCase().includes(query)),
    }))
    .filter((f) => !query || f.files.length > 0);

  const allExpanded =
    visibleFolders.length > 0 && visibleFolders.every((f) => openFolders[f.key]);

  const toggleFolder = (key: string) => {
    setOpenFolders((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleExpandAll = () => {
    if (allExpanded) {
      setOpenFolders({});
      showToast("Collapsed all vault folders.", "info");
    } else {
      const next: Record<string, boolean> = {};
      visibleFolders.forEach((f) => {
        next[f.key] = true;
      });
      setOpenFolders(next);
      showToast(`Expanded all ${visibleFolders.length} vault folders.`, "info");
    }
  };

  const openUploadForFolder = (folderKey?: string) => {
    setUploadFolder(folderKey || folders[0]?.key || "");
    setUploadFileObj(null);
    setUploadModalOpen(true);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileObj || !uploadFolder) {
      showToast("Please select a destination folder and file.", "error");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("folder", uploadFolder);
      fd.append("file", uploadFileObj);
      const res = await fetch("/api/vault", {
        method: "POST",
        credentials: "same-origin",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "Upload failed");
      }
      setUploadModalOpen(false);
      setUploadFileObj(null);
      setOpenFolders((prev) => ({ ...prev, [uploadFolder]: true }));
      showToast(`Uploaded "${data.file.name}" to private vault.`, "success");
      await loadVault();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to upload document.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteFile) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/vault?file=${encodeURIComponent(confirmDeleteFile.relPath)}`,
        { method: "DELETE", credentials: "same-origin" }
      );
      if (!res.ok) throw new Error("Failed to delete document");
      const deletedName = confirmDeleteFile.name;
      setConfirmDeleteFile(null);
      setPreviewFile(null);
      showToast(`Deleted "${deletedName}" from private vault.`, "info");
      await loadVault();
    } catch {
      showToast("Could not delete document from vault.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              activeEntity.entityType === "spv_property"
                ? "Search TR1, SDLT, mortgage, bank statement, Niraj Jewellers..."
                : "Search SA103F, Starling statements, receipts, WFH evidence..."
            }
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0c0c0c] border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={toggleExpandAll}
            className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-200 inline-flex items-center gap-1.5 transition-colors"
          >
            <ChevronsUpDown className="w-3.5 h-3.5 text-emerald-400" />
            <span>{allExpanded ? "Collapse All" : "Expand All"}</span>
          </button>
          <button
            type="button"
            onClick={() => openUploadForFolder()}
            className="px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Document</span>
          </button>
          {embedded && (
            <Link
              href="/vault"
              className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-emerald-300 inline-flex items-center gap-1 transition-colors"
            >
              <span>Full Vault</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Collapsible Numbered Folder Dropdowns */}
      {loading ? (
        <div className="p-8 text-center text-xs font-mono text-neutral-400 rounded-2xl bg-[#0c0c0c] border border-white/10 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
          <span>Loading private vault index...</span>
        </div>
      ) : visibleFolders.length === 0 ? (
        <div className="p-8 text-center text-xs font-mono text-neutral-400 rounded-2xl bg-[#0c0c0c] border border-white/10">
          No matching documents found in private vault.
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleFolders.map((folder) => {
            const { code, title } = splitFolderLabel(folder.label);
            const isRestricted = code === "99";
            const isOpen = query.length > 0 ? true : !!openFolders[folder.key];
            const folderSizeKB = folder.files.reduce((sum, f) => sum + f.sizeKB, 0);

            return (
              <div
                key={folder.key}
                className={`rounded-2xl bg-[#0c0c0c] border transition-colors overflow-hidden ${
                  isOpen
                    ? isRestricted
                      ? "border-amber-500/35"
                      : "border-emerald-500/30"
                    : "border-white/10 hover:border-white/20"
                }`}
              >
                {/* Dropdown Header */}
                <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3 bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                  <button
                    type="button"
                    onClick={() => toggleFolder(folder.key)}
                    aria-expanded={isOpen}
                    className="flex-1 flex items-center gap-3 text-left min-w-0"
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-mono text-xs font-bold flex items-center justify-center flex-shrink-0 border ${
                        isRestricted
                          ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                          : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      }`}
                    >
                      {code}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-semibold text-white truncate flex items-center gap-1.5">
                        <span className="truncate">{title}</span>
                        {isRestricted && <Lock className="w-3 h-3 text-amber-400 flex-shrink-0" />}
                      </div>
                      <div className="text-[10px] font-mono text-neutral-400 mt-0.5">
                        {folder.files.length} {folder.files.length === 1 ? "document" : "documents"}
                        {folderSizeKB > 0 ? ` • ${formatSize(folderSizeKB)}` : " • Ready for uploads"}
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-neutral-400 flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-emerald-400" : ""
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openUploadForFolder(folder.key);
                    }}
                    title={`Upload into ${code} • ${title}`}
                    className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-emerald-500/20 text-neutral-300 hover:text-emerald-300 border border-white/10 hover:border-emerald-500/30 text-[11px] font-medium inline-flex items-center gap-1 flex-shrink-0 transition-colors"
                  >
                    <UploadCloud className="w-3 h-3" />
                    <span className="hidden sm:inline">Add</span>
                  </button>
                </div>

                {/* Dropdown Body */}
                {isOpen && (
                  <div className="border-t border-white/10 divide-y divide-white/5 bg-black/40">
                    {folder.files.length === 0 ? (
                      <div className="px-4 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-neutral-400">
                        <span className="font-mono text-[11px]">
                          No documents filed in folder {code} yet.
                        </span>
                        <button
                          type="button"
                          onClick={() => openUploadForFolder(folder.key)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium inline-flex items-center gap-1.5 self-start sm:self-auto"
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Upload First Document</span>
                        </button>
                      </div>
                    ) : (
                      folder.files.map((file) => {
                        const fileUrl = `/api/vault?file=${encodeURIComponent(file.relPath)}`;
                        return (
                          <div
                            key={file.relPath}
                            onClick={() => setPreviewFile({ file, folderLabel: folder.label })}
                            className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-white/[0.04] cursor-pointer text-xs transition-colors group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0 group-hover:scale-105 transition-transform" />
                              <div className="min-w-0">
                                <div className="font-medium text-neutral-100 group-hover:text-white truncate">
                                  {file.name}
                                </div>
                                <div className="text-[10px] font-mono text-neutral-500">
                                  {formatSize(file.sizeKB)} &bull; {file.ext.replace(".", "").toUpperCase() || "FILE"}
                                </div>
                              </div>
                            </div>

                            <div
                              className="flex items-center gap-1.5 flex-shrink-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => setPreviewFile({ file, folderLabel: folder.label })}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium inline-flex items-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Preview</span>
                              </button>
                              <a
                                href={fileUrl}
                                download={file.name}
                                onClick={() => showToast(`Downloading "${file.name}"...`, "info")}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/10 inline-flex items-center justify-center"
                                title={`Download ${file.name}`}
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteFile(file)}
                                className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 inline-flex items-center justify-center"
                                title={`Delete ${file.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Document Preview & Details Modal */}
      {previewFile && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-[#0c0c0c] border border-white/15 p-4 sm:p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded mb-1">
                  <FolderLock className="w-3 h-3" />
                  <span className="truncate">{previewFile.folderLabel}</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  {previewFile.file.name}
                </h3>
                <p className="text-[11px] font-mono text-neutral-400">
                  Private Authenticated Stream &bull; {formatSize(previewFile.file.sizeKB)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0 flex-wrap justify-end">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(previewFile.file.relPath);
                    showToast(`Copied vault path: ${previewFile.file.relPath}`, "info");
                  }}
                  className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 border border-white/10 text-xs font-medium inline-flex items-center gap-1"
                  title="Copy vault reference path"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Copy Ref</span>
                </button>
                <a
                  href={`/api/vault?file=${encodeURIComponent(previewFile.file.relPath)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => showToast(`Opened "${previewFile.file.name}" in new tab.`, "info")}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Open Tab</span>
                </a>
                <a
                  href={`/api/vault?file=${encodeURIComponent(previewFile.file.relPath)}`}
                  download={previewFile.file.name}
                  onClick={() => showToast(`Downloading "${previewFile.file.name}"...`, "success")}
                  className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteFile(previewFile.file)}
                  className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25"
                  title="Delete document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex-1 overflow-auto rounded-xl bg-black border border-white/10 min-h-[360px] flex items-center justify-center">
              {[".png", ".jpg", ".jpeg", ".webp"].includes(previewFile.file.ext) ? (
                <img
                  src={`/api/vault?file=${encodeURIComponent(previewFile.file.relPath)}`}
                  alt={previewFile.file.name}
                  className="max-w-full max-h-[70vh] object-contain"
                />
              ) : previewFile.file.ext === ".pdf" ? (
                <object
                  data={`/api/vault?file=${encodeURIComponent(previewFile.file.relPath)}`}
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
                  <p>Use Download above to open {previewFile.file.name}.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {uploadModalOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => !uploading && setUploadModalOpen(false)}
        >
          <form
            onSubmit={handleUploadSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#0c0c0c] border border-white/15 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Upload to Private Vault</h3>
              </div>
              <button
                type="button"
                disabled={uploading}
                onClick={() => setUploadModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1.5">
                  Destination Folder
                </label>
                <select
                  value={uploadFolder}
                  onChange={(e) => setUploadFolder(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                >
                  {folders.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.label} ({f.count})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-neutral-400 mb-1.5">
                  Select File (PDF, PNG, JPG, CSV)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.csv"
                  onChange={(e) => setUploadFileObj(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full p-5 rounded-xl border border-dashed border-white/20 hover:border-emerald-500/50 bg-white/[0.02] hover:bg-emerald-500/5 text-center transition-colors"
                >
                  <UploadCloud className="w-6 h-6 text-emerald-400 mx-auto mb-1.5" />
                  <div className="text-xs font-medium text-white">
                    {uploadFileObj ? uploadFileObj.name : "Click to choose a file"}
                  </div>
                  <div className="text-[10px] font-mono text-neutral-400 mt-1">
                    {uploadFileObj
                      ? `${formatSize(uploadFileObj.size / 1024)} • Encrypted Supabase Storage`
                      : "Stored privately in Supabase client-vault (zero public access)"}
                  </div>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                disabled={uploading}
                onClick={() => setUploadModalOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-neutral-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading || !uploadFileObj}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black text-xs font-bold inline-flex items-center gap-1.5"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Upload Securely</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteFile && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => !deleting && setConfirmDeleteFile(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[#0c0c0c] border border-rose-500/30 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-2.5 text-rose-400">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <h3 className="text-sm font-bold text-white">Delete Document?</h3>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Are you sure you want to permanently remove{" "}
              <span className="font-semibold text-white">{confirmDeleteFile.name}</span> from{" "}
              {activeEntity.name}&apos;s private vault?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteFile(null)}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-neutral-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
