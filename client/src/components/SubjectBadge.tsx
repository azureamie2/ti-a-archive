import React from 'react';
import {
  Code2,
  Database,
  Network,
  Cpu,
  TerminalSquare,
  BookOpen,
  ShieldCheck,
  Binary,
  Globe,
  Lock,
  Smartphone,
  Cloud,
  BookMarked,
  Layers
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ScallopedVariant } from './MikuUI';

interface SubjectBadgeProps {
  slug: string;
  name?: string;
  iconName?: string;
  accentName?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export interface SubjectAccentStyle {
  badgeVariant: ScallopedVariant;
  color: string;
  bg: string;
  border: string;
  cardBorder: string;
  hoverBorder: string;
  hoverText: string;
  activeTab: string;
  selectedSwatch: string;
  focusBorder: string;
}

export const SUBJECT_ICON_MAP: Record<string, LucideIcon> = {
  Code2,
  Database,
  Network,
  Cpu,
  TerminalSquare,
  Terminal: TerminalSquare,
  BookOpen,
  ShieldCheck,
  Shield: ShieldCheck,
  Binary,
  Globe,
  Lock,
  Smartphone,
  Cloud,
  BookMarked,
  Sparkles: BookMarked,
  Layers
};

/*
 * Harmonized MikuRay surface tones (R-29 palette restraint):
 * Keeps database accent keys backward-compatible while restraining the visual palette
 * to Miku teal (primary, brand, container) and matte secondary teal surfaces.
 */
const MIKU_PRIMARY_TONE: SubjectAccentStyle = {
  badgeVariant: 'primary',
  color: 'text-miku-on-primary-container',
  bg: 'bg-miku-primary-container',
  border: 'border-miku-border-strong',
  cardBorder: 'border-miku-border',
  hoverBorder: 'hover:border-miku-primary',
  hoverText: 'group-hover:text-miku-primary',
  activeTab: 'bg-miku-primary text-miku-on-primary border-miku-primary',
  selectedSwatch: 'border-miku-primary ring-2 ring-miku-primary/40 font-semibold',
  focusBorder: 'focus:border-miku-primary'
};

const MIKU_BRAND_TONE: SubjectAccentStyle = {
  badgeVariant: 'brand',
  color: 'text-miku-on-primary-container',
  bg: 'bg-miku-primary-container',
  border: 'border-miku-brand',
  cardBorder: 'border-miku-border',
  hoverBorder: 'hover:border-miku-brand',
  hoverText: 'group-hover:text-miku-primary',
  activeTab: 'bg-miku-primary text-miku-on-primary border-miku-primary',
  selectedSwatch: 'border-miku-brand ring-2 ring-miku-brand/40 font-semibold',
  focusBorder: 'focus:border-miku-brand'
};

const MIKU_CONTAINER_TONE: SubjectAccentStyle = {
  badgeVariant: 'container',
  color: 'text-miku-on-primary-container',
  bg: 'bg-miku-primary-container',
  border: 'border-miku-border',
  cardBorder: 'border-miku-border',
  hoverBorder: 'hover:border-miku-primary',
  hoverText: 'group-hover:text-miku-primary',
  activeTab: 'bg-miku-primary text-miku-on-primary border-miku-primary',
  selectedSwatch: 'border-miku-primary ring-2 ring-miku-primary/40 font-semibold',
  focusBorder: 'focus:border-miku-primary'
};

const MIKU_SECONDARY_TONE: SubjectAccentStyle = {
  badgeVariant: 'secondary',
  color: 'text-miku-text',
  bg: 'bg-miku-chip',
  border: 'border-miku-border',
  cardBorder: 'border-miku-border',
  hoverBorder: 'hover:border-miku-primary',
  hoverText: 'group-hover:text-miku-primary',
  activeTab: 'bg-miku-primary text-miku-on-primary border-miku-primary',
  selectedSwatch: 'border-miku-primary ring-2 ring-miku-primary/40 font-semibold',
  focusBorder: 'focus:border-miku-primary'
};

export const SUBJECT_ACCENT_STYLES: Record<string, SubjectAccentStyle> = {
  emerald: MIKU_PRIMARY_TONE,
  teal: MIKU_BRAND_TONE,
  cyan: MIKU_BRAND_TONE,
  indigo: MIKU_CONTAINER_TONE,
  blue: MIKU_CONTAINER_TONE,
  violet: MIKU_SECONDARY_TONE,
  purple: MIKU_SECONDARY_TONE,
  amber: MIKU_SECONDARY_TONE,
  rose: MIKU_CONTAINER_TONE,
  red: MIKU_SECONDARY_TONE,
  slate: MIKU_SECONDARY_TONE
};

const SLUG_DEFAULTS: Record<string, { label: string; fullName: string; icon: string; accent: string }> = {
  alpro: { label: 'Alpro', fullName: 'Algoritma dan Pemrograman', icon: 'Code2', accent: 'emerald' },
  basdat: { label: 'Basdat', fullName: 'Basis Data', icon: 'Database', accent: 'cyan' },
  psi: { label: 'PSI', fullName: 'Pengantar Sistem Informasi', icon: 'Network', accent: 'violet' },
  arsikom: { label: 'Arsikom', fullName: 'Arsitektur Komputer', icon: 'Cpu', accent: 'amber' },
  ketkom: { label: 'Ketkom', fullName: 'Keterampilan Komputer', icon: 'TerminalSquare', accent: 'teal' },
  bindo: { label: 'B. Indo', fullName: 'Bahasa Indonesia', icon: 'BookOpen', accent: 'rose' },
  pancasila: { label: 'Pancasila', fullName: 'Pancasila', icon: 'ShieldCheck', accent: 'red' },
  matdas: { label: 'Matdas', fullName: 'Matematika Dasar', icon: 'Binary', accent: 'indigo' }
};

export function getSubjectMeta(slug: string, overrides?: { icon?: string; accent?: string; name?: string }) {
  const preset = SLUG_DEFAULTS[slug];
  const iconKey = overrides?.icon || preset?.icon || 'BookOpen';
  const accentKey = overrides?.accent || preset?.accent || 'emerald';
  const style = SUBJECT_ACCENT_STYLES[accentKey] || MIKU_PRIMARY_TONE;

  return {
    label: preset?.label || (overrides?.name ? overrides.name.split(' ')[0] : slug.toUpperCase()),
    fullName: overrides?.name || preset?.fullName || slug,
    icon: SUBJECT_ICON_MAP[iconKey] || BookOpen,
    ...style
  };
}

export const SubjectBadge: React.FC<SubjectBadgeProps> = ({
  slug,
  name,
  iconName,
  accentName,
  showIcon = true,
  size = 'md',
  className = ''
}) => {
  const meta = getSubjectMeta(slug, { icon: iconName, accent: accentName, name });
  const Icon = meta.icon;

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-1 gap-1.5',
    md: 'text-xs px-3 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-semibold'
  };

  const iconSizes = {
    sm: 13,
    md: 14,
    lg: 16
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${meta.bg} ${meta.border} ${meta.color} ${sizeClasses[size]} ${className}`}
    >
      {showIcon && <Icon size={iconSizes[size]} aria-hidden="true" />}
      <span>{name || meta.label}</span>
    </span>
  );
};
