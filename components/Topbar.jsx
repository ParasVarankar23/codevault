"use client";

import {
  FiCopy,
  FiSave,
  FiMoon,
  FiSun,
  FiMenu,
  FiTrash2,
  FiRefreshCw,
} from "react-icons/fi";
import { useTheme } from "@/context/ThemeContext";
import toast from "react-hot-toast";

export default function Topbar({
  codeName,
  setCodeName,
  onSave,
  onUpdateName,
  onDelete,
  codeContent,
  onToggleSidebar,
}) {
  const { mode, toggleMode } = useTheme();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeContent || "");
      toast.success("Code copied successfully");
    } catch {
      toast.error("Failed to copy code");
    }
  };

  return (
    <header className="shrink-0 border-b border-[var(--border)] bg-[var(--sidebar)] px-3 md:px-5 lg:px-6 py-3">
      <div className="hidden md:flex items-center gap-3 lg:gap-5">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden h-11 w-11 rounded-2xl border border-[var(--border)] bg-[var(--panel)] flex items-center justify-center"
        >
          <FiMenu size={18} />
        </button>

        <div className="flex items-center gap-3 min-w-0">
          <div className="h-11 w-11 lg:h-12 lg:w-12 rounded-2xl border border-[rgba(249,115,22,0.25)] bg-[rgba(249,115,22,0.08)] flex items-center justify-center text-[var(--accent)] font-bold text-lg lg:text-xl shadow-[0_8px_30px_rgba(249,115,22,0.12)]">
            CV
          </div>

          <div className="min-w-0">
            <h1 className="text-[20px] lg:text-[28px] font-extrabold tracking-tight leading-none text-[var(--text)]">
              CodeVault Pro
            </h1>
            <p className="text-xs lg:text-sm text-[var(--muted)] mt-1">
              Internal company shared code hub
            </p>
          </div>
        </div>

        <div className="flex-1 min-w-0 max-w-[420px]">
          <input
            type="text"
            value={codeName}
            onChange={(e) => setCodeName(e.target.value)}
            placeholder="Rename current file..."
            className="w-full h-11 lg:h-12 rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 text-sm lg:text-base outline-none focus:border-[rgba(249,115,22,0.35)] transition"
          />
        </div>

        <div className="flex items-center gap-2 lg:gap-3 ml-auto flex-wrap">
          <button
            onClick={toggleMode}
            className="h-11 w-11 lg:h-12 lg:w-12 rounded-2xl border border-[var(--border)] bg-[var(--panel)] flex items-center justify-center hover:border-[rgba(249,115,22,0.25)] transition"
            title="Toggle theme"
          >
            {mode === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>

          <button
            onClick={handleCopy}
            className="h-11 lg:h-12 px-3 lg:px-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-semibold flex items-center gap-2 hover:border-[rgba(249,115,22,0.25)] transition"
          >
            <FiCopy />
            <span className="hidden lg:inline">Copy</span>
          </button>

          <button
            onClick={onUpdateName}
            className="h-11 lg:h-12 px-3 lg:px-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-semibold flex items-center gap-2 hover:border-[rgba(249,115,22,0.25)] transition"
          >
            <FiRefreshCw />
            <span className="hidden lg:inline">Update</span>
          </button>

          <button
            onClick={onDelete}
            className="h-11 lg:h-12 px-3 lg:px-4 rounded-2xl border border-red-400/20 bg-red-500/10 text-red-400 font-semibold flex items-center gap-2 hover:bg-red-500/15 transition"
          >
            <FiTrash2 />
            <span className="hidden lg:inline">Delete</span>
          </button>

          <button
            onClick={onSave}
            className="h-11 lg:h-12 px-4 lg:px-5 rounded-2xl bg-[var(--accent)] text-white font-bold flex items-center gap-2 hover:opacity-95 transition shadow-[0_12px_30px_rgba(249,115,22,0.25)]"
          >
            <FiSave />
            <span>Save</span>
          </button>
        </div>
      </div>

      <div className="md:hidden flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="h-11 w-11 rounded-2xl border border-[var(--border)] bg-[var(--panel)] flex items-center justify-center"
          >
            <FiMenu size={18} />
          </button>

          <div className="h-11 w-11 rounded-2xl border border-[rgba(249,115,22,0.25)] bg-[rgba(249,115,22,0.08)] flex items-center justify-center text-[var(--accent)] font-bold text-lg">
            CV
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-[18px] font-extrabold tracking-tight leading-none text-[var(--text)] truncate">
              CodeVault Pro
            </h1>
            <p className="text-[11px] text-[var(--muted)] mt-1 truncate">
              Internal company shared code hub
            </p>
          </div>

          <button
            onClick={toggleMode}
            className="h-11 w-11 rounded-2xl border border-[var(--border)] bg-[var(--panel)] flex items-center justify-center"
          >
            {mode === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
          </button>
        </div>

        <input
          type="text"
          value={codeName}
          onChange={(e) => setCodeName(e.target.value)}
          placeholder="Rename current file..."
          className="w-full h-11 rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-4 text-sm outline-none focus:border-[rgba(249,115,22,0.35)] transition"
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleCopy}
            className="h-11 rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-semibold flex items-center justify-center gap-2"
          >
            <FiCopy />
            <span>Copy</span>
          </button>

          <button
            onClick={onUpdateName}
            className="h-11 rounded-2xl border border-[var(--border)] bg-[var(--panel)] font-semibold flex items-center justify-center gap-2"
          >
            <FiRefreshCw />
            <span>Update</span>
          </button>

          <button
            onClick={onDelete}
            className="h-11 rounded-2xl border border-red-400/20 bg-red-500/10 text-red-400 font-semibold flex items-center justify-center gap-2"
          >
            <FiTrash2 />
            <span>Delete</span>
          </button>

          <button
            onClick={onSave}
            className="h-11 rounded-2xl bg-[var(--accent)] text-white font-bold flex items-center justify-center gap-2"
          >
            <FiSave />
            <span>Save</span>
          </button>
        </div>
      </div>
    </header>
  );
}