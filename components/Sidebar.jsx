"use client";

import { useMemo, useState } from "react";
import {
  FiSearch,
  FiPlus,
  FiFileText,
  FiUpload,
  FiX,
  FiPaperclip,
  FiImage,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";
import toast from "react-hot-toast";

const isImageFile = (fileName = "", fileType = "") => {
  return (
    fileType.startsWith("image/") ||
    /\.(png|jpg|jpeg|gif|webp|svg)$/i.test(fileName)
  );
};

export default function Sidebar({
  codes = [],
  onSelect,
  onCreateFile,
  onRenameFile,
  onDeleteFile,
  selectedCode,
  uploadFilesToCurrentCode,
  isOpen,
  onClose,
}) {
  const [search, setSearch] = useState("");
  const [newFileName, setNewFileName] = useState("");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [creating, setCreating] = useState(false);

  const filteredCodes = useMemo(() => {
    return codes.filter((item) =>
      (item.name || "").toLowerCase().includes(search.toLowerCase())
    );
  }, [codes, search]);

  const handleCreate = async () => {
    const trimmed = newFileName.trim();

    console.log("Sidebar Create clicked:", trimmed);
    console.log("onCreateFile type:", typeof onCreateFile);

    if (!trimmed) {
      toast.error("Please enter file name");
      return;
    }

    if (typeof onCreateFile !== "function") {
      console.error("onCreateFile is not a function:", onCreateFile);
      toast.error("Create function not connected");
      return;
    }

    try {
      setCreating(true);
      await onCreateFile(trimmed);
      setSearch("");
      setNewFileName("");
      onClose?.();
    } catch (error) {
      console.error("Sidebar create failed:", error);
      toast.error("Failed to create file");
    } finally {
      setCreating(false);
    }
  };

  const handleSearchEnter = async (e) => {
    if (e.key !== "Enter") return;

    const trimmed = search.trim();
    if (!trimmed) return;

    const exists = codes.find(
      (item) => (item.name || "").toLowerCase() === trimmed.toLowerCase()
    );

    if (exists) {
      onSelect?.(exists);
      toast.success("Opened existing file");
      onClose?.();
      return;
    }

    if (typeof onCreateFile !== "function") {
      toast.error("Create function not connected");
      return;
    }

    try {
      setCreating(true);
      await onCreateFile(trimmed);
      setSearch("");
      onClose?.();
    } catch (error) {
      console.error("Search create failed:", error);
      toast.error("Failed to create file");
    } finally {
      setCreating(false);
    }
  };

  const handleUploadNow = async () => {
    if (!selectedCode?.id) {
      toast.error("Please select or create a file first");
      return;
    }

    if (pendingFiles.length === 0) {
      toast.error("Please choose files");
      return;
    }

    if (typeof uploadFilesToCurrentCode !== "function") {
      toast.error("Upload function not connected");
      return;
    }

    try {
      await uploadFilesToCurrentCode(pendingFiles);
      setPendingFiles([]);
      setShowUploadModal(false);
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error("Upload failed");
    }
  };

  const handleRename = async (item) => {
    if (typeof onRenameFile !== "function") {
      toast.error("Rename function not connected");
      return;
    }

    const newName = window.prompt("Enter new file name", item.name || "");
    if (!newName || !newName.trim()) return;

    await onRenameFile(item.id, newName.trim());
  };

  const handleDelete = async (item) => {
    if (typeof onDeleteFile !== "function") {
      toast.error("Delete function not connected");
      return;
    }

    const confirmed = window.confirm(`Delete "${item.name}" ?`);
    if (!confirmed) return;

    await onDeleteFile(item.id);
  };

  const sidebarContent = (
    <aside className="w-[85vw] max-w-[320px] sm:w-[320px] lg:w-[300px] shrink-0 border-r border-[var(--border)] bg-[var(--sidebar)] flex flex-col h-screen">
      <div className="p-4 md:p-5 border-b border-[var(--border)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 md:h-12 md:w-12 rounded-2xl border border-[rgba(249,115,22,0.25)] bg-[rgba(249,115,22,0.08)] flex items-center justify-center text-[var(--accent)] shadow-[0_8px_30px_rgba(249,115,22,0.12)]">
              {"</>"}
            </div>

            <div className="min-w-0">
              <h2 className="text-[18px] md:text-[20px] font-extrabold leading-none text-[var(--text)]">
                CodeVault
              </h2>
              <p className="text-xs md:text-sm text-[var(--muted)] mt-1">
                Shared company snippets
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden h-10 w-10 rounded-2xl border border-[var(--border)] bg-[var(--panel)] flex items-center justify-center"
          >
            <FiX />
          </button>
        </div>

        <div className="mt-5 relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearchEnter}
            placeholder="Search or type file name..."
            className="w-full h-11 md:h-12 rounded-2xl border border-[var(--border)] bg-[var(--panel)] pl-11 pr-4 text-sm outline-none focus:border-[rgba(249,115,22,0.35)] transition"
          />
        </div>

        <div className="mt-3">
          <input
            type="text"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            placeholder="Enter file name..."
            className="w-full h-11 md:h-12 rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 text-sm outline-none focus:border-[rgba(249,115,22,0.35)] transition"
          />
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3">
          <button
            type="button"
            onClick={handleCreate}
            disabled={creating}
            className="h-11 md:h-12 rounded-2xl bg-[var(--accent)] text-white font-bold flex items-center justify-center gap-2 hover:opacity-95 transition shadow-[0_12px_30px_rgba(249,115,22,0.25)] disabled:opacity-60"
          >
            <FiPlus />
            <span>{creating ? "Creating..." : "Create / Add File"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="h-11 md:h-12 rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-semibold flex items-center justify-center gap-2 hover:border-[rgba(249,115,22,0.25)] transition"
          >
            <FiUpload />
            <span>Upload Files</span>
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
        {filteredCodes.length > 0 ? (
          filteredCodes.map((item) => {
            const active = selectedCode?.id === item.id;

            return (
              <div
                key={item.id}
                className={`rounded-3xl border p-3 transition ${
                  active
                    ? "border-[rgba(249,115,22,0.45)] bg-[rgba(249,115,22,0.08)] shadow-[0_8px_30px_rgba(249,115,22,0.08)]"
                    : "border-[var(--border)] bg-[var(--panel)] hover:border-[rgba(249,115,22,0.22)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect?.(item);
                    onClose?.();
                  }}
                  className="w-full text-left"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-2xl border border-[rgba(249,115,22,0.22)] bg-[rgba(249,115,22,0.06)] flex items-center justify-center text-[var(--accent)] shrink-0">
                      <FiFileText />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm md:text-base truncate text-[var(--text)]">
                        {item.name}
                      </p>
                      <p className="text-xs md:text-sm text-[var(--muted)] mt-1 truncate">
                        {item.files?.length
                          ? `${item.files.length} attachment(s)`
                          : "Shared plain text file"}
                      </p>
                    </div>
                  </div>
                </button>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRename(item)}
                    className="flex-1 h-10 rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-semibold flex items-center justify-center gap-2 hover:border-[rgba(249,115,22,0.25)] transition text-sm"
                  >
                    <FiEdit2 />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="flex-1 h-10 rounded-2xl border border-red-400/20 bg-red-500/10 text-red-400 font-semibold flex items-center justify-center gap-2 hover:bg-red-500/15 transition text-sm"
                  >
                    <FiTrash2 />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="h-full flex items-center justify-center text-center px-4">
            <div>
              <p className="text-[var(--muted)] text-base md:text-lg">No files found</p>
              <p className="text-xs md:text-sm text-[var(--muted)] mt-1">
                Type a name above and create one.
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block">{sidebarContent}</div>

      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {showUploadModal && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-[560px] rounded-[28px] border border-[var(--border)] bg-[var(--sidebar)] shadow-2xl overflow-hidden">
            <div className="h-16 px-5 border-b border-[var(--border)] flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-[var(--text)]">
                  Upload Attachments
                </h3>
                <p className="text-sm text-[var(--muted)]">
                  Add files to the selected code file
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowUploadModal(false);
                  setPendingFiles([]);
                }}
                className="h-10 w-10 rounded-2xl border border-[var(--border)] bg-[var(--panel)] flex items-center justify-center"
              >
                <FiX />
              </button>
            </div>

            <div className="p-5">
              <label className="min-h-[160px] rounded-3xl border-2 border-dashed border-[rgba(249,115,22,0.35)] bg-[rgba(249,115,22,0.05)] flex flex-col items-center justify-center cursor-pointer hover:bg-[rgba(249,115,22,0.08)] transition p-6 text-center">
                <FiUpload className="text-[var(--accent)] text-2xl" />
                <span className="text-lg font-semibold mt-3 text-[var(--text)]">
                  Choose any file
                </span>
                <span className="text-sm text-[var(--muted)] mt-2">
                  .txt, .jsx, .js, .xlsx, .pdf, .png, .zip and more
                </span>

                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => setPendingFiles(Array.from(e.target.files || []))}
                />
              </label>

              {pendingFiles.length > 0 && (
                <div className="mt-5 space-y-3 max-h-[240px] overflow-y-auto pr-1">
                  {pendingFiles.map((file, index) => (
                    <div
                      key={index}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-3 flex items-center gap-3"
                    >
                      {isImageFile(file.name, file.type) ? (
                        <FiImage className="text-[var(--accent)] shrink-0" />
                      ) : (
                        <FiPaperclip className="text-[var(--accent)] shrink-0" />
                      )}
                      <span className="truncate text-sm text-[var(--text)]">
                        {file.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadModal(false);
                    setPendingFiles([]);
                  }}
                  className="h-12 px-5 rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleUploadNow}
                  className="h-12 px-6 rounded-2xl bg-[var(--accent)] text-white font-bold"
                >
                  Upload Files
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}