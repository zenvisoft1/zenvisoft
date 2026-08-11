'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Container } from './Container';
import { Button } from '@/components/ui/Button';
import { Menu, X, ArrowUpRight } from 'lucide-react';

const NAV_LINKS = [
  { name: 'Home', href: '/' },
  { name: 'Services', href: '/services' },
  { name: 'Projects', href: '/projects' },
  { name: 'About us', href: '/about' },
  { name: 'Careers', href: '/careers' },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/90 backdrop-blur-md border-b border-zinc-200/80 py-3 shadow-xs'
          : 'bg-transparent py-5'
      }`}
    >
      <Container>
        <nav className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="group flex flex-col items-start gap-0 select-none">
            <div className="text-2xl font-black tracking-tighter text-zinc-900 flex items-center">
              we<span className="text-purple-600 group-hover:rotate-12 transition-transform duration-300">/</span>dev
            </div>
            <span className="text-[9px] font-bold tracking-[0.25em] text-zinc-400 uppercase -mt-1">
              SOFTWARE COMPANY
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-8 bg-white/80 border border-zinc-200/80 px-6 py-2 rounded-full backdrop-blur-md shadow-2xs">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-purple-600 font-semibold'
                      : 'text-zinc-600 hover:text-purple-600'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* CTA Button */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/contact">
              <Button size="md" variant="gradient" className="rounded-full shadow-purple-500/25">
                <span>Start a project</span>
                <ArrowUpRight className="w-4 h-4 ml-0.5" />
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-zinc-700 dark:text-zinc-300 hover:text-purple-600 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>
      </Container>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white px-6 py-6 transition-all duration-300">
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-base font-medium py-2 border-b border-zinc-100 ${
                  pathname === link.href
                    ? 'text-purple-600 font-bold'
                    : 'text-zinc-700'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-2">
              <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>
                <Button fullWidth variant="gradient" size="md">
                  Start a project
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
