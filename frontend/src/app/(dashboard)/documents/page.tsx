'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';
import { api } from '@/services/api';
import { cn } from '@/lib/utils';
import {
  Upload, FileText, CheckCircle, Loader2, Trash2, Database
} from 'lucide-react';

interface UploadedFile {
  filename: string;
  chunks: number;
  size: number;
}

export default function DocumentsPage() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [docCount, setDocCount] = useState<number | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploading(true);
    setProgress(0);

    try {
      const result = await api.uploadFile(file, setProgress);
      if (result.success && result.data) {
        const data = result.data as UploadedFile;
        setUploadedFiles((prev) => [...prev, data]);
        toast.success(`${file.name} uploaded and indexed (${data.chunks} chunks)`);

        // Refresh doc count
        const stats = await api.getFileStats();
        if (stats.success && stats.data) setDocCount(stats.data.documentCount);
      } else {
        toast.error(result.error || 'Upload failed');
      }
    } catch {
      toast.error('Upload failed. Check file type and size.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'text/markdown': ['.md', '.markdown'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: uploading,
  });

  const handleClearAll = async () => {
    if (!confirm('Clear all indexed documents? This cannot be undone.')) return;
    try {
      await api.clearDocuments();
      setUploadedFiles([]);
      setDocCount(0);
      toast.success('All documents cleared');
    } catch {
      toast.error('Failed to clear documents');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 max-w-3xl mx-auto w-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Document RAG</h1>
        <p className="text-slate-400 mt-1">
          Upload documents to enable AI-powered Q&A over your content.
        </p>
      </div>

      {/* Stats */}
      {docCount !== null && (
        <div className="flex items-center gap-2 bg-green-900/20 border border-green-700/30 rounded-xl px-4 py-3 mb-6">
          <Database className="w-5 h-5 text-green-400" />
          <span className="text-green-300 text-sm">
            {docCount} document chunks indexed and ready for RAG
          </span>
        </div>
      )}

      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition mb-6',
          isDragActive
            ? 'border-purple-500 bg-purple-900/20'
            : 'border-slate-700 hover:border-slate-500 bg-slate-900/50',
          uploading && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input {...getInputProps()} />

        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
            <p className="text-white font-medium">Uploading and indexing...</p>
            <div className="w-64 bg-slate-700 rounded-full h-2">
              <div
                className="bg-purple-500 rounded-full h-2 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-slate-400 text-sm">{progress}%</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Upload className="w-12 h-12 text-slate-400" />
            {isDragActive ? (
              <p className="text-purple-300 font-medium">Drop the file here...</p>
            ) : (
              <>
                <p className="text-white font-medium">Drag & drop a document here</p>
                <p className="text-slate-400 text-sm">or click to browse</p>
              </>
            )}
            <p className="text-xs text-slate-500">
              Supports PDF, TXT, Markdown — Max 10MB
            </p>
          </div>
        )}
      </div>

      {/* Uploaded files */}
      {uploadedFiles.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-300">Uploaded this session</h2>
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All
            </button>
          </div>
          <div className="space-y-2">
            {uploadedFiles.map((file, i) => (
              <div
                key={i}
                className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3"
              >
                <FileText className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{file.filename}</p>
                  <p className="text-xs text-slate-500">{file.chunks} chunks indexed</p>
                </div>
                <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">How Document RAG works</h3>
        <ol className="space-y-2 text-sm text-slate-400">
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-300 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
            Upload your PDF or text document
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-300 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
            Document is chunked and converted to vector embeddings
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-300 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
            Enable &quot;RAG On&quot; in the chat and ask questions
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-300 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
            AI retrieves relevant passages and generates grounded answers
          </li>
        </ol>
      </div>
    </div>
  );
}
