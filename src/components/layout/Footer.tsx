import React from 'react';
import Link from 'next/link';
import { Container } from './Container';
import { Button } from '@/components/ui/Button';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { GithubIcon, LinkedinIcon, TwitterIcon } from '@/components/ui/SocialIcons';

export function Footer() {
  return (
    <footer className="bg-zinc-950 text-zinc-400 pt-20 pb-12 border-t border-zinc-900 overflow-hidden relative">
      {/* Background Decorative Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />

      <Container className="relative z-10">
        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-zinc-900">
          {/* Brand Info */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Link href="/" className="flex flex-col items-start select-none">
              <div className="text-2xl font-black tracking-tighter text-white">
                we<span className="text-purple-500">/</span>dev
              </div>
              <span className="text-[9px] font-bold tracking-[0.25em] text-zinc-500 uppercase -mt-1">
                SOFTWARE COMPANY
              </span>
            </Link>
            
            <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
              We engineer scalable digital products, high-performance web applications, and AI systems for ambitious tech leaders & fast-growing startups.
            </p>

            <div className="flex items-center gap-3">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-zinc-900 hover:bg-purple-600/20 hover:text-purple-400 border border-zinc-800 flex items-center justify-center text-zinc-400 transition-colors"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-zinc-900 hover:bg-purple-600/20 hover:text-purple-400 border border-zinc-800 flex items-center justify-center text-zinc-400 transition-colors"
              >
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-zinc-900 hover:bg-purple-600/20 hover:text-purple-400 border border-zinc-800 flex items-center justify-center text-zinc-400 transition-colors"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links Column 1 */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Services</h4>
            <ul className="flex flex-col gap-2.5 text-sm">
              <li><Link href="/services" className="hover:text-purple-400 transition-colors">Web App Development</Link></li>
              <li><Link href="/services" className="hover:text-purple-400 transition-colors">Mobile Engineering</Link></li>
              <li><Link href="/services" className="hover:text-purple-400 transition-colors">AI & Machine Learning</Link></li>
              <li><Link href="/services" className="hover:text-purple-400 transition-colors">Cloud & DevOps</Link></li>
              <li><Link href="/services" className="hover:text-purple-400 transition-colors">UI/UX Product Design</Link></li>
            </ul>
          </div>

          {/* Quick Links Column 2 */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Company</h4>
            <ul className="flex flex-col gap-2.5 text-sm">
              <li><Link href="/about" className="hover:text-purple-400 transition-colors">About Us</Link></li>
              <li><Link href="/projects" className="hover:text-purple-400 transition-colors">Our Work</Link></li>
              <li><Link href="/careers" className="hover:text-purple-400 transition-colors">Careers <span className="text-[10px] bg-purple-900/60 text-purple-300 px-2 py-0.5 rounded-full ml-1 font-semibold">We're hiring</span></Link></li>
              <li><Link href="/contact" className="hover:text-purple-400 transition-colors">Contact Us</Link></li>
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
                className="bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-purple-500"
              />
              <Button size="sm" variant="gradient" className="w-full">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs gap-4 text-zinc-500">
          <p>© {new Date().getFullYear()} we/dev Software Company. All rights reserved.</p>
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
