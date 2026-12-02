import React from 'react';
import Link from 'next/link';
import { Container } from './Container';
import { Button } from '@/components/ui/Button';
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  WhatsappIcon,
} from '@/components/ui/SocialIcons';
import {
  FALLBACK_NAV_SERVICES,
  type NavServiceItem,
} from '@/data/navigation';
import { getWhatsAppLink } from '@/lib/whatsapp';

export interface FooterProps {
  serviceItems?: NavServiceItem[];
}

export function Footer({ serviceItems = FALLBACK_NAV_SERVICES }: FooterProps) {
  const footerServices =
    serviceItems.length > 0 ? serviceItems.slice(0, 6) : FALLBACK_NAV_SERVICES;
  return (
    <footer className="bg-zinc-950 text-zinc-400 pt-20 pb-12 border-t border-zinc-900 overflow-hidden relative">
      {/* Background Decorative Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#01163B]/60 blur-[120px] rounded-full pointer-events-none" />

      <Container className="relative z-10">
        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-zinc-900">
          {/* Brand Info */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Link href="/" className="flex flex-col items-start select-none">
              <div className="text-2xl font-black tracking-tight text-white">
                Zenvi<span className="text-blue-400">soft</span>
              </div>
              <span className="text-[9px] font-bold tracking-[0.25em] text-zinc-500 uppercase -mt-1">
                SOFTWARE COMPANY
              </span>
            </Link>
            
            <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
              Senior engineering team building SaaS, mobile, and AI products for startups and growing companies. Available worldwide.
            </p>

            <a
              href="mailto:inbox@zenvisoft.io"
              className="text-sm font-semibold text-zinc-300 hover:text-blue-400 transition-colors w-fit"
            >
              inbox@zenvisoft.io
            </a>

            <div className="flex items-center gap-3">
              <a
                href="https://web.facebook.com/zenvisoft"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-zinc-900 hover:bg-[#01163B] hover:text-blue-300 border border-zinc-800 flex items-center justify-center text-zinc-400 transition-colors"
              >
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a
                href="https://www.linkedin.com/company/zenvi-soft/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full bg-zinc-900 hover:bg-[#01163B] hover:text-blue-300 border border-zinc-800 flex items-center justify-center text-zinc-400 transition-colors"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/zenvisoft.io"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-zinc-900 hover:bg-[#01163B] hover:text-blue-300 border border-zinc-800 flex items-center justify-center text-zinc-400 transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Zenvisoft on WhatsApp (opens in a new tab)"
                className="w-9 h-9 rounded-full bg-zinc-900 hover:bg-[#01163B] hover:text-blue-300 border border-zinc-800 flex items-center justify-center text-zinc-400 transition-colors"
              >
                <WhatsappIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links Column 1 */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Services</h4>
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
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Company</h4>
            <ul className="flex flex-col gap-2.5 text-sm">
              <li><Link href="/about" className="hover:text-blue-400 transition-colors">About Us</Link></li>
              <li><Link href="/team" className="hover:text-blue-400 transition-colors">Team</Link></li>
              <li><Link href="/reviews" className="hover:text-blue-400 transition-colors">Reviews</Link></li>
              <li><Link href="/projects" className="hover:text-blue-400 transition-colors">Case Studies</Link></li>
              <li>
                <Link href="/careers" className="hover:text-blue-400 transition-colors">
                  Careers <span className="text-[10px] bg-[#01163B] text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full ml-1 font-semibold">We're hiring</span>
                </Link>
              </li>
              <li><Link href="/contact" className="hover:text-blue-400 transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Stay Updated</h4>
            <p className="text-xs text-zinc-400">Subscribe to our tech insights & product engineering newsletter.</p>
            <div className="flex flex-col gap-2">
              <input
                type="email"
                placeholder="Enter your email"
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
          <p>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> Zenvisoft Software Company. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-zinc-300 transition-colors">Security</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
