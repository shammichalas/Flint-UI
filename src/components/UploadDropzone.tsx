"use client";

import React, { useState, useRef } from "react";
import { FileUp, AlertCircle, CheckCircle2 } from "lucide-react";

interface UploadDropzoneProps {
  onUploadSuccess: () => void;
}

export default function UploadDropzone({ onUploadSuccess }: UploadDropzoneProps) {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await uploadFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const uploadFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      setError("Only PDF documents are supported for cognitive ingestion.");
      setSuccess(null);
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("File exceeds 50MB size limit.");
      setSuccess(null);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append("file", file);

    const token = localStorage.getItem("token");

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    try {
      const res = await fetch(`${apiBaseUrl}/api/documents/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Upload failed");
      }

      setSuccess(`"${file.name}" uploaded. AI Ingestion running in background!`);
      onUploadSuccess();
      
      // Clear success message after a few seconds
      setTimeout(() => setSuccess(null), 5000);
    } catch (err: any) {
      setError(err.message || "Failed to upload file. Is server running?");
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="w-full">
      <form
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onSubmit={(e) => e.preventDefault()}
        className={`relative flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed transition-all cursor-pointer ${
          dragActive 
            ? "border-[#0d9488] bg-[#0d9488]/5 shadow-sm" 
            : "border-slate-200 hover:border-[#0d9488]/50 bg-white/40 hover:bg-white/60"
        }`}
        onClick={onButtonClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf"
          onChange={handleChange}
          disabled={loading}
        />

        <div className="flex flex-col items-center text-center space-y-4">
          <div className="p-4 rounded-full bg-slate-100 border border-slate-200/80 text-slate-500 shadow-sm">
            {loading ? (
              <span className="block w-6 h-6 border-2 border-[#0d9488] border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <FileUp className="w-6 h-6 text-[#0d9488]" />
            )}
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              Drag & Drop PDF or <span className="text-[#0d9488] font-bold hover:underline">browse files</span>
            </p>
            <p className="text-xs text-slate-500 mt-1.5 font-medium">
              Supports raw documents up to 50MB
            </p>
          </div>
        </div>

        {dragActive && (
          <div className="absolute inset-0 rounded-xl bg-[#0d9488]/5 pointer-events-none" />
        )}
      </form>

      {/* Success/Error displays */}
      {error && (
        <div className="mt-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs flex items-center gap-2 font-medium shadow-sm">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-4 p-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs flex items-center gap-2 font-medium shadow-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 animate-pulse" />
          <span>{success}</span>
        </div>
      )}
    </div>
  );
}
