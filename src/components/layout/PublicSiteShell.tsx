import React from 'react';
import {
  FALLBACK_NAV_SERVICES,
  type NavServiceItem,
} from '@/data/navigation';
import { getPublishedServices } from '@/lib/data/services';
import { AnnouncementBar } from './AnnouncementBar';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

/**
 * Server Component shell for public pages.
 * Loads published services once per request (via React cache) and passes them
 * down to Navbar (mega menu + mobile menu) and Footer, falling back to static items if empty.
 */
export async function PublicSiteShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const publishedServices = await getPublishedServices();

  const serviceItems: NavServiceItem[] =
    publishedServices.length > 0
      ? publishedServices.map((service) => ({
          title: service.title,
          description: service.shortDescription,
          href: `/services/${service.slug}`,
          iconName: service.icon,
        }))
      : FALLBACK_NAV_SERVICES;

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-900 font-sans selection:bg-[#01163B] selection:text-white">
      <AnnouncementBar />
      <Navbar serviceItems={serviceItems} />
      <main className="flex-1">{children}</main>
      <Footer serviceItems={serviceItems} />
    </div>
  );
}
