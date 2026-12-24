'use client';

import React, { useState } from 'react';
import { Copy, FileText, BarChart3, CheckCircle, AlertCircle, Upload, Zap, FileDown } from 'lucide-react';

interface ResultDisplayProps {
  result: any;
  rawResult?: any;
  basicResult?: any;
  advancedResult?: any;
  filename: string;
  onUploadAnother?: () => void;
  onDownloadPdf?: () => void;
  isDownloadingPdf?: boolean;
}

export function ResultDisplay({ result, rawResult, basicResult, advancedResult, filename, onUploadAnother, onDownloadPdf, isDownloadingPdf }: ResultDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('structured');
  const [activePageTab, setActivePageTab] = useState(0);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const formatProcessingTime = (seconds: number) => {
    return seconds < 1 ? `${Math.round(seconds * 1000)}ms` : `${seconds.toFixed(1)}s`;
  };

  const getAllText = () => {
    if (rawResult) {
      if (rawResult.type === 'pdf') {
        return rawResult.pages.map((p: any) => `=== PAGE ${p.page} ===\n\n${p.text}`).join('\n\n');
      }
      return rawResult.text;
    }
    return '';
  };

  const getTotalStats = () => {
    if (rawResult) {
      if (rawResult.type === 'pdf') {
        return {
          pages: rawResult.pages.length,
          words: rawResult.pages.reduce((sum: number, p: any) => sum + p.word_count, 0),
          characters: rawResult.pages.reduce((sum: number, p: any) => sum + p.character_count, 0)
        };
      }
      return {
        pages: 1,
        words: rawResult.word_count,
        characters: rawResult.character_count
      };
    }
    return { pages: 0, words: 0, characters: 0 };
  };

  const renderStructuredContent = () => {
    if (!result || !result.blocks) return null;

    return (
      <div className="space-y-6">
        {result.metadata?.title && (
          <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100">
            <h3 className="text-xl font-bold text-indigo-900 mb-2">Document Title</h3>
            <p className="text-indigo-700">{result.metadata.title}</p>
          </div>
        )}

        {result.blocks.map((block: any, index: number) => {
          if (block.type === 'heading') {
            const HeadingTag = `h${Math.min(block.level + 2, 6)}` as keyof JSX.IntrinsicElements;
            return (
              <div key={index} className="bg-slate-100/50 p-4 rounded-xl border border-slate-200">
                <HeadingTag className="font-bold text-slate-800 text-lg">
                  {block.text}
                </HeadingTag>
              </div>
            );
          }

          if (block.type === 'paragraph') {
            return (
              <div key={index} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <p className="text-slate-700 leading-relaxed">{block.text}</p>
              </div>
            );
          }

          if (block.type === 'key_value_grid') {
            return (
              <div key={index} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-800 mb-4">Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {block.items.map((item: any, itemIndex: number) => (
                    <div key={itemIndex} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                      <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{item.key}</div>
                      <div className="text-sm text-slate-700">{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          }

          if (block.type === 'bullets') {
            return (
              <div key={index} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <ul className="list-disc list-inside space-y-2">
                  {block.items.map((item: string, itemIndex: number) => (
                    <li key={itemIndex} className="text-slate-700">{item}</li>
                  ))}
                </ul>
              </div>
            );
          }

          if (block.type === 'table') {
            return (
              <div key={index} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm overflow-x-auto">
                {block.title && <h4 className="font-bold text-slate-800 mb-4">{block.title}</h4>}
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-100">
                      {block.columns.map((col: string, colIndex: number) => (
                        <th key={colIndex} className="p-2 text-left font-semibold text-slate-700">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row: string[], rowIndex: number) => (
                      <tr key={rowIndex} className="border-t border-slate-200">
                        {row.map((cell: string, cellIndex: number) => (
                          <td key={cellIndex} className="p-2 text-slate-700">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          return null;
        })}

        {result.fields && Object.keys(result.fields).length > 0 && (
          <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100">
            <h4 className="font-bold text-emerald-900 mb-4">Extracted Fields</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(result.fields).map(([key, value]: [string, any]) => (
                <div key={key} className="bg-white p-4 rounded-lg border border-emerald-200">
                  <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">{key.replace(/_/g, ' ')}</div>
                  <div className="text-sm text-slate-700">
                    {typeof value === 'object' && value !== null ? (
                      <pre className="whitespace-pre-wrap font-mono text-xs text-slate-600 bg-slate-50 p-2 rounded">
                        {JSON.stringify(value, null, 2)}
                      </pre>
                    ) : (
                      value
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderRawContent = () => {
    if (!rawResult) return null;

    if (rawResult.type === 'pdf' && rawResult.pages.length > 1) {
      return (
        <div>
          <div className="flex space-x-2 mb-6 overflow-x-auto pb-2 scrollbar-thin">
            {rawResult.pages.map((page: any, index: number) => (
              <button
                key={page.page}
                onClick={() => setActivePageTab(index)}
                className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all duration-200 whitespace-nowrap ${activePageTab === index
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 ring-2 ring-indigo-100'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                  }`}
              >
                Page {page.page}
              </button>
            ))}
          </div>
          <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-200/60">
              <h5 className="font-bold text-slate-800 flex items-center">
                <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2"></span>
                Page {rawResult.pages[activePageTab].page}
              </h5>
              <span className="text-xs font-semibold px-2 py-1 bg-white rounded-md border border-slate-200 text-slate-500">
                {rawResult.pages[activePageTab].word_count} words
              </span>
            </div>
            <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm min-h-[200px] max-h-[600px] overflow-y-auto custom-scrollbar">
              <pre className="whitespace-pre-wrap text-sm text-slate-700 font-mono leading-loose">
                {rawResult.pages[activePageTab].text || <span className="text-slate-400 italic">No text found on this page.</span>}
              </pre>
            </div>
          </div>
        </div>
      );
    } else {
      const text = rawResult.type === 'pdf' ? rawResult.pages[0]?.text : rawResult.text;
      return (
        <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-200">
          <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm min-h-[200px] max-h-[600px] overflow-y-auto custom-scrollbar">
            <pre className="whitespace-pre-wrap text-sm text-slate-700 font-mono leading-loose">
              {text || <span className="text-slate-400 italic">No text found in the document.</span>}
            </pre>
          </div>
        </div>
      );
    }
  };

  const renderBasicContent = () => {
    if (!basicResult) return null;

    if (basicResult.type === 'pdf' && basicResult.pages) {
      return (
        <div>
          <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
            {basicResult.pages.map((page: any, index: number) => (
              <button
                key={page.page}
                onClick={() => setActivePageTab(index)}
                className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all duration-200 whitespace-nowrap ${activePageTab === index
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                  }`}
              >
                Page {page.page}
              </button>
            ))}
          </div>
          <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-200">
            <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm min-h-[200px] max-h-[600px] overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm text-slate-700 font-mono leading-loose">
                {basicResult.pages[activePageTab]?.text || 'No text found on this page.'}
              </pre>
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-200">
          <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm min-h-[200px] max-h-[600px] overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-slate-700 font-mono leading-loose">
              {basicResult.text || 'No text found in the document.'}
            </pre>
          </div>
        </div>
      );
    }
  };

  const renderAdvancedContent = () => {
    if (!advancedResult) return null;

    return (
      <div className="space-y-6">
        {advancedResult.metadata && (
          <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
            <h4 className="font-bold text-blue-900 mb-4">Metadata</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(advancedResult.metadata).map(([key, value]: [string, any]) => (
                <div key={key} className="bg-white p-4 rounded-lg border border-blue-200">
                  <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">{key.replace(/_/g, ' ')}</div>
                  <div className="text-sm text-slate-700">
                    {typeof value === 'object' && value !== null ? JSON.stringify(value) : value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {advancedResult.statistics && (
          <div className="bg-green-50/50 p-6 rounded-2xl border border-green-100">
            <h4 className="font-bold text-green-900 mb-4">Statistics</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(advancedResult.statistics).map(([key, value]: [string, any]) => (
                <div key={key} className="bg-white p-4 rounded-lg border border-green-200">
                  <div className="text-xs font-bold text-green-600 uppercase tracking-wider mb-1">{key.replace(/_/g, ' ')}</div>
                  <div className="text-sm text-slate-700">
                    {typeof value === 'object' && value !== null ? JSON.stringify(value) : value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-slate-50/50 rounded-2xl p-6 border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-4">Extracted Content</h4>
          <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm min-h-[200px] max-h-[600px] overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-slate-700 font-mono leading-loose">
              {advancedResult.type === 'pdf'
                ? advancedResult.pages?.map((p: any) => p.text).join('\n\n')
                : advancedResult.text || 'No text found.'}
            </pre>
          </div>
        </div>
      </div>
    );
  };

  const stats = getTotalStats();
  const processingTime = rawResult?.processing_time || 0;

  return (
    <div className="glass rounded-3xl overflow-hidden animate-fade-in-up">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 p-8 border-b border-white/50 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start space-x-5">
            <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center flex-shrink-0 border-4 border-white shadow-sm">
              <CheckCircle className="h-7 w-7 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-1">Extraction Complete</h3>
              <p className="text-slate-600 mb-3 text-base">
                Successfully processed: <span className="font-semibold text-slate-900">{filename}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 font-medium">
                <span className="flex items-center"><FileText className="w-4 h-4 mr-1.5 opacity-70" />{stats.pages} page{stats.pages !== 1 ? 's' : ''}</span>
                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                <span className="flex items-center"><BarChart3 className="w-4 h-4 mr-1.5 opacity-70" />{stats.words} words</span>
                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                <span className="flex items-center text-emerald-600"><Zap className="w-4 h-4 mr-1.5" />{formatProcessingTime(processingTime)}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={onUploadAnother}
              className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold shadow-sm hover:border-indigo-300 hover:text-indigo-600 hover:shadow-md transition-all duration-200 flex items-center space-x-2 w-full justify-center"
            >
              <Upload className="h-4 w-4" />
              <span>Upload Another</span>
            </button>

            {onDownloadPdf && (
              <button
                onClick={onDownloadPdf}
                disabled={isDownloadingPdf}
                className="px-5 py-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl font-semibold shadow-sm hover:bg-red-100 hover:shadow-md transition-all duration-200 flex items-center space-x-2 w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDownloadingPdf ? (
                  <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <FileDown className="h-4 w-4" />
                )}
                <span>{isDownloadingPdf ? 'Downloading...' : 'Download PDF'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="p-8 border-b border-slate-100/50">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100 text-center hover:bg-indigo-50 transition-colors">
            <div className="text-3xl font-extrabold text-indigo-600 mb-1">{stats.pages}</div>
            <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Pages</div>
          </div>
          <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100 text-center hover:bg-emerald-50 transition-colors">
            <div className="text-3xl font-extrabold text-emerald-600 mb-1">{stats.words}</div>
            <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Words</div>
          </div>
          <div className="bg-violet-50/50 p-5 rounded-2xl border border-violet-100 text-center hover:bg-violet-50 transition-colors">
            <div className="text-3xl font-extrabold text-violet-600 mb-1">{stats.characters}</div>
            <div className="text-xs font-bold text-violet-400 uppercase tracking-wider">Characters</div>
          </div>
          <div className="bg-amber-50/50 p-5 rounded-2xl border border-amber-100 text-center hover:bg-amber-50 transition-colors">
            <div className="text-3xl font-extrabold text-amber-600 mb-1">{formatProcessingTime(processingTime)}</div>
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">Speed</div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-8 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-end">
        <button
          onClick={() => copyToClipboard(getAllText())}
          className={`px-5 py-2.5 rounded-xl font-bold transition-all duration-200 flex items-center space-x-2 ${copied
            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-none'
            : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 shadow-sm hover:shadow-md hover:text-indigo-600 hover:border-indigo-200'
            }`}
        >
          {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copied ? 'Copied to Clipboard' : 'Copy All Text'}</span>
        </button>
      </div>

      {/* Content Tabs */}
      <div className="px-8 pt-6 pb-2">
        <div className="flex space-x-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('structured')}
            className={`px-4 py-2 font-semibold text-sm transition-all duration-200 border-b-2 ${activeTab === 'structured'
              ? 'text-indigo-600 border-indigo-600'
              : 'text-slate-500 border-transparent hover:text-slate-700'
              }`}
          >
            Structured View
          </button>
          <button
            onClick={() => setActiveTab('raw')}
            className={`px-4 py-2 font-semibold text-sm transition-all duration-200 border-b-2 ${activeTab === 'raw'
              ? 'text-indigo-600 border-indigo-600'
              : 'text-slate-500 border-transparent hover:text-slate-700'
              }`}
          >
            Raw Text
          </button>
          {basicResult && (
            <button
              onClick={() => setActiveTab('basic')}
              className={`px-4 py-2 font-semibold text-sm transition-all duration-200 border-b-2 ${activeTab === 'basic'
                ? 'text-indigo-600 border-indigo-600'
                : 'text-slate-500 border-transparent hover:text-slate-700'
                }`}
            >
              Basic Extract
            </button>
          )}
          {advancedResult && (
            <button
              onClick={() => setActiveTab('advanced')}
              className={`px-4 py-2 font-semibold text-sm transition-all duration-200 border-b-2 ${activeTab === 'advanced'
                ? 'text-indigo-600 border-indigo-600'
                : 'text-slate-500 border-transparent hover:text-slate-700'
                }`}
            >
              Advanced Extract
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        {activeTab === 'structured' && renderStructuredContent()}
        {activeTab === 'raw' && renderRawContent()}
        {activeTab === 'basic' && renderBasicContent()}
        {activeTab === 'advanced' && renderAdvancedContent()}
      </div>
    </div>
  );
}