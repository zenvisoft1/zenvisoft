import type { LucideIcon } from 'lucide-react';
import {
  Cpu,
  Globe,
  Layers,
  Palette,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';

export interface ServiceMegaItem {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

export interface MainNavItem {
  label: string;
  href: string;
  hasMegaMenu?: boolean;
}

export const SERVICE_MEGA_ITEMS: ServiceMegaItem[] = [
  {
    title: 'Custom Web Applications',
    description: 'High-performance Next.js & cloud-native web platforms.',
    href: '/services#web-dev',
    icon: Globe,
  },
  {
    title: 'Mobile App Development',
    description: 'Cross-platform iOS & Android apps with native speed.',
    href: '/services#mobile-app',
    icon: Smartphone,
  },
  {
    title: 'SaaS Product Development',
    description: 'Multi-tenant architectures, billing & role-based access.',
    href: '/services#saas',
    icon: Layers,
  },
  {
    title: 'AI & Process Automation',
    description: 'Custom AI agents, LLM integrations & workflow automation.',
    href: '/services#ai-automation',
    icon: Cpu,
  },
  {
    title: 'UI/UX Design',
    description: 'Conversion-focused interfaces and scalable design systems.',
    href: '/services#ux-ui',
    icon: Palette,
  },
  {
    title: 'E-commerce Development',
    description: 'Fast, headless storefronts engineered for global sales.',
    href: '/services#ecommerce',
    icon: ShoppingBag,
  },
];

export const MAIN_NAV_ITEMS: MainNavItem[] = [
  { label: 'Services', href: '/services', hasMegaMenu: true },
  { label: 'Case Studies', href: '/projects' },
  { label: 'Industries', href: '/industries' },
  { label: 'About', href: '/about' },
  { label: 'Careers', href: '/careers' },
];

export const MEGA_PROMO_CARD = {
  heading: 'Not sure where to start?',
  subtext:
    'Share your goals with our engineering lead for a tailored roadmap and architecture review.',
  ctaLabel: 'Talk to an expert',
  ctaHref: '/contact',
};
