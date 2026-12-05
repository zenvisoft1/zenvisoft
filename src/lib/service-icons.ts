import {
  BarChart3,
  Blocks,
  Bot,
  Boxes,
  Brain,
  BrainCircuit,
  Briefcase,
  Cloud,
  CloudCog,
  Code,
  Code2,
  Cpu,
  Database,
  Gauge,
  GitBranch,
  Globe,
  Layers,
  Layout,
  LineChart,
  Lock,
  Monitor,
  MonitorSmartphone,
  Palette,
  PenTool,
  Rocket,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Terminal,
  Workflow,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const SERVICE_ICON_MAP: Record<string, LucideIcon> = {
  globe: Globe,
  smartphone: Smartphone,
  layers: Layers,
  cpu: Cpu,
  palette: Palette,
  shoppingbag: ShoppingBag,
  'shopping-bag': ShoppingBag,
  code: Code,
  code2: Code2,
  'code-2': Code2,
  cloud: Cloud,
  cloudcog: CloudCog,
  'cloud-cog': CloudCog,
  server: Server,
  database: Database,
  shield: Shield,
  shieldcheck: ShieldCheck,
  'shield-check': ShieldCheck,
  sparkles: Sparkles,
  bot: Bot,
  brain: Brain,
  braincircuit: BrainCircuit,
  'brain-circuit': BrainCircuit,
  workflow: Workflow,
  linechart: LineChart,
  'line-chart': LineChart,
  barchart3: BarChart3,
  'bar-chart-3': BarChart3,
  boxes: Boxes,
  blocks: Blocks,
  terminal: Terminal,
  rocket: Rocket,
  wrench: Wrench,
  settings: Settings,
  zap: Zap,
  gauge: Gauge,
  gitbranch: GitBranch,
  'git-branch': GitBranch,
  monitor: Monitor,
  monitorsmartphone: MonitorSmartphone,
  'monitor-smartphone': MonitorSmartphone,
  layout: Layout,
  pentool: PenTool,
  'pen-tool': PenTool,
  lock: Lock,
  briefcase: Briefcase,
};

/**
 * Safely maps a stored string icon name (e.g. "Globe", "Smartphone", "Cpu")
 * to a Lucide icon component, falling back to `Layers`.
 */
export function resolveServiceIcon(iconName?: string | null): LucideIcon {
  if (!iconName) return Layers;
  const key = iconName.trim().toLowerCase().replace(/\s+/g, '');
  return SERVICE_ICON_MAP[key] ?? Layers;
}

/**
 * Returns true if the URL can be optimized by Next.js built-in Image Optimization
 * (local assets or domains configured in next.config.ts remotePatterns).
 */
export function isNextOptimizableImage(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://res.cloudinary.com/') ||
    trimmed.startsWith('https://images.unsplash.com/')
  );
}

