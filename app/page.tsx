'use client';

import React, { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { ResultDisplay } from '@/components/ResultDisplay';
import { ErrorDisplay } from '@/components/ErrorDisplay';
import { FilePreviewModal } from '@/components/FilePreviewModal'
import {
  extractTextFormatted,
  extractText,
  extractTextAdvanced,
  formatText,
  formatTextToPdf,
  extractTextFormattedPdf,
  batchExtract,
  downloadBlob,
  getUploadCount
} from '@/lib/api';
import { Stethoscope, Shield, Zap, FileText, Eye, Download, FileDown, Settings, Layers } from 'lucide-react';

export default function Home() {
  const [structuredResult, setStructuredResult] = useState<any>(null);
  const [rawResult, setRawResult] = useState<any>(null);
  const [basicResult, setBasicResult] = useState<any>(null);
  const [advancedResult, setAdvancedResult] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState<string>('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [currentUploadedFile, setCurrentUploadedFile] = useState<File | null>(null);




  const simulateProgress = () => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + Math.random() * 15;
      });
    }, 200);
    return interval;
  };

  const handleFileSelect = async (files: File[]) => {
    if (files.length === 0) return;

    const file = files[0];



    setLoading(true);
    setError('');
    setStructuredResult(null);
    setRawResult(null);
    setBasicResult(null);
    setAdvancedResult(null);
    setCurrentFile(file.name);
    setCurrentUploadedFile(file);
    setProgress(0);

    setUploadedFiles(prev => [...prev, file]);
    const progressInterval = simulateProgress();

    try {
      const response = await extractTextFormatted(file, {
        include_raw: true,
        title_hint: file.name.split('.')[0]
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (response.success) {
        setStructuredResult(response.data.structured);
        const raw = response.data.raw;
        setRawResult(raw);

        // Auto-populate Basic Result
        setBasicResult(raw);

        // Auto-populate Advanced Result (simulate backend response structure)
        const stats = raw.type === 'pdf'
          ? {
            total_pages: raw.pages.length,
            total_words: raw.pages.reduce((acc: number, p: any) => acc + (p.text?.split(/\s+/).length || 0), 0),
            total_characters: raw.pages.reduce((acc: number, p: any) => acc + (p.text?.length || 0), 0),
            average_words_per_page: raw.pages.length > 0 ? (raw.pages.reduce((acc: number, p: any) => acc + (p.text?.split(/\s+/).length || 0), 0) / raw.pages.length) : 0
          }
          : {
            word_count: raw.text?.split(/\s+/).length || 0,
            character_count: raw.text?.length || 0
          };

        setAdvancedResult({
          ...raw,
          metadata: {
            filename: file.name,
            file_size: file.size,
            content_type: file.type,
            processed_at: new Date().toISOString(),
          },
          statistics: stats
        });

      } else {
        setError(response.message || 'Failed to process document');
      }
    } catch (err) {
      clearInterval(progressInterval);
      setProgress(0);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  const handleBasicExtract = async () => {
    if (!currentUploadedFile) return;

    try {
      setLoading(true);
      const response = await extractText(currentUploadedFile);
      if (response.success) {
        setBasicResult(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Basic extraction failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAdvancedExtract = async () => {
    if (!currentUploadedFile) return;

    try {
      setLoading(true);
      const response = await extractTextAdvanced(currentUploadedFile, {
        include_metadata: true,
        include_statistics: true,
        output_format: 'json'
      });
      if ('success' in response && response.success) {
        setAdvancedResult(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Advanced extraction failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = async () => {
    if (!currentUploadedFile) return;

    try {
      const response = await extractTextAdvanced(currentUploadedFile, {
        include_metadata: true,
        include_statistics: true,
        output_format: 'csv'
      });
      if ('blob' in response) {
        downloadBlob(response.blob, response.filename);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CSV download failed');
    }
  };

  const handleDownloadTXT = async () => {
    if (!currentUploadedFile) return;

    try {
      const response = await extractTextAdvanced(currentUploadedFile, {
        include_metadata: true,
        include_statistics: true,
        output_format: 'txt'
      });
      if ('blob' in response) {
        downloadBlob(response.blob, response.filename);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'TXT download failed');
    }
  };

  const handleDownloadFormattedPDF = async () => {
    if (!currentUploadedFile) return;

    try {
      setDownloading(true);
      const { blob, filename } = await extractTextFormattedPdf(currentUploadedFile, {
        title_hint: currentUploadedFile.name.split('.')[0]
      });
      downloadBlob(blob, filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF generation failed');
    } finally {
      setDownloading(false);
    }
  };

  const handleFormatTextOnly = async () => {
    if (!rawResult) return;

    try {
      setLoading(true);
      const combinedText = rawResult.type === 'pdf'
        ? rawResult.pages.map((p: any) => p.text).join('\n\n')
        : rawResult.text;

      const response = await formatText(combinedText, {
        title_hint: currentFile.split('.')[0]
      });

      if (response.success) {
        setStructuredResult(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Text formatting failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFormatTextToPDF = async () => {
    if (!rawResult) return;

    try {
      const combinedText = rawResult.type === 'pdf'
        ? rawResult.pages.map((p: any) => p.text).join('\n\n')
        : rawResult.text;

      const { blob, filename } = await formatTextToPdf(combinedText, {
        title_hint: currentFile.split('.')[0]
      });
      downloadBlob(blob, filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF generation failed');
    }
  };

  const handleRetry = () => {
    setError('');
    setStructuredResult(null);
    setRawResult(null);
    setBasicResult(null);
    setAdvancedResult(null);
    setCurrentFile('');
    setCurrentUploadedFile(null);
    setProgress(0);
  };

  const handleUploadAnother = () => {
    setStructuredResult(null);
    setRawResult(null);
    setBasicResult(null);
    setAdvancedResult(null);
    setError('');
    setCurrentFile('');
    setCurrentUploadedFile(null);
    setProgress(0);
  };

  const handlePreviewFile = (file: File) => {
    setPreviewFile(file);
    setShowPreview(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-indigo-100 selection:text-indigo-900 font-sans">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-200/40 via-slate-50 to-white pointer-events-none" />

      <header className="fixed top-6 left-0 right-0 z-50 px-4 sm:px-6 lg:px-8 pointer-events-none">
        <div className="max-w-7xl mx-auto">
          <div className="glass rounded-2xl px-6 py-4 flex items-center justify-between pointer-events-auto shadow-glass-lg animate-fade-in-up">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl shadow-lg shadow-indigo-500/30">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
                  DocuScan
                </h1>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">AI Document OCR</p>
                {/* <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">AI Document OCR</p> */}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-20">
        <section className="text-center space-y-8 animate-fade-in-up animation-delay-200">
          <div className="space-y-4 max-w-3xl mx-auto">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-medium mb-2 animate-fade-in-up">
              <Zap className="w-4 h-4 mr-2 fill-current" />
              Next-Gen Document Processing
            </div>
            <h2 className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Transform Documents <br />
              <span className="text-gradient">Into Digital Intelligence</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Secure, AI-powered OCR designed for everyone. Instantly extract data from PDF and image files with precision.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-4 mt-12">
            {[
              { icon: FileText, color: "text-blue-600", bg: "bg-blue-50", title: "Smart Recognition", desc: "Supports PNG, JPG, PDF" },
              { icon: FileText, color: "text-violet-600", bg: "bg-violet-50", title: "Multi-Page Support", desc: "Process up to 9 pages" },
              { icon: Shield, color: "text-emerald-600", bg: "bg-emerald-50", title: "Enterprise Security", desc: "Secure & Private Processing" },
              { icon: Eye, color: "text-amber-600", bg: "bg-amber-50", title: "Crystal Clear", desc: "Enhanced Accuracy Engine" }
            ].map((feature, i) => (
              <div
                key={i}
                className="glass-card p-6 rounded-2xl flex flex-col items-center text-center space-y-4 group hover:-translate-y-1 transition-transform duration-300"
              >
                <div className={`w-14 h-14 ${feature.bg} rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`h-7 w-7 ${feature.color}`} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{feature.title}</h3>
                  <p className="text-slate-500 text-sm mt-1">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-4xl mx-auto animate-fade-in-up animation-delay-400">
          {!structuredResult && !error && (
            <div className="relative z-10">
              <FileUpload
                onFileSelect={handleFileSelect}
                loading={loading}
                progress={progress}
                maxFiles={1}
              />
            </div>
          )}

          {structuredResult && (
            <div className="fade-in space-y-6">
              {/* Action Buttons */}
              <ResultDisplay
                result={structuredResult}
                rawResult={rawResult}
                basicResult={basicResult}
                advancedResult={advancedResult}
                filename={currentFile}
                onUploadAnother={handleUploadAnother}
                onDownloadPdf={handleDownloadFormattedPDF}
                isDownloadingPdf={downloading}
              />
            </div>
          )}

          {error && (
            <div className="fade-in">
              <ErrorDisplay
                error={error}
                onRetry={handleRetry}
              />
            </div>
          )}

          {uploadedFiles.length > 0 && (
            <div className="mt-16">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <FileText className="h-5 w-5 text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Recent Activity
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {uploadedFiles.slice(-6).map((file, index) => (
                  <div
                    key={index}
                    className="glass-card p-4 rounded-xl flex items-center justify-between group cursor-pointer"
                    onClick={() => handlePreviewFile(file)}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-100 transition-colors">
                        <FileText className="h-5 w-5 text-indigo-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                          {file.name}
                        </p>
                        <p className="text-xs text-slate-400 font-medium">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      title="Preview file"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <FilePreviewModal
        file={previewFile}
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
      />

      <footer className="border-t border-indigo-100 bg-white/50 backdrop-blur-sm py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 font-medium tracking-wide">
            <span className="font-bold text-slate-700">DocuScan</span> &copy; {new Date().getFullYear()}
          </p>
          <p className="text-slate-400 text-sm mt-2">Professional Document Intelligence</p>
        </div>
      </footer>
    </div>
  );
}