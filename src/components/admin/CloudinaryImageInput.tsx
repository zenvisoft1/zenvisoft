'use client';

import React, { useRef, useState, useTransition } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { uploadImageAction } from '@/app/actions/upload';

interface CloudinaryImageInputProps {
  id: string;
  name: string;
  label: string;
  defaultValue?: string;
  required?: boolean;
}

export function CloudinaryImageInput({
  id,
  name,
  label,
  defaultValue = '',
  required = true,
}: CloudinaryImageInputProps) {
  const [imageUrl, setImageUrl] = useState(defaultValue);
  const [isUploading, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    startTransition(async () => {
      const data = new FormData();
      data.append('file', selectedFile);

      const res = await uploadImageAction(data);
      if (res.success && res.url) {
        setImageUrl(res.url);
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-semibold text-zinc-700">
        {label} {required && '*'}
      </label>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <input
          id={id}
          name={name}
          type="url"
          required={required}
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://res.cloudinary.com/... or click Upload"
          className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B]"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#01163B]/10 text-[#01163B] hover:bg-[#01163B] hover:text-white border border-[#01163B]/20 text-xs font-semibold transition-colors cursor-pointer shrink-0 disabled:opacity-50"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <ImagePlus className="w-4 h-4" />
              <span>Upload Media</span>
            </>
          )}
        </button>
      </div>

      {imageUrl && (
        <div className="relative w-fit mt-1">
          <img
            src={imageUrl}
            alt="Preview"
            className="h-20 w-32 rounded-xl object-cover border border-zinc-200 bg-zinc-100"
          />
          <button
            type="button"
            onClick={() => setImageUrl('')}
            aria-label="Clear image"
            className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-zinc-900 text-white flex items-center justify-center hover:bg-red-600 transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}

