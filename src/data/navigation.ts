export interface NavServiceItem {
  title: string;
  description: string;
  href: string;
  iconName: string;
}

export interface MainNavItem {
  label: string;
  href: string;
  hasMegaMenu?: boolean;
}

export const FALLBACK_NAV_SERVICES: NavServiceItem[] = [
  {
    title: 'Custom Web Applications',
    description: 'High-performance Next.js & cloud-native web platforms.',
    href: '/services',
    iconName: 'Globe',
  },
  {
    title: 'Mobile App Development',
    description: 'Cross-platform iOS & Android apps with native speed.',
    href: '/services',
    iconName: 'Smartphone',
  },
  {
    title: 'SaaS Product Development',
    description: 'Multi-tenant architectures, billing & role-based access.',
    href: '/services',
    iconName: 'Layers',
  },
  {
    title: 'AI & Process Automation',
    description: 'Custom AI agents, LLM integrations & workflow automation.',
    href: '/services',
    iconName: 'Cpu',
  },
  {
    title: 'UI/UX Design',
    description: 'Conversion-focused interfaces and scalable design systems.',
    href: '/services',
    iconName: 'Palette',
  },
  {
    title: 'E-commerce Development',
    description: 'Fast, headless storefronts engineered for global sales.',
    href: '/services',
    iconName: 'ShoppingBag',
  },
];

// Alias kept for backwards compatibility
export const SERVICE_MEGA_ITEMS = FALLBACK_NAV_SERVICES;
export type ServiceMegaItem = NavServiceItem;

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
