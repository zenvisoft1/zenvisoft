'use client';

/**
 * TEMPORARY TEST HARNESS — DELETE THIS FILE AND ROUTE BEFORE PRODUCTION DEPLOYMENT.
 */

import React, { useState, useTransition } from 'react';
import Image from 'next/image';
import { Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { deleteMedia } from '@/app/actions/media';
import {
  ImageListUploader,
  ImageUploader,
  type ImageUploaderAspect,
} from '@/components/dashboard';
import {
  ALLOWED_UPLOAD_FOLDERS,
  type UploadFolder,
} from '@/lib/media-constants';
import type { ImageAsset } from '@/types';

export function MediaTestPlayground() {
  const [folder, setFolder] = useState<UploadFolder>('services');
  const [aspect, setAspect] = useState<ImageUploaderAspect>('video');
  const [singleImage, setSingleImage] = useState<ImageAsset | null>(null);
  const [galleryImages, setGalleryImages] = useState<ImageAsset[]>([]);
  const [isDeletingCloud, startDeleteTransition] = useTransition();

  function handleCloudDeleteTest() {
    if (!singleImage?.publicId) return;
    const publicIdToDelete = singleImage.publicId;

    startDeleteTransition(async () => {
      const res = await deleteMedia(publicIdToDelete);
      if (res.success) {
        setSingleImage(null);
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    });
  }

  const canRenderNextImage =
    Boolean(singleImage?.url) &&
    (singleImage!.url.startsWith('https://res.cloudinary.com/') ||
      singleImage!.url.startsWith('https://images.unsplash.com/'));

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="rounded-2xl border border-console-border bg-console-card/80 p-5 flex flex-wrap items-center gap-5">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="test-folder-select"
            className="text-xs font-semibold text-slate-300"
          >
            Target Upload Folder
          </label>
          <select
            id="test-folder-select"
            value={folder}
            onChange={(e) => setFolder(e.target.value as UploadFolder)}
            className="h-10 rounded-xl border border-slate-800 bg-[#071430] px-3.5 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
          >
            {ALLOWED_UPLOAD_FOLDERS.map((f) => (
              <option key={f} value={f}>
                zenvisoft/{f}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="test-aspect-select"
            className="text-xs font-semibold text-slate-300"
          >
            Preview Aspect Ratio
          </label>
          <select
            id="test-aspect-select"
            value={aspect}
            onChange={(e) =>
              setAspect(e.target.value as ImageUploaderAspect)
            }
            className="h-10 rounded-xl border border-slate-800 bg-[#071430] px-3.5 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
          >
            <option value="video">video (16:9)</option>
            <option value="square">square (1:1)</option>
            <option value="wide">wide (21:9)</option>
          </select>
        </div>

        {singleImage?.publicId && (
          <div className="sm:ml-auto pt-4 sm:pt-0">
            <button
              type="button"
              disabled={isDeletingCloud}
              onClick={handleCloudDeleteTest}
              className="h-10 px-4 rounded-xl border border-rose-500/30 bg-rose-500/15 hover:bg-rose-500/25 text-xs font-semibold text-rose-200 inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer transition-colors"
            >
              {isDeletingCloud ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Test deleteMedia() Action</span>
            </button>
          </div>
        )}
      </div>

      {/* Uploaders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-console-border bg-console-card/80 p-6 space-y-5">
          <ImageUploader
            label="Single Image Uploader"
            name="singleImage"
            folder={folder}
            aspect={aspect}
            required
            value={singleImage}
            onChange={setSingleImage}
            helpText="Tests drag & drop, file validation, progress bar, direct HTTPS URL, and deferred Remove."
          />

          {canRenderNextImage && singleImage && (
            <div className="pt-4 border-t border-console-border space-y-2">
              <p className="text-xs font-semibold text-slate-300">
                Verified `next/image` Optimization Preview:
              </p>
              <div className="relative aspect-video w-full max-w-xs overflow-hidden rounded-xl border border-slate-800">
                <Image
                  src={singleImage.url}
                  alt="Next.js optimized Cloudinary preview"
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-console-border bg-console-card/80 p-6">
          <ImageListUploader
            label="Gallery ImageListUploader"
            name="galleryImages"
            folder={folder}
            aspect={aspect}
            maxItems={6}
            value={galleryImages}
            onChange={setGalleryImages}
            helpText="Tests multi-image upload, max items cap (6), left/right reordering, and deferred removal."
          />
        </div>
      </div>

      {/* Returned JSON Inspector */}
      <div className="rounded-2xl border border-console-border bg-console-card/90 p-6 space-y-3">
        <h2 className="text-sm font-bold text-white">
          Live Returned JSON Payload
        </h2>
        <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#020817] p-4 text-xs text-blue-200 leading-relaxed">
          {JSON.stringify(
            {
              folder: `zenvisoft/${folder}`,
              singleImage,
              galleryImages,
            },
            null,
            2
          )}
        </pre>
      </div>
    </div>
  );
}

