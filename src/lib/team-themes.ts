import type { AvatarTheme, TeamDepartment } from '@/types';

export const TEAM_DEPARTMENTS: readonly TeamDepartment[] = [
  'Leadership',
  'Development',
  'Design',
  'Marketing',
] as const;

export interface AvatarThemeConfig {
  value: AvatarTheme;
  label: string;
  /** Gradient class for initials avatar circles/cards */
  gradientClass: string;
  /** Subtle ring/border accent */
  ringClass: string;
  /** Text color inside the avatar */
  textClass: string;
}

/**
 * Brand-aligned UI labels mapped to the stored Mongoose enum values:
 * - lime   -> "Blue Neon"
 * - teal   -> "Teal Emerald"
 * - sand   -> "Warm Sand"
 * - violet -> "Deep Violet"
 */
export const AVATAR_THEME_OPTIONS: readonly AvatarThemeConfig[] = [
  {
    value: 'lime',
    label: 'Blue Neon',
    gradientClass: 'bg-gradient-to-br from-[#01163B] via-[#0b3b8c] to-sky-500',
    ringClass: 'ring-sky-400/40 border-sky-400/30',
    textClass: 'text-white',
  },
  {
    value: 'teal',
    label: 'Teal Emerald',
    gradientClass: 'bg-gradient-to-br from-[#022c3a] via-teal-700 to-emerald-500',
    ringClass: 'ring-teal-400/40 border-teal-400/30',
    textClass: 'text-white',
  },
  {
    value: 'sand',
    label: 'Warm Sand',
    gradientClass: 'bg-gradient-to-br from-[#1e293b] via-amber-800 to-amber-500',
    ringClass: 'ring-amber-400/40 border-amber-400/30',
    textClass: 'text-amber-50',
  },
  {
    value: 'violet',
    label: 'Deep Violet',
    gradientClass: 'bg-gradient-to-br from-[#0f172a] via-indigo-800 to-violet-600',
    ringClass: 'ring-violet-400/40 border-violet-400/30',
    textClass: 'text-white',
  },
] as const;

const THEME_LOOKUP: Record<AvatarTheme, AvatarThemeConfig> = {
  lime: AVATAR_THEME_OPTIONS[0]!,
  teal: AVATAR_THEME_OPTIONS[1]!,
  sand: AVATAR_THEME_OPTIONS[2]!,
  violet: AVATAR_THEME_OPTIONS[3]!,
};

export function getAvatarThemeConfig(theme?: AvatarTheme | null): AvatarThemeConfig {
  if (theme && theme in THEME_LOOKUP) {
    return THEME_LOOKUP[theme];
  }
  return THEME_LOOKUP.teal;
}

export function deriveTeamInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[^a-zA-Z0-9]/g, ''))
    .filter(Boolean);

  if (parts.length >= 2) {
    return parts
      .slice(0, 3)
      .map((part) => part[0]!.toUpperCase())
      .join('');
  }

  if (parts.length === 1) {
    const clean = parts[0]!.toUpperCase();
    return clean.length >= 2 ? clean.slice(0, 2) : `${clean}Z`;
  }

  return 'ZV';
}

