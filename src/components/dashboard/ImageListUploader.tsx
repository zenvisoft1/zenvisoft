'use client';

import React, { useId, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Link2,
  Loader2,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_UPLOAD_SIZE_LABEL,
  type UploadFolder,
  validateHttpsImageUrl,
} from '@/lib/media-constants';
import { cn } from '@/lib/utils';
import type { ImageAsset } from '@/types';
import {
  type ImageUploaderAspect,
  uploadFileWithProgress,
  validateClientImageFile,
} from './ImageUploader';

export interface ImageListUploaderProps {
  label: string;
  value: ImageAsset[];
  onChange: (value: ImageAsset[]) => void;
  folder: UploadFolder;
  maxItems?: number;
  helpText?: string;
  aspect?: ImageUploaderAspect;
  required?: boolean;
  name?: string;
  disabled?: boolean;
  className?: string;
}

const THUMB_ASPECT_CLASSES: Record<ImageUploaderAspect, string> = {
  square: 'aspect-square',
  video: 'aspect-video',
  wide: 'aspect-[21/9]',
};

export function ImageListUploader({
  label,
  value,
  onChange,
  folder,
  maxItems = 8,
  helpText,
  aspect = 'video',
  required = false,
  name,
  disabled = false,
  className,
}: ImageListUploaderProps) {
  const baseId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [directUrl, setDirectUrl] = useState('');

  const remainingSlots = Math.max(0, maxItems - value.length);
  const isAtLimit = remainingSlots === 0;
  const isBusy = disabled || isUploading;

  const labelId = `${baseId}-label`;
  const helpId = `${baseId}-help`;
  const errorId = `${baseId}-error`;
  const urlInputId = `${baseId}-url-input`;

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0 || isBusy) return;

    if (isAtLimit) {
      const msg = `Maximum of ${maxItems} images reached.`;
      setError(msg);
      toast.error(msg);
      return;
    }

    const selectedFiles = Array.from(fileList);
    if (selectedFiles.length > remainingSlots) {
      toast.info(
        `Only ${remainingSlots} more image${remainingSlots === 1 ? '' : 's'} can be added (limit ${maxItems}).`
      );
    }

    const filesToUpload = selectedFiles.slice(0, remainingSlots);

    for (const file of filesToUpload) {
      const validationError = validateClientImageFile(file);
      if (validationError) {
        setError(`${file.name}: ${validationError}`);
        toast.error(`${file.name}: ${validationError}`);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
    }

    setError(null);
    setIsUploading(true);

    const newlyUploaded: ImageAsset[] = [];

    try {
      for (let i = 0; i < filesToUpload.length; i += 1) {
        const file = filesToUpload[i]!;
        setProgress(5);
        setUploadStatus(
          filesToUpload.length > 1
            ? `Uploading ${i + 1} of ${filesToUpload.length}...`
            : 'Uploading image...'
        );
        const uploaded = await uploadFileWithProgress(
          file,
          folder,
          setProgress
        );
        newlyUploaded.push(uploaded);
      }

      onChange([...value, ...newlyUploaded]);
      toast.success(
        newlyUploaded.length === 1
          ? 'Gallery image uploaded.'
          : `${newlyUploaded.length} gallery images uploaded.`
      );
    } catch (err) {
      if (newlyUploaded.length > 0) {
        onChange([...value, ...newlyUploaded]);
      }
      const msg =
        err instanceof Error ? err.message : 'Failed to upload gallery image.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsUploading(false);
      setUploadStatus('');
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleMove(index: number, direction: -1 | 1) {
    if (isBusy) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= value.length) return;

    const next = [...value];
    const [moved] = next.splice(index, 1);
    if (!moved) return;
    next.splice(targetIndex, 0, moved);
    onChange(next);
  }

  function handleRemoveAt(index: number) {
    if (isBusy) return;
    setError(null);
    // Do NOT delete from Cloudinary immediately; cleanupReplacedImages runs after form save.
    onChange(value.filter((_, idx) => idx !== index));
  }

  function handleAddDirectUrl() {
    if (isBusy || isAtLimit) return;
    const check = validateHttpsImageUrl(directUrl);
    if (!check.valid) {
      setError(check.error);
      toast.error(check.error);
      return;
    }

    setError(null);
    onChange([...value, { url: check.url, publicId: '' }]);
    setDirectUrl('');
    setShowUrlInput(false);
    toast.success('Gallery image URL added.');
  }

  return (
    <div className={cn('space-y-3', className)}>
      {name && (
        <input
          type="hidden"
          name={name}
          value={JSON.stringify(value)}
          readOnly
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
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
          <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800/90 text-slate-300 border border-slate-700/70">
            {value.length} / {maxItems}
          </span>
        </div>

        {!isAtLimit && (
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
              {showUrlInput ? 'Hide URL input' : 'Add via Direct HTTPS URL'}
            </span>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ALLOWED_IMAGE_MIME_TYPES.join(',')}
        disabled={isBusy || isAtLimit}
        onChange={(e) => void handleFiles(e.target.files)}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      {/* Thumbnail Grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {value.map((item, idx) => (
            <div
              key={`${item.publicId || item.url}-${idx}`}
              className="rounded-2xl border border-console-border bg-console-card/90 p-2.5 flex flex-col gap-2.5"
            >
              <div
                className={cn(
                  'relative overflow-hidden rounded-xl border border-slate-800 bg-[#040d21]',
                  THUMB_ASPECT_CLASSES[aspect]
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={`${label} item ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-950/85 text-white border border-white/10">
                  #{idx + 1}
                </span>
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase bg-slate-950/80 text-slate-300 border border-white/10">
                  {item.publicId ? 'Cloudinary' : 'URL'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-1.5">
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    disabled={isBusy || idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label={`Move image ${idx + 1} left`}
                    title="Move left"
                    className="h-8 w-8 rounded-lg border border-console-border bg-console-surface hover:bg-white/[0.06] text-slate-300 inline-flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || idx === value.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label={`Move image ${idx + 1} right`}
                    title="Move right"
                    className="h-8 w-8 rounded-lg border border-console-border bg-console-surface hover:bg-white/[0.06] text-slate-300 inline-flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleRemoveAt(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                  className="h-8 px-2.5 rounded-lg border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-300 inline-flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Dropzone */}
      {!isAtLimit && (
        <div
          role="button"
          tabIndex={isBusy ? -1 : 0}
          aria-labelledby={labelId}
          aria-describedby={helpText ? helpId : undefined}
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
          onDrop={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setIsDragging(false);
            if (!isBusy) void handleFiles(event.dataTransfer.files);
          }}
          className={cn(
            'rounded-2xl border-2 border-dashed p-5 flex flex-col sm:flex-row items-center justify-between gap-3 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
            isBusy
              ? 'border-slate-800 bg-console-card/50 opacity-70 cursor-not-allowed'
              : isDragging
                ? 'border-blue-500 bg-blue-500/10 cursor-copy'
                : 'border-slate-700/80 bg-console-card/60 hover:border-blue-500/60 hover:bg-console-card cursor-pointer'
          )}
        >
          {isUploading ? (
            <div
              className="w-full flex items-center justify-between gap-4"
              aria-live="polite"
            >
              <div className="flex items-center gap-2.5">
                <Loader2
                  className="w-5 h-5 text-blue-400 animate-spin shrink-0"
                  aria-hidden="true"
                />
                <span className="text-xs sm:text-sm font-medium text-white">
                  {uploadStatus} ({progress}%)
                </span>
              </div>
              <div className="w-32 h-1.5 rounded-full bg-slate-800 overflow-hidden shrink-0">
                <div
                  className="h-full bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] transition-all duration-150"
                  style={{ width: `${Math.max(progress, 8)}%` }}
                />
              </div>
            </div>
          ) : (
            <>
              <div className="text-center sm:text-left">
                <p className="text-xs sm:text-sm font-medium text-slate-200">
                  Drop gallery images here or click to add ({remainingSlots}{' '}
                  remaining)
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  JPEG, PNG, WebP, or AVIF up to {MAX_UPLOAD_SIZE_LABEL} each
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-white text-xs font-semibold shadow-md shadow-blue-600/20 shrink-0">
                <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Images</span>
              </span>
            </>
          )}
        </div>
      )}

      {showUrlInput && !isAtLimit && (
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
                handleAddDirectUrl();
              }
            }}
            placeholder="https://res.cloudinary.com/..."
            className="h-10 flex-1 rounded-xl border border-slate-800 bg-[#071430] px-3.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25"
          />
          <button
            type="button"
            disabled={isBusy || !directUrl.trim()}
            onClick={handleAddDirectUrl}
            className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Add HTTPS URL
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

