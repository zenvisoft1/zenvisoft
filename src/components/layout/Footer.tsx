import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  FacebookIcon,
  FiverrIcon,
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  UpworkIcon,
  WhatsappIcon,
  XIcon,
  YoutubeIcon,
} from '@/components/ui/SocialIcons';
import {
  FALLBACK_NAV_SERVICES,
  type NavServiceItem,
} from '@/data/navigation';
import { getPublicSettings } from '@/lib/data/settings';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { getWhatsAppLink } from '@/lib/whatsapp';
import { Container } from './Container';

export interface FooterProps {
  serviceItems?: NavServiceItem[];
}

export async function Footer({
  serviceItems = FALLBACK_NAV_SERVICES,
}: FooterProps) {
  const settings = await getPublicSettings();

  const footerServices =
    serviceItems.length > 0 ? serviceItems.slice(0, 6) : FALLBACK_NAV_SERVICES;

  const isDefaultBrandName =
    settings.companyName.trim().toLowerCase() === 'zenvisoft';

  const fullAddress = [settings.address, settings.city, settings.country]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');

  const socialItems = [
    settings.socials.linkedin
      ? {
          key: 'linkedin',
          label: `${settings.companyName} on LinkedIn (opens in a new tab)`,
          href: settings.socials.linkedin,
          Icon: LinkedinIcon,
        }
      : null,
    settings.socials.github
      ? {
          key: 'github',
          label: `${settings.companyName} on GitHub (opens in a new tab)`,
          href: settings.socials.github,
          Icon: GithubIcon,
        }
      : null,
    settings.socials.facebook
      ? {
          key: 'facebook',
          label: `${settings.companyName} on Facebook (opens in a new tab)`,
          href: settings.socials.facebook,
          Icon: FacebookIcon,
        }
      : null,
    settings.socials.instagram
      ? {
          key: 'instagram',
          label: `${settings.companyName} on Instagram (opens in a new tab)`,
          href: settings.socials.instagram,
          Icon: InstagramIcon,
        }
      : null,
    settings.socials.x
      ? {
          key: 'x',
          label: `${settings.companyName} on X (opens in a new tab)`,
          href: settings.socials.x,
          Icon: XIcon,
        }
      : null,
    settings.socials.youtube
      ? {
          key: 'youtube',
          label: `${settings.companyName} on YouTube (opens in a new tab)`,
          href: settings.socials.youtube,
          Icon: YoutubeIcon,
        }
      : null,
    settings.socials.upwork
      ? {
          key: 'upwork',
          label: `${settings.companyName} on Upwork (opens in a new tab)`,
          href: settings.socials.upwork,
          Icon: UpworkIcon,
        }
      : null,
    settings.socials.fiverr
      ? {
          key: 'fiverr',
          label: `${settings.companyName} on Fiverr (opens in a new tab)`,
          href: settings.socials.fiverr,
          Icon: FiverrIcon,
        }
      : null,
    settings.whatsappNumber
      ? {
          key: 'whatsapp',
          label: `Chat with ${settings.companyName} on WhatsApp (opens in a new tab)`,
          href: getWhatsAppLink(undefined, settings.whatsappNumber),
          Icon: WhatsappIcon,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <footer className="bg-zinc-950 text-zinc-400 pt-20 pb-12 border-t border-zinc-900 overflow-hidden relative">
      {/* Background Decorative Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#01163B]/60 blur-[120px] rounded-full pointer-events-none" />

      <Container className="relative z-10">
        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-zinc-900">
          {/* Brand Info */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <Link
              href="/"
              aria-label={`${settings.companyName} Home`}
              className="flex flex-col items-start select-none w-fit"
            >
              {settings.logoUrl ? (
                <div className="relative h-9 w-36 flex items-center">
                  <Image
                    src={settings.logoUrl}
                    alt={settings.companyName}
                    width={144}
                    height={36}
                    sizes="144px"
                    unoptimized={!isNextOptimizableImage(settings.logoUrl)}
                    className="h-9 w-auto max-w-[144px] object-contain object-left"
                  />
                </div>
              ) : (
                <>
                  <div className="text-2xl font-black tracking-tight text-white">
                    {isDefaultBrandName ? (
                      <>
                        Zenvi<span className="text-blue-400">soft</span>
                      </>
                    ) : (
                      <span>{settings.companyName}</span>
                    )}
                  </div>
                  {settings.tagline && (
                    <span className="text-[9px] font-bold tracking-[0.25em] text-zinc-500 uppercase -mt-1">
                      {settings.tagline}
                    </span>
                  )}
                </>
              )}
            </Link>

            {settings.shortDescription && (
              <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
                {settings.shortDescription}
              </p>
            )}

            {/* Dynamic Contact Details */}
            {(settings.email ||
              settings.phoneDisplay ||
              fullAddress ||
              settings.businessHours ||
              settings.timezoneNote) && (
              <div className="flex flex-col gap-2 text-xs text-zinc-400">
                {settings.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-300 hover:text-blue-400 transition-colors w-fit"
                  >
                    <Mail
                      className="w-3.5 h-3.5 text-blue-400 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{settings.email}</span>
                  </a>
                )}

                {settings.phoneDisplay && (
                  <p className="inline-flex items-center gap-2 text-zinc-300">
                    <Phone
                      className="w-3.5 h-3.5 text-zinc-500 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{settings.phoneDisplay}</span>
                  </p>
                )}

                {fullAddress && (
                  <p className="inline-flex items-start gap-2">
                    <MapPin
                      className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{fullAddress}</span>
                  </p>
                )}

                {settings.businessHours && (
                  <p className="inline-flex items-center gap-2">
                    <Clock
                      className="w-3.5 h-3.5 text-zinc-500 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{settings.businessHours}</span>
                  </p>
                )}

                {settings.timezoneNote && (
                  <p className="inline-flex items-center gap-2 text-zinc-500">
                    <Globe
                      className="w-3.5 h-3.5 text-zinc-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{settings.timezoneNote}</span>
                  </p>
                )}
              </div>
            )}

            {socialItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {socialItems.map(({ key, label, href, Icon }) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="w-9 h-9 rounded-full bg-zinc-900 hover:bg-[#01163B] hover:text-blue-300 border border-zinc-800 flex items-center justify-center text-zinc-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links Column 1 */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Services
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm">
              {footerServices.map((item) => (
                <li key={`${item.href}-${item.title}`}>
                  <Link
                    href={item.href}
                    className="hover:text-blue-400 transition-colors"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/services"
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors inline-flex items-center gap-1 pt-0.5"
                >
                  View all services &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links Column 2 */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Company
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm">
              <li>
                <Link
                  href="/about"
                  className="hover:text-blue-400 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/team"
                  className="hover:text-blue-400 transition-colors"
                >
                  Team
                </Link>
              </li>
              <li>
                <Link
                  href="/reviews"
                  className="hover:text-blue-400 transition-colors"
                >
                  Reviews
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="hover:text-blue-400 transition-colors"
                >
                  Case Studies
                </Link>
              </li>
              <li>
                <Link
                  href="/careers"
                  className="hover:text-blue-400 transition-colors"
                >
                  Careers{' '}
                  <span className="text-[10px] bg-[#01163B] text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full ml-1 font-semibold">
                    We&apos;re hiring
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-blue-400 transition-colors"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Stay Updated
            </h4>
            <p className="text-xs text-zinc-400">
              Subscribe to our tech insights &amp; product engineering
              newsletter.
            </p>
            <div className="flex flex-col gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                aria-label="Newsletter email address"
                className="bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-400"
              />
              <Button size="sm" variant="gradient" className="w-full">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs gap-4 text-zinc-500">
          {settings.footerText ? (
            <p>{settings.footerText}</p>
          ) : (
            <p>
              © <span suppressHydrationWarning>{new Date().getFullYear()}</span>{' '}
              {settings.companyName}. All rights reserved.
            </p>
          )}
          <div className="flex items-center gap-6">
            <Link href="#" className="hover:text-zinc-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-zinc-300 transition-colors">
              Terms of Service
            </Link>
            <Link href="#" className="hover:text-zinc-300 transition-colors">
              Security
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
