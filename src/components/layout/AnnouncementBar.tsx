'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, X } from 'lucide-react';
import { useSiteSettings } from '@/providers/SettingsProvider';

function getDismissStorageKey(text: string, link: string): string {
  return `zenvisoft_announcement_dismissed:${text}:${link}`;
}

export function AnnouncementBar() {
  const { announcementEnabled, announcementText, announcementLink } =
    useSiteSettings();

  const trimmedText = announcementText.trim();
  const trimmedLink = announcementLink.trim();
  const storageKey = getDismissStorageKey(trimmedText, trimmedLink);

  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!announcementEnabled || !trimmedText) return;
    try {
      const stored = window.sessionStorage.getItem(storageKey);
      if (stored === '1') {
        setDismissed(true);
      } else {
        setDismissed(false);
      }
    } catch {
      // Ignore storage access errors (private browsing / strict privacy settings)
    }
  }, [announcementEnabled, trimmedText, storageKey]);

  if (!announcementEnabled || !trimmedText || dismissed) {
    return null;
  }

  function handleDismiss() {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(storageKey, '1');
    } catch {
      // Ignore storage errors
    }
  }

  const isInternalLink =
    trimmedLink.startsWith('/') && !trimmedLink.startsWith('//');
  const isExternalHttps = trimmedLink.startsWith('https://');

  return (
    <div
      role="region"
      aria-label="Site announcement"
      className="relative z-50 w-full bg-[#01163B] text-white border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-10 py-2 flex items-center justify-between gap-3">
        <div className="flex-1 flex items-center justify-center text-center text-xs sm:text-[13px] font-medium leading-snug">
          {isInternalLink ? (
            <Link
              href={trimmedLink}
              className="inline-flex items-center gap-1.5 text-white/95 hover:text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-xs"
            >
              <span>{trimmedText}</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 text-blue-300 shrink-0"
                aria-hidden="true"
              />
            </Link>
          ) : isExternalHttps ? (
            <a
              href={trimmedLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-white/95 hover:text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-xs"
            >
              <span>{trimmedText}</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 text-blue-300 shrink-0"
                aria-hidden="true"
              />
            </a>
          ) : (
            <span className="text-white/95">{trimmedText}</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss announcement"
          className="w-6 h-6 rounded-full inline-flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

