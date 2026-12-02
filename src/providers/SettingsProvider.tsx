'use client';

import React, { createContext, useContext } from 'react';
import type { PublicSiteSettingsDTO } from '@/lib/data/settings';

const DEFAULT_PUBLIC_SETTINGS: PublicSiteSettingsDTO = {
  companyName: 'Zenvisoft',
  tagline: 'Software Company',
  shortDescription:
    'Senior engineering team building SaaS, mobile, and AI products for startups and growing companies. Available worldwide.',
  logoUrl: '',
  faviconUrl: '',
  ogImageUrl: '',
  email: '',
  whatsappNumber: '',
  phoneDisplay: '',
  address: '',
  city: '',
  country: '',
  businessHours: '',
  timezoneNote: 'We work across US, UK, EU & Middle East time zones.',
  socials: {
    linkedin: '',
    github: '',
    facebook: '',
    instagram: '',
    x: '',
    youtube: '',
    upwork: '',
    fiverr: '',
  },
  stats: {
    clientsSatisfied: null,
    projectsDelivered: null,
    yearsOfExperience: null,
    countriesServed: null,
    showStats: false,
  },
  defaultMetaTitle: '',
  defaultMetaDescription: '',
  footerText: '',
  announcementEnabled: false,
  announcementText: '',
  announcementLink: '',
};

const SettingsContext = createContext<PublicSiteSettingsDTO>(
  DEFAULT_PUBLIC_SETTINGS
);

export interface SettingsProviderProps {
  settings: PublicSiteSettingsDTO;
  children: React.ReactNode;
}

export function SettingsProvider({ settings, children }: SettingsProviderProps) {
  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSiteSettings(): PublicSiteSettingsDTO {
  return useContext(SettingsContext);
}

