'use client';

import React, { useId, useRef, useState } from 'react';
import {
  ImagePlus,
  Link2,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  isAllowedImageMimeType,
  MAX_UPLOAD_SIZE_BYTES,
  MAX_UPLOAD_SIZE_LABEL,
  type UploadFolder,
  validateHttpsImageUrl,
} from '@/lib/media-constants';
import { cn } from '@/lib/utils';
import type { ImageAsset } from '@/types';

export type ImageUploaderAspect = 'square' | 'video' | 'wide';

export interface ImageUploaderProps {
  label: string;
  value: ImageAsset | null;
  onChange: (value: ImageAsset | null) => void;
  folder: UploadFolder;
  helpText?: string;
  aspect?: ImageUploaderAspect;
  required?: boolean;
  name?: string;
  disabled?: boolean;
  className?: string;
}

const ASPECT_CLASSES: Record<ImageUploaderAspect, string> = {
  square: 'aspect-square max-w-[220px]',
  video: 'aspect-video w-full max-w-md',
  wide: 'aspect-[21/9] w-full max-w-xl',
};

export function uploadFileWithProgress(
  file: File,
  folder: UploadFolder,
  onProgress: (percent: number) => void
): Promise<ImageAsset> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload', true);
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      let payload: { url?: string; publicId?: string; error?: string } = {};
      try {
        payload = JSON.parse(xhr.responseText) as typeof payload;
      } catch {
        // Ignore non-JSON body
      }

      if (xhr.status >= 200 && xhr.status < 300 && payload.url) {
        onProgress(100);
        resolve({
          url: payload.url,
          publicId: payload.publicId ?? '',
        });
      } else {
        reject(
          new Error(
            payload.error || `Upload failed (HTTP ${xhr.status || 'error'}).`
          )
        );
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading image.'));
    };

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    xhr.send(formData);
  });
}

export function validateClientImageFile(file: File): string | null {
  if (file.size <= 0) {
    return 'The selected image file is empty.';
  }
  if (!isAllowedImageMimeType(file.type)) {
    return 'Unsupported file format. Choose a JPEG, PNG, WebP, or AVIF image (SVG is not allowed).';
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return `Image exceeds the ${MAX_UPLOAD_SIZE_LABEL} limit. Please compress or resize it first.`;
  }
  return null;
}

export function ImageUploader({
  label,
  value,
  onChange,
  folder,
  helpText,
  aspect = 'video',
  required = false,
  name,
  disabled = false,
  className,
}: ImageUploaderProps) {
  const baseId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [directUrl, setDirectUrl] = useState('');
  const [previewLoadFailed, setPreviewLoadFailed] = useState(false);

  const isBusy = disabled || isUploading;
  const labelId = `${baseId}-label`;
  const helpId = `${baseId}-help`;
  const errorId = `${baseId}-error`;
  const urlInputId = `${baseId}-url-input`;

  const describedBy =
    [helpText ? helpId : null, error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  async function handleFileSelect(file: File | undefined) {
    if (!file || isBusy) return;

    const validationError = validateClientImageFile(file);
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setError(null);
    setIsUploading(true);
    setProgress(5);

    try {
      const uploaded = await uploadFileWithProgress(file, folder, setProgress);
      setPreviewLoadFailed(false);
      onChange(uploaded);
      setShowUrlInput(false);
      setDirectUrl('');
      toast.success('Image uploaded to Cloudinary.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to upload image.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsUploading(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (isBusy) return;
    const file = event.dataTransfer.files?.[0];
    void handleFileSelect(file);
  }

  function handleApplyDirectUrl() {
    if (isBusy) return;
    const check = validateHttpsImageUrl(directUrl);
    if (!check.valid) {
      setError(check.error);
      toast.error(check.error);
      return;
    }

    setError(null);
    setPreviewLoadFailed(false);
    // Do NOT delete any previous publicId here; cleanupReplacedImages runs after form save.
    onChange({ url: check.url, publicId: '' });
    setDirectUrl('');
    setShowUrlInput(false);
    toast.success('Direct HTTPS image URL applied.');
  }

  function handleRemove() {
    if (isBusy) return;
    setError(null);
    setPreviewLoadFailed(false);
    // Intentionally does NOT delete from Cloudinary immediately; deferred until save.
    onChange(null);
  }

  return (
    <div className={cn('space-y-2.5', className)}>
      {name && (
        <input
          type="hidden"
          name={name}
          value={JSON.stringify(value)}
          readOnly
        />
      )}

      <div className="flex items-center justify-between gap-2">
        <label
          id={labelId}
          className="text-xs sm:text-sm font-semibold text-slate-200"
        >
          {label}
          {required && (
            <span className="text-rose-400 ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => {
            setError(null);
            setShowUrlInput((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-md px-1.5 py-0.5"
        >
          <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {showUrlInput ? 'Hide URL input' : 'Cloudinary or Direct URL'}
          </span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_IMAGE_MIME_TYPES.join(',')}
        disabled={isBusy}
        onChange={(e) => void handleFileSelect(e.target.files?.[0])}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      {value?.url ? (
        <div className="rounded-2xl border border-console-border bg-console-card/80 p-4 space-y-3">
          <div
            className={cn(
              'relative overflow-hidden rounded-xl border border-slate-800 bg-[#040d21]',
              ASPECT_CLASSES[aspect]
            )}
          >
            {previewLoadFailed ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-xs text-slate-400 gap-1.5">
                <ImagePlus className="w-5 h-5 text-slate-500" aria-hidden="true" />
                <span>Preview unavailable for this URL</span>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value.url}
                alt={`${label} preview`}
                onError={() => setPreviewLoadFailed(true)}
                className="w-full h-full object-cover"
              />
            )}

            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-slate-950/80 text-slate-200 border border-white/10 backdrop-blur-xs">
              {value.publicId ? 'Cloudinary' : 'Direct URL'}
            </span>

            {isUploading && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center gap-2 p-4">
                <Loader2
                  className="w-6 h-6 text-blue-400 animate-spin"
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-slate-200">
                  Uploading ({progress}%)...
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-console-border bg-console-surface hover:bg-white/[0.06] text-xs font-semibold text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Upload File</span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={handleRemove}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={isBusy ? -1 : 0}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          aria-disabled={isBusy}
          onClick={() => {
            if (!isBusy) fileInputRef.current?.click();
          }}
          onKeyDown={(event) => {
            if (isBusy) return;
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            if (!isBusy) setIsDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setIsDragging(false);
          }}
          onDrop={handleDrop}
          className={cn(
            'rounded-2xl border-2 border-dashed p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
            isBusy
              ? 'border-slate-800 bg-console-card/50 opacity-70 cursor-not-allowed'
              : isDragging
                ? 'border-blue-500 bg-blue-500/10 cursor-copy'
                : 'border-slate-700/80 bg-console-card/60 hover:border-blue-500/60 hover:bg-console-card cursor-pointer'
          )}
        >
          {isUploading ? (
            <div
              className="w-full max-w-xs flex flex-col items-center gap-2.5"
              aria-live="polite"
            >
              <Loader2
                className="w-7 h-7 text-blue-400 animate-spin"
                aria-hidden="true"
              />
              <p className="text-xs sm:text-sm font-semibold text-white">
                Uploading to Cloudinary ({progress}%)...
              </p>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] transition-all duration-150"
                  style={{ width: `${Math.max(progress, 8)}%` }}
                />
              </div>
            </div>
          ) : (
            <>
              <div className="w-11 h-11 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                <UploadCloud className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-medium text-slate-200">
                  Drag &amp; drop an image here, or choose a file
                </p>
                <p className="text-[11px] text-slate-400">
                  JPEG, PNG, WebP, or AVIF up to {MAX_UPLOAD_SIZE_LABEL}
                </p>
              </div>
              <span className="mt-1 inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-white text-xs font-semibold shadow-md shadow-blue-600/20">
                <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload File</span>
              </span>
            </>
          )}
        </div>
      )}

      {showUrlInput && (
        <div className="rounded-xl border border-console-border bg-console-surface p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <label htmlFor={urlInputId} className="sr-only">
            {label} direct HTTPS URL
          </label>
          <input
            id={urlInputId}
            type="url"
            value={directUrl}
            disabled={isBusy}
            onChange={(e) => setDirectUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleApplyDirectUrl();
              }
            }}
            placeholder="https://res.cloudinary.com/..."
            className="h-10 flex-1 rounded-xl border border-slate-800 bg-[#071430] px-3.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25"
          />
          <button
            type="button"
            disabled={isBusy || !directUrl.trim()}
            onClick={handleApplyDirectUrl}
            className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Use HTTPS URL
          </button>
        </div>
      )}

      {helpText && (
        <p id={helpId} className="text-xs text-slate-400">
          {helpText}
        </p>
      )}

      <div aria-live="polite" aria-atomic="true">
        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-xs font-medium text-rose-400"
          >
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

