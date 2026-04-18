"use client";

import { FiDownload, FiTrash2, FiPaperclip, FiImage } from "react-icons/fi";

const isImageFile = (fileName = "", fileType = "") => {
  return (
    fileType?.startsWith("image/") ||
    /\.(png|jpg|jpeg|gif|webp|svg)$/i.test(fileName || "")
  );
};

export default function AttachmentPanel({ selectedCode, onDeleteAttachment }) {
  const files = selectedCode?.files || [];

  if (!selectedCode) return null;

  return (
    <div className="px-3 md:px-5 lg:px-6 pb-3 md:pb-5 lg:pb-6">
      <div className="rounded-[22px] md:rounded-[28px] border border-[var(--border)] bg-[var(--panel)] shadow-[var(--shadow)] overflow-hidden">
        <div className="h-12 md:h-14 border-b border-[var(--border)] px-4 md:px-5 flex items-center justify-between">
          <div>
            <h3 className="text-sm md:text-base font-bold text-[var(--text)]">
              Attachments
            </h3>
            <p className="text-[10px] md:text-xs text-[var(--muted)]">
              {files.length} file(s) attached
            </p>
          </div>
        </div>

        <div className="p-3 md:p-4">
          {files.length > 0 ? (
            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {files.map((file, index) => (
                <div
                  key={`${file.fileUrl}-${index}`}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--sidebar)] p-3 flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="h-10 w-10 rounded-2xl border border-[rgba(249,115,22,0.18)] bg-[rgba(249,115,22,0.08)] flex items-center justify-center text-[var(--accent)] shrink-0">
                      {isImageFile(file.fileName, file.fileType) ? (
                        <FiImage />
                      ) : (
                        <FiPaperclip />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm md:text-base truncate text-[var(--text)]">
                        {file.fileName}
                      </p>
                      <p className="text-xs text-[var(--muted)] truncate">
                        {file.fileType || "Unknown type"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:justify-end">
                    <a
                      href={file.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 sm:flex-none h-10 px-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-semibold flex items-center justify-center gap-2 hover:border-[rgba(249,115,22,0.25)] transition text-sm"
                    >
                      <FiDownload />
                      <span>Open</span>
                    </a>

                    <button
                      onClick={() => onDeleteAttachment(file)}
                      className="flex-1 sm:flex-none h-10 px-4 rounded-2xl border border-red-400/20 bg-red-500/10 text-red-400 font-semibold flex items-center justify-center gap-2 hover:bg-red-500/15 transition text-sm"
                    >
                      <FiTrash2 />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--sidebar)] p-5 text-center">
              <p className="text-sm md:text-base text-[var(--muted)]">
                No attachments yet
              </p>
              <p className="text-xs md:text-sm text-[var(--muted)] mt-1">
                Upload files from the sidebar to see them here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}