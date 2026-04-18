"use client";

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { db, storage } from "@/lib/firebase";

import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import EditorPanel from "@/components/EditorPanel";
import AttachmentPanel from "@/components/AttachmentPanel";
import AppToaster from "@/components/AppToaster";
import toast from "react-hot-toast";

export default function Home() {
  const [codes, setCodes] = useState([]);
  const [selectedCode, setSelectedCode] = useState(null);
  const [codeName, setCodeName] = useState("");
  const [codeContent, setCodeContent] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const codesCollection = useMemo(() => {
    try {
      if (!db) return null;
      return collection(db, "codes");
    } catch (error) {
      console.error("codesCollection init failed:", error);
      return null;
    }
  }, []);

  // -----------------------------
  // FIREBASE CONNECTION TEST
  // -----------------------------
  const testFirebaseConnection = async () => {
    try {
      if (!db) {
        throw new Error("Firestore db is undefined. Check lib/firebase.js");
      }

      const snapshot = await getDocs(collection(db, "codes"));

      setFirebaseReady(true);
      toast.success(`Firebase connected! Files: ${snapshot.size}`);
      return true;
    } catch (error) {
      console.error("Firebase connection failed:", error);
      setFirebaseReady(false);
      toast.error(`Firebase failed: ${error?.message || "Unknown error"}`);
      return false;
    }
  };

  // -----------------------------
  // FETCH FILES
  // -----------------------------
  const fetchCodes = async () => {
    if (!codesCollection) {
      toast.error("Firestore collection not initialized");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const snapshot = await getDocs(codesCollection);

      const data = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      setCodes(data);

      if (data.length > 0) {
        const first = data[0];
        setSelectedCode(first);
        setCodeName(first.name || "");
        setCodeContent(first.content || "");
      } else {
        setSelectedCode(null);
        setCodeName("");
        setCodeContent("");
      }
    } catch (error) {
      console.error("Error fetching codes:", error);
      toast.error(`Failed to fetch files: ${error?.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // ON PAGE LOAD
  // -----------------------------
  useEffect(() => {
    const init = async () => {
      const ok = await testFirebaseConnection();
      if (ok) {
        await fetchCodes();
      } else {
        setLoading(false);
      }
    };

    init();
  }, []);

  // -----------------------------
  // SELECT FILE
  // -----------------------------
  const handleSelectCode = (item) => {
    if (!item) return;

    setSelectedCode(item);
    setCodeName(item.name || "");
    setCodeContent(item.content || "");
  };

  // -----------------------------
  // CREATE FILE
  // -----------------------------
  const handleCreateFile = async (fileName) => {
    const trimmed = (fileName || "").trim();

    if (!trimmed) {
      toast.error("Please enter file name");
      return false;
    }

    if (!firebaseReady || !codesCollection) {
      toast.error("Firebase is not connected");
      return false;
    }

    const existing = codes.find(
      (item) => (item.name || "").toLowerCase() === trimmed.toLowerCase()
    );

    if (existing) {
      setSelectedCode(existing);
      setCodeName(existing.name || "");
      setCodeContent(existing.content || "");
      toast("File already exists. Opened existing file.");
      return true;
    }

    const newCode = {
      name: trimmed,
      content: "",
      files: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(codesCollection, newCode);

      const createdCode = {
        id: docRef.id,
        name: trimmed,
        content: "",
        files: [],
      };

      setCodes((prev) => [createdCode, ...prev]);
      setSelectedCode(createdCode);
      setCodeName(createdCode.name);
      setCodeContent(createdCode.content);

      toast.success("File created successfully");
      return true;
    } catch (error) {
      console.error("Error creating file:", error);
      toast.error(`Failed to create file: ${error?.message || "Unknown error"}`);
      return false;
    }
  };

  // -----------------------------
  // UPLOAD SINGLE FILE TO STORAGE
  // -----------------------------
  const uploadFileToFirebase = async (file) => {
    if (!storage) {
      throw new Error("Firebase Storage is not initialized");
    }

    const storagePath = `code-files/${Date.now()}-${file.name}`;
    const storageRef = ref(storage, storagePath);

    const snapshot = await uploadBytes(storageRef, file);
    const fileUrl = await getDownloadURL(snapshot.ref);

    return {
      fileName: file.name,
      fileUrl,
      fileType: file.type || "",
      storagePath,
      uploadedAt: new Date().toISOString(),
    };
  };

  // -----------------------------
  // UPLOAD MULTIPLE ATTACHMENTS
  // -----------------------------
  const uploadFilesToCurrentCode = async (files) => {
    if (!selectedCode?.id) {
      toast.error("Please create or select a file first");
      return;
    }

    if (!firebaseReady) {
      toast.error("Firebase is not connected");
      return;
    }

    if (!files || files.length === 0) {
      toast.error("Please choose at least one file");
      return;
    }

    if (uploading) {
      toast("Upload already in progress...");
      return;
    }

    try {
      setUploading(true);

      const uploadedList = [];

      for (const file of files) {
        const uploaded = await uploadFileToFirebase(file);
        uploadedList.push(uploaded);
      }

      const mergedFiles = [...(selectedCode.files || []), ...uploadedList];

      const docRef = doc(db, "codes", selectedCode.id);
      await updateDoc(docRef, {
        files: mergedFiles,
        updatedAt: serverTimestamp(),
      });

      setCodes((prev) =>
        prev.map((item) =>
          item.id === selectedCode.id ? { ...item, files: mergedFiles } : item
        )
      );

      setSelectedCode((prev) => ({
        ...prev,
        files: mergedFiles,
      }));

      toast.success("Files uploaded successfully");
    } catch (error) {
      console.error("Error uploading files:", error);
      toast.error(`Failed to upload files: ${error?.message || "Unknown error"}`);
    } finally {
      setUploading(false);
    }
  };

  // -----------------------------
  // SAVE FILE CONTENT + NAME
  // -----------------------------
  const handleSave = async () => {
    if (!selectedCode?.id) {
      toast.error("Please create or select a file first");
      return;
    }

    if (!firebaseReady) {
      toast.error("Firebase is not connected");
      return;
    }

    try {
      const finalName = (codeName || "").trim() || "Untitled File";

      const docRef = doc(db, "codes", selectedCode.id);
      await updateDoc(docRef, {
        name: finalName,
        content: codeContent || "",
        updatedAt: serverTimestamp(),
      });

      setCodes((prev) =>
        prev.map((item) =>
          item.id === selectedCode.id
            ? { ...item, name: finalName, content: codeContent || "" }
            : item
        )
      );

      setSelectedCode((prev) => ({
        ...prev,
        name: finalName,
        content: codeContent || "",
      }));

      setCodeName(finalName);

      toast.success("Code saved successfully");
    } catch (error) {
      console.error("Error saving code:", error);
      toast.error(`Failed to save code: ${error?.message || "Unknown error"}`);
    }
  };

  // -----------------------------
  // UPDATE ONLY FILE NAME
  // -----------------------------
  const handleUpdateName = async () => {
    if (!selectedCode?.id) {
      toast.error("Please select a file first");
      return;
    }

    if (!firebaseReady) {
      toast.error("Firebase is not connected");
      return;
    }

    const finalName = (codeName || "").trim();

    if (!finalName) {
      toast.error("Please enter file name");
      return;
    }

    const duplicate = codes.find(
      (item) =>
        item.id !== selectedCode.id &&
        (item.name || "").toLowerCase() === finalName.toLowerCase()
    );

    if (duplicate) {
      toast.error("A file with this name already exists");
      return;
    }

    try {
      const docRef = doc(db, "codes", selectedCode.id);

      await updateDoc(docRef, {
        name: finalName,
        updatedAt: serverTimestamp(),
      });

      setCodes((prev) =>
        prev.map((item) =>
          item.id === selectedCode.id ? { ...item, name: finalName } : item
        )
      );

      setSelectedCode((prev) => ({
        ...prev,
        name: finalName,
      }));

      setCodeName(finalName);

      toast.success("File name updated successfully");
    } catch (error) {
      console.error("Error updating file name:", error);
      toast.error(`Failed to update file name: ${error?.message || "Unknown error"}`);
    }
  };

  // -----------------------------
  // RENAME FILE FROM SIDEBAR
  // -----------------------------
  const handleRenameFile = async (fileId, newName) => {
    const trimmed = (newName || "").trim();

    if (!trimmed) {
      toast.error("Please enter file name");
      return;
    }

    if (!firebaseReady) {
      toast.error("Firebase is not connected");
      return;
    }

    const duplicate = codes.find(
      (item) =>
        item.id !== fileId &&
        (item.name || "").toLowerCase() === trimmed.toLowerCase()
    );

    if (duplicate) {
      toast.error("A file with this name already exists");
      return;
    }

    try {
      const docRef = doc(db, "codes", fileId);

      await updateDoc(docRef, {
        name: trimmed,
        updatedAt: serverTimestamp(),
      });

      setCodes((prev) =>
        prev.map((item) =>
          item.id === fileId ? { ...item, name: trimmed } : item
        )
      );

      if (selectedCode?.id === fileId) {
        setSelectedCode((prev) => ({
          ...prev,
          name: trimmed,
        }));
        setCodeName(trimmed);
      }

      toast.success("File renamed successfully");
    } catch (error) {
      console.error("Error renaming file:", error);
      toast.error(`Failed to rename file: ${error?.message || "Unknown error"}`);
    }
  };

  // -----------------------------
  // DELETE CURRENT FILE
  // -----------------------------
  const handleDelete = async () => {
    if (!selectedCode?.id) {
      toast.error("Please select a file first");
      return;
    }

    const confirmed = window.confirm("Are you sure you want to delete this file?");
    if (!confirmed) return;

    await handleDeleteFile(selectedCode.id);
  };

  // -----------------------------
  // DELETE FILE BY ID
  // -----------------------------
  const handleDeleteFile = async (fileId) => {
    if (!firebaseReady) {
      toast.error("Firebase is not connected");
      return;
    }

    try {
      await deleteDoc(doc(db, "codes", fileId));

      const remaining = codes.filter((item) => item.id !== fileId);
      setCodes(remaining);

      if (selectedCode?.id === fileId) {
        if (remaining.length > 0) {
          const nextFile = remaining[0];
          setSelectedCode(nextFile);
          setCodeName(nextFile.name || "");
          setCodeContent(nextFile.content || "");
        } else {
          setSelectedCode(null);
          setCodeName("");
          setCodeContent("");
        }
      }

      toast.success("File deleted successfully");
    } catch (error) {
      console.error("Error deleting file:", error);
      toast.error(`Failed to delete file: ${error?.message || "Unknown error"}`);
    }
  };

  // -----------------------------
  // DELETE ATTACHMENT
  // -----------------------------
  const handleDeleteAttachment = async (attachment) => {
    if (!selectedCode?.id) {
      toast.error("No file selected");
      return;
    }

    if (!firebaseReady) {
      toast.error("Firebase is not connected");
      return;
    }

    try {
      if (attachment.storagePath) {
        const fileRef = ref(storage, attachment.storagePath);
        await deleteObject(fileRef);
      }

      const updatedFiles = (selectedCode.files || []).filter(
        (file) => file.fileUrl !== attachment.fileUrl
      );

      await updateDoc(doc(db, "codes", selectedCode.id), {
        files: updatedFiles,
        updatedAt: serverTimestamp(),
      });

      setCodes((prev) =>
        prev.map((item) =>
          item.id === selectedCode.id ? { ...item, files: updatedFiles } : item
        )
      );

      setSelectedCode((prev) => ({
        ...prev,
        files: updatedFiles,
      }));

      toast.success("Attachment deleted");
    } catch (error) {
      console.error("Error deleting attachment:", error);
      toast.error(`Failed to delete attachment: ${error?.message || "Unknown error"}`);
    }
  };

  // -----------------------------
  // LOCAL TEST BUTTON (OPTIONAL)
  // -----------------------------
  const handleLocalTestCreate = () => {
    const fakeFile = {
      id: Date.now().toString(),
      name: "Local Test File",
      content: "// Local UI test only",
      files: [],
    };

    setCodes((prev) => [fakeFile, ...prev]);
    setSelectedCode(fakeFile);
    setCodeName(fakeFile.name);
    setCodeContent(fakeFile.content);

    toast.success("Local test file created (UI works)");
  };

  return (
    <div className="h-screen flex bg-[var(--bg)] text-[var(--text)] transition-all duration-300 overflow-hidden">
      <AppToaster />

      <Sidebar
        codes={codes}
        onSelect={handleSelectCode}
        onCreateFile={handleCreateFile}
        onRenameFile={handleRenameFile}
        onDeleteFile={handleDeleteFile}
        selectedCode={selectedCode}
        uploadFilesToCurrentCode={uploadFilesToCurrentCode}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        uploading={uploading}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar
          codeName={codeName}
          setCodeName={setCodeName}
          onSave={handleSave}
          onUpdateName={handleUpdateName}
          onDelete={handleDelete}
          codeContent={codeContent}
          onToggleSidebar={() => setSidebarOpen(true)}
        />

        <div className="px-3 md:px-5 lg:px-6 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                firebaseReady
                  ? "bg-green-500/10 text-green-400 border-green-400/20"
                  : "bg-red-500/10 text-red-400 border-red-400/20"
              }`}
            >
              {firebaseReady ? "Firebase Connected" : "Firebase Not Connected"}
            </span>

            {loading && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-yellow-500/10 text-yellow-400 border-yellow-400/20">
                Loading...
              </span>
            )}

            {uploading && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-blue-500/10 text-blue-400 border-blue-400/20">
                Uploading...
              </span>
            )}

            <button
              onClick={testFirebaseConnection}
              className="px-3 py-1 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--panel)] hover:border-[rgba(249,115,22,0.25)]"
            >
              Test Firebase
            </button>

            <button
              onClick={fetchCodes}
              className="px-3 py-1 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--panel)] hover:border-[rgba(249,115,22,0.25)]"
            >
              Refresh Files
            </button>

            <button
              onClick={handleLocalTestCreate}
              className="px-3 py-1 rounded-full text-xs font-semibold border border-[var(--border)] bg-[var(--panel)] hover:border-[rgba(249,115,22,0.25)]"
            >
              Local UI Test
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <EditorPanel
            codeContent={codeContent}
            setCodeContent={setCodeContent}
          />

          <AttachmentPanel
            selectedCode={selectedCode}
            onDeleteAttachment={handleDeleteAttachment}
          />
        </div>
      </div>
    </div>
  );
}