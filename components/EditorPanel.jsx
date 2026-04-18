"use client";

import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { useTheme } from "@/context/ThemeContext";

export default function EditorPanel({ codeContent, setCodeContent }) {
  const { mode } = useTheme();
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const debounceRef = useRef(null);

  // Local editor state for smooth typing
  const [localValue, setLocalValue] = useState(codeContent || "");

  // Sync when file changes from outside
  useEffect(() => {
    setLocalValue(codeContent || "");
  }, [codeContent]);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Define themes only once
    if (!monaco.editor._codevaultThemesDefined) {
      monaco.editor.defineTheme("codevault-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [],
        colors: {
          "editor.background": "#071225",
          "editor.foreground": "#F8FAFC",
          "editorLineNumber.foreground": "#64748B",
          "editorLineNumber.activeForeground": "#F8FAFC",
          "editorCursor.foreground": "#F97316",
          "editor.selectionBackground": "#1E293B",
          "editor.inactiveSelectionBackground": "#172033",
          "editor.lineHighlightBackground": "#0B1A33",
        },
      });

      monaco.editor.defineTheme("codevault-light", {
        base: "vs",
        inherit: true,
        rules: [],
        colors: {
          "editor.background": "#F8FAFC",
          "editor.foreground": "#0F172A",
          "editorLineNumber.foreground": "#94A3B8",
          "editorLineNumber.activeForeground": "#0F172A",
          "editorCursor.foreground": "#F97316",
          "editor.selectionBackground": "#DBEAFE",
          "editor.inactiveSelectionBackground": "#E2E8F0",
          "editor.lineHighlightBackground": "#F1F5F9",
        },
      });

      monaco.editor._codevaultThemesDefined = true;
    }

    monaco.editor.setTheme(mode === "dark" ? "codevault-dark" : "codevault-light");

    requestAnimationFrame(() => {
      editor.layout();
      editor.focus();
    });
  };

  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      if (editorRef.current) {
        requestAnimationFrame(() => {
          editorRef.current.layout();
        });
      }
    };

    window.addEventListener("resize", handleResize);

    const timer = setTimeout(() => {
      if (editorRef.current) editorRef.current.layout();
    }, 150);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timer);
    };
  }, []);

  // Theme change only updates theme, not editor content
  useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(
        mode === "dark" ? "codevault-dark" : "codevault-light"
      );
    }

    const timer = setTimeout(() => {
      if (editorRef.current) editorRef.current.layout();
    }, 60);

    return () => clearTimeout(timer);
  }, [mode]);

  // Debounced update to parent state (reduces lag)
  const handleEditorChange = (value) => {
    const nextValue = value || "";
    setLocalValue(nextValue);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      setCodeContent(nextValue);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return (
    <div className="flex-1 min-w-0 min-h-0 p-3 md:p-5 lg:p-6">
      <div
        className="h-full w-full rounded-[22px] md:rounded-[28px] overflow-hidden border border-[var(--border)] flex flex-col"
        style={{
          background: "var(--panel)",
          boxShadow: "var(--shadow)",
          backdropFilter: "var(--glass)",
          WebkitBackdropFilter: "var(--glass)",
        }}
      >
        <div className="h-12 md:h-14 shrink-0 border-b border-[var(--border)] bg-[var(--panel)] flex items-center px-4 md:px-5 gap-2">
          <div className="h-3 w-3 rounded-full bg-red-400" />
          <div className="h-3 w-3 rounded-full bg-yellow-400" />
          <div className="h-3 w-3 rounded-full bg-green-400" />
          <span className="ml-3 md:ml-4 text-[10px] md:text-xs text-[var(--muted)] uppercase tracking-[0.12em] font-semibold truncate">
            Plain Text Workspace
          </span>
        </div>

        <div className="flex-1 min-h-0 h-0 w-full overflow-hidden">
          <Editor
            height="100%"
            width="100%"
            defaultLanguage="plaintext"
            language="plaintext"
            value={localValue}
            onChange={handleEditorChange}
            onMount={handleEditorDidMount}
            theme={mode === "dark" ? "codevault-dark" : "codevault-light"}
            options={{
              automaticLayout: true,
              wordWrap: "on",
              scrollBeyondLastLine: false,
              smoothScrolling: true,
              fontFamily: "Consolas, Monaco, monospace",
              fontSize: 14,
              lineNumbers: "on",
              minimap: { enabled: false },
              padding: { top: 18, bottom: 18 },
              roundedSelection: true,
              renderLineHighlight: "line",
              cursorBlinking: "smooth",
              cursorSmoothCaretAnimation: "off",
              overviewRulerBorder: false,
              hideCursorInOverviewRuler: true,
              folding: false,
              glyphMargin: false,
              renderWhitespace: "none",
              scrollbar: {
                verticalScrollbarSize: 8,
                horizontalScrollbarSize: 8,
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}