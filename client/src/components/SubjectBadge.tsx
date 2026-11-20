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
  Sparkles,
  Layers
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface SubjectBadgeProps {
  slug: string;
  name?: string;
  iconName?: string;
  accentName?: string;
  showIcon?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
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
  Sparkles,
  Layers
};

export const SUBJECT_ACCENT_STYLES: Record<string, { color: string; bg: string; border: string; glow: string }> = {
  emerald: {
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    glow: 'group-hover:border-emerald-500/40'
  },
  cyan: {
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20',
    glow: 'group-hover:border-cyan-500/40'
  },
  violet: {
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    glow: 'group-hover:border-violet-500/40'
  },
  purple: {
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    glow: 'group-hover:border-violet-500/40'
  },
  amber: {
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    glow: 'group-hover:border-amber-500/40'
  },
  teal: {
    color: 'text-teal-400',
    bg: 'bg-teal-500/10',
    border: 'border-teal-500/20',
    glow: 'group-hover:border-teal-500/40'
  },
  rose: {
    color: 'text-rose-400',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/20',
    glow: 'group-hover:border-rose-500/40'
  },
  red: {
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    glow: 'group-hover:border-red-500/40'
  },
  indigo: {
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/20',
    glow: 'group-hover:border-indigo-500/40'
  },
  blue: {
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    glow: 'group-hover:border-blue-500/40'
  },
  slate: {
    color: 'text-slate-300',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/20',
    glow: 'group-hover:border-slate-400/40'
  }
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
  const accentKey = overrides?.accent || preset?.accent || 'slate';
  const style = SUBJECT_ACCENT_STYLES[accentKey] || SUBJECT_ACCENT_STYLES.slate;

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
    sm: 'text-xs px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-medium'
  };

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border transition-colors ${meta.bg} ${meta.border} ${meta.color} ${sizeClasses[size]} ${className}`}
    >
      {showIcon && <Icon size={iconSizes[size]} />}
      <span>{name || meta.label}</span>
    </span>
  );
};
