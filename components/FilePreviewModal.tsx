'use client';

import React, { useState, useEffect } from 'react';
import { X, FileText, Image as ImageIcon, Eye } from 'lucide-react';

interface FilePreviewModalProps {
  file: File | null;
  isOpen: boolean;
  onClose: () => void;
  isLoading?: boolean;
}

export function FilePreviewModal({ file, isOpen, onClose, isLoading = false }: FilePreviewModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [internalLoading, setInternalLoading] = useState(false);

  useEffect(() => {
    if (file && isOpen) {
      setInternalLoading(true);

      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        setInternalLoading(false);
      } else if (file.type === 'application/pdf') {
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        setInternalLoading(false);
      } else {
        setPreviewUrl(null);
        setInternalLoading(false);
      }
    } else {
      setPreviewUrl(null);
    }

    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [file, isOpen]);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (!isOpen || !file) {
    return null;
  }

  const isImageFile = file.type.startsWith('image/');
  const isPDFFile = file.type === 'application/pdf';
  const loading = internalLoading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-fade-in-up">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-white/20">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200/60 bg-white/50">
          <div className="flex items-center space-x-4 min-w-0">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center flex-shrink-0 border border-indigo-100">
              {isImageFile ? (
                <ImageIcon className="h-6 w-6 text-indigo-600" />
              ) : (
                <FileText className="h-6 w-6 text-indigo-600" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-slate-900 truncate" title={file.name}>
                {file.name}
              </h3>
              <p className="text-sm font-medium text-slate-500">
                {formatFileSize(file.size)} • <span className="uppercase">{file.type.split('/')[1] || 'File'}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 rounded-xl transition-all duration-200"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-slate-50/50 p-4 sm:p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600 mb-4"></div>
              <p className="text-slate-600 font-medium">Loading preview...</p>
            </div>
          ) : isImageFile && previewUrl ? (
            <div className="flex items-center justify-center min-h-[50vh]">
              <img
                src={previewUrl}
                alt={file.name}
                className="max-w-full max-h-[70vh] object-contain rounded-xl shadow-sm ring-1 ring-slate-200"
                onLoad={() => setInternalLoading(false)}
              />
            </div>
          ) : isPDFFile && previewUrl ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-full h-full max-w-5xl bg-white rounded-xl shadow-sm ring-1 ring-slate-200 overflow-hidden">
                <iframe
                  src={previewUrl}
                  className="w-full h-[70vh]"
                  title={`Preview of ${file.name}`}
                  onLoad={() => setInternalLoading(false)}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <Eye className="h-10 w-10 text-slate-400" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Preview Not Available</h4>
              <p className="text-slate-500 max-w-xs mx-auto">
                This file type cannot be previewed directly in the browser.
              </p>
            </div>
          )}
        </div>

        {/* File Info Footer */}
        <div className="border-t border-slate-200/60 p-6 bg-white/80 backdrop-blur-sm">
          <h5 className="font-bold text-slate-900 mb-4 text-xs uppercase tracking-wider">File Metadata</h5>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="truncate">
              <span className="text-slate-400 font-medium block mb-1">File Name</span>
              <p className="font-semibold text-slate-700 truncate" title={file.name}>{file.name}</p>
            </div>
            <div>
              <span className="text-slate-400 font-medium block mb-1">Size</span>
              <p className="font-semibold text-slate-700">{formatFileSize(file.size)}</p>
            </div>
            <div>
              <span className="text-slate-400 font-medium block mb-1">MIME Type</span>
              <p className="font-semibold text-slate-700">{file.type || 'Unknown'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FilePreviewModal;