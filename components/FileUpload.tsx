'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Image, AlertCircle, Plus, X, Eye } from 'lucide-react';
import { FilePreviewModal } from '@/components/FilePreviewModal';

interface FileUploadProps {
  onFileSelect: (files: File[]) => void;
  loading?: boolean;
  progress?: number;
  maxFiles?: number;
  multiple?: boolean;
}

export function FileUpload({ onFileSelect, loading = false, progress = 0, maxFiles = 50, multiple = false }: FileUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      if (multiple) {
        const newFiles = [...selectedFiles, ...acceptedFiles].slice(0, maxFiles);
        setSelectedFiles(newFiles);
      } else {
        // For single file mode, process immediately
        onFileSelect(acceptedFiles.slice(0, 1));
      }
    }
  }, [selectedFiles, maxFiles, multiple, onFileSelect]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/pdf': ['.pdf']
    },
    maxFiles: maxFiles - selectedFiles.length,
    maxSize: 50 * 1024 * 1024, // 50MB
    disabled: loading
  });

  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
  };

  const handleUpload = () => {
    if (selectedFiles.length > 0) {
      onFileSelect(selectedFiles);
      setSelectedFiles([]);
    }
  };

  const handlePreviewFile = (file: File) => {
    setPreviewFile(file);
    setShowPreview(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <>
      <div className="glass rounded-3xl p-8 md:p-12 animate-fade-in-up">
        <div className="text-center mb-10 max-w-2xl mx-auto">
          <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm rotate-3 hover:rotate-6 transition-transform duration-300">
            <Upload className="h-10 w-10 text-indigo-600" />
          </div>
          <h3 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Upload Documents</h3>
          <p className="text-lg text-slate-500">
            Securely upload images or PDFs. Our AI will instantly extract and structure the data.
          </p>
        </div>

        {/* Progress Bar */}
        {loading && progress > 0 && (
          <div className="mb-8 max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-indigo-900">Processing Document</span>
              <span className="text-sm font-bold text-indigo-600">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-indigo-50 rounded-full h-3 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-xs text-slate-400 mt-2 text-center font-medium animate-pulse">
              {progress < 30 ? 'Uploading securely...' :
                progress < 60 ? 'Analyzing document patterns...' :
                  progress < 90 ? 'Extracting text data...' :
                    'Finalizing structured report...'}
            </p>
          </div>
        )}

        {/* Upload Area */}
        <div
          {...getRootProps()}
          className={`relative group border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all duration-300 ease-in-out ${isDragActive
            ? 'border-indigo-500 bg-indigo-50/50 scale-[1.02]'
            : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50'
            } ${loading ? 'pointer-events-none opacity-50' : ''}`}
        >
          <input {...getInputProps()} />

          {loading ? (
            <div className="flex flex-col items-center py-8">
              <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
              <p className="text-xl font-bold text-slate-800">Processing...</p>
              <p className="text-slate-500 mt-1">Please keep this window open</p>
            </div>
          ) : (
            <div className="py-4">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ring-1 ring-slate-100">
                  <Plus className={`h-8 w-8 ${isDragActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'}`} />
                </div>
              </div>
              <p className="text-xl font-bold text-slate-900 mb-3">
                {isDragActive ? 'Drop files now' : 'Drag & drop files here'}
              </p>
              <p className="text-slate-500 mb-8 max-w-sm mx-auto text-base">
                or <span className="text-indigo-600 font-bold hover:underline">browse files</span> from your computer
              </p>

              <div className="flex flex-wrap justify-center gap-4">
                <div className="flex items-center space-x-2 px-4 py-2 bg-white rounded-full border border-slate-100 shadow-sm text-sm font-medium text-slate-600">
                  <Image className="h-4 w-4 text-indigo-500" />
                  <span>JPG, PNG</span>
                </div>
                <div className="flex items-center space-x-2 px-4 py-2 bg-white rounded-full border border-slate-100 shadow-sm text-sm font-medium text-slate-600">
                  <FileText className="h-4 w-4 text-violet-500" />
                  <span>PDF Documents</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-6 font-medium uppercase tracking-wide">
                Max file size: 50MB
              </p>
            </div>
          )}
        </div>

        {/* Selected Files */}
        {multiple && selectedFiles.length > 0 && (
          <div className="mt-10 animate-fade-in-up">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 ml-1">
              Selected Files ({selectedFiles.length})
            </h4>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200">
                  <div className="flex items-center space-x-4 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      {file.type.startsWith('image/') ? (
                        <Image className="h-6 w-6 text-indigo-600" />
                      ) : (
                        <FileText className="h-6 w-6 text-indigo-600" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-slate-900 truncate">{file.name}</p>
                      <p className="text-xs text-slate-500 font-medium">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handlePreviewFile(file)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="Preview file"
                    >
                      <Eye className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => removeFile(index)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove file"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={handleUpload}
                disabled={loading || selectedFiles.length === 0}
                className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
              >
                Process {selectedFiles.length} File{selectedFiles.length !== 1 ? 's' : ''}
              </button>
            </div>
          </div>
        )}

        {/* File Rejections */}
        {fileRejections.length > 0 && (
          <div className="mt-8 p-4 bg-red-50/50 border border-red-100 rounded-xl animate-fade-in-up">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-red-900 mb-2">Upload Issues Detected</h4>
                {fileRejections.map(({ file, errors }, index) => (
                  <div key={index} className="mb-2 last:mb-0">
                    <p className="text-sm font-semibold text-red-800">{file.name}</p>
                    <ul className="text-sm text-red-600 list-disc list-inside ml-1">
                      {errors.map(error => (
                        <li key={error.code}>{error.message}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* File Preview Modal */}
      <FilePreviewModal
        file={previewFile}
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
      />
    </>

  );
}