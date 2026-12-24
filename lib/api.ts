const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL
console.log('API_BASE_URL:', API_BASE_URL);

export interface APIResponse {
  success: boolean;
  message: string;
  data?: any;
  timestamp: string;
}

export type DocumentBlock =
  | { type: 'heading'; level: number; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'key_value_grid'; items: Array<{ key: string; value: string }> }
  | { type: 'table'; title?: string | null; columns: string[]; rows: string[][] };

export interface StructuredDocument {
  metadata: {
    document_type?: string | null;
    title?: string | null;
    language?: string | null;
    confidence?: number | null;
  };
  blocks: DocumentBlock[];
  fields: Record<string, any>;
}

export interface FormattedExtractionResponse extends APIResponse {
  data: {
    structured: StructuredDocument;
    raw?: any;
  };
}

export interface BatchResult {
  filename: string;
  success: boolean;
  data?: any;
  error?: string;
  units_consumed: number;
}

export interface BatchResponse extends APIResponse {
  data: {
    results: BatchResult[];
    summary: {
      total_files: number;
      successful_files: number;
      failed_files: number;
      total_units_consumed: number;
      remaining_units: number;
    };
  };
}

// 1. Basic text extraction
export async function extractText(file: File): Promise<APIResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/extract-text`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    if (response.status === 413) {
      throw new Error('File is too large for the server to process.');
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// 2. Format existing text into structured document
export async function formatText(
  text: string,
  options: {
    document_type_hint?: string;
    title_hint?: string;
  } = {}
): Promise<APIResponse> {
  const response = await fetch(`${API_BASE_URL}/format-text`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      document_type_hint: options.document_type_hint,
      title_hint: options.title_hint,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// 3. Format text and generate PDF
export async function formatTextToPdf(
  text: string,
  options: {
    document_type_hint?: string;
    title_hint?: string;
  } = {}
): Promise<{ blob: Blob; filename: string }> {
  const response = await fetch(`${API_BASE_URL}/format-text-pdf`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      document_type_hint: options.document_type_hint,
      title_hint: options.title_hint,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  const blob = await response.blob();
  const disposition = response.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match?.[1] || 'formatted_document.pdf';
  return { blob, filename };
}

// 4. Advanced text extraction with options
export async function extractTextAdvanced(
  file: File,
  options: {
    include_metadata?: boolean;
    include_statistics?: boolean;
    output_format?: 'json' | 'csv' | 'txt';
  } = {}
): Promise<APIResponse | { blob: Blob; filename: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const url = new URL(`${API_BASE_URL}/extract-text-advanced`);
  if (options.include_metadata !== undefined) {
    url.searchParams.append('include_metadata', options.include_metadata.toString());
  }
  if (options.include_statistics !== undefined) {
    url.searchParams.append('include_statistics', options.include_statistics.toString());
  }
  if (options.output_format) {
    url.searchParams.append('output_format', options.output_format);
  }

  const response = await fetch(url.toString(), {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  // Handle file downloads for CSV/TXT formats
  if (options.output_format === 'csv' || options.output_format === 'txt') {
    const blob = await response.blob();
    const disposition = response.headers.get('content-disposition') || '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match?.[1] || `extracted.${options.output_format}`;
    return { blob, filename };
  }

  return response.json();
}

// 5. Extract and format in one step
export async function extractTextFormatted(
  file: File,
  options: {
    document_type_hint?: string;
    title_hint?: string;
    include_raw?: boolean;
  } = {}
): Promise<FormattedExtractionResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const url = new URL(`${API_BASE_URL}/extract-text-formatted`);
  if (options.document_type_hint) {
    url.searchParams.append('document_type_hint', options.document_type_hint);
  }
  if (options.title_hint) {
    url.searchParams.append('title_hint', options.title_hint);
  }
  if (options.include_raw !== undefined) {
    url.searchParams.append('include_raw', options.include_raw.toString());
  }

  const response = await fetch(url.toString(), {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// 6. Extract, format and generate PDF
export async function extractTextFormattedPdf(
  file: File,
  options: {
    document_type_hint?: string;
    title_hint?: string;
  } = {}
): Promise<{ blob: Blob; filename: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const url = new URL(`${API_BASE_URL}/extract-text-formatted-pdf`);
  if (options.document_type_hint) {
    url.searchParams.append('document_type_hint', options.document_type_hint);
  }
  if (options.title_hint) {
    url.searchParams.append('title_hint', options.title_hint);
  }

  const response = await fetch(url.toString(), {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  const blob = await response.blob();
  const disposition = response.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match?.[1] || 'formatted_document.pdf';
  return { blob, filename };
}

// 7. Batch processing
export async function batchExtract(files: File[]): Promise<BatchResponse> {
  if (files.length > 10) {
    throw new Error('Batch size limit exceeded. Maximum 10 files allowed.');
  }

  const formData = new FormData();
  files.forEach(file => {
    formData.append('files', file);
  });

  const response = await fetch(`${API_BASE_URL}/batch-extract`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// 8. Get supported formats
export async function getSupportedFormats(): Promise<{
  supported_formats: {
    images: string[];
    documents: string[];
  };
  max_file_size: string;
  batch_limit: number;
}> {
  const response = await fetch(`${API_BASE_URL}/supported-formats`);

  if (!response.ok) {
    throw new Error(`Failed to get supported formats: ${response.status}`);
  }

  return response.json();
}

// 9. Get upload count
export async function getUploadCount(): Promise<{
  current_count: number;
  remaining: number;
  limit: number;
}> {
  const response = await fetch(`${API_BASE_URL}/upload-count`);

  if (!response.ok) {
    throw new Error(`Failed to get upload count: ${response.status}`);
  }

  return response.json();
}

// Utility functions
export async function checkHealth(): Promise<{ status: string; timestamp: string; gemini_model: string }> {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error(`Health check failed: ${response.status}`);
  }

  return response.json();
}

export async function getRootInfo(): Promise<{
  message: string;
  version: string;
  status: string;
  endpoints: Record<string, string>;
}> {
  const response = await fetch(`${API_BASE_URL}/`);

  if (!response.ok) {
    throw new Error(`Failed to get API info: ${response.status}`);
  }

  return response.json();
}

// Helper function to download blob as file
export function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}