'use client';

import React from 'react';
import { AlertCircle, RefreshCw, Upload } from 'lucide-react';

interface ErrorDisplayProps {
  error: string;
  onRetry?: () => void;
}

export function ErrorDisplay({ error, onRetry }: ErrorDisplayProps) {
  return (
    <div className="glass rounded-3xl overflow-hidden animate-fade-in-up border border-red-100/50 shadow-lg shadow-red-500/5">
      {/* Error Header */}
      <div className="bg-gradient-to-r from-red-500/10 to-rose-500/10 p-8 border-b border-white/50 backdrop-blur-sm">
        <div className="flex items-center space-x-5">
          <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center flex-shrink-0 border-4 border-white shadow-sm animate-pulse-subtle">
            <AlertCircle className="h-7 w-7 text-red-600" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-900 mb-1">Processing Error</h3>
            <p className="text-slate-600 font-medium">
              We encountered an issue while processing your document
            </p>
          </div>
        </div>
      </div>

      {/* Error Details */}
      <div className="p-8">
        <div className="bg-red-50/80 border border-red-100 rounded-2xl p-6 mb-8 flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-red-900 font-bold mb-1">Error Details:</p>
            <p className="text-red-700 leading-relaxed">
              {error || 'An unexpected error occurred while processing your document.'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        {onRetry && (
          <div className="flex justify-center mb-8">
            <button
              onClick={onRetry}
              className="px-8 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-500/30 hover:shadow-red-500/40 hover:-translate-y-0.5 transition-all duration-200 flex items-center space-x-2"
            >
              <RefreshCw className="h-5 w-5" />
              <span>Try Again</span>
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Troubleshooting Tips */}
          <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-6">
            <h5 className="font-bold text-blue-900 mb-4 flex items-center text-sm uppercase tracking-wide">
              <Upload className="h-4 w-4 mr-2" />
              Troubleshooting Tips
            </h5>
            <ul className="text-sm text-blue-800 space-y-3 font-medium">
              <li className="flex items-start">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span>Ensure your document is clear and well-lit</span>
              </li>
              <li className="flex items-start">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span>Check that the file size is under 50MB</span>
              </li>
              <li className="flex items-start">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span>Verify the file format is supported (PNG, JPG, JPEG, PDF)</span>
              </li>
            </ul>
          </div>

          {/* Common Issues */}
          <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-6">
            <h5 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide">Common Issues & Solutions</h5>
            <div className="space-y-4 text-sm">
              <div>
                <p className="font-bold text-slate-700">File too large:</p>
                <p className="text-slate-600">Compress your image or split large PDFs</p>
              </div>
              <div>
                <p className="font-bold text-slate-700">Poor image quality:</p>
                <p className="text-slate-600">Use better lighting, avoid shadows</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}