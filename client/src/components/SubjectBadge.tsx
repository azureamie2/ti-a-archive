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

export interface SubjectAccentStyle {
  hex: string;
  borderHex: string;
  color: string;
  bg: string;
  border: string;
  cardBorder: string;
  hoverBorder: string;
  hoverText: string;
  tabBarBorder: string;
  activeTab: string;
  selectedSwatch: string;
  focusBorder: string;
  glow: string;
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

export const SUBJECT_ACCENT_STYLES: Record<string, SubjectAccentStyle> = {
  emerald: {
    hex: '#34d399',
    borderHex: 'rgba(16, 185, 129, 0.28)',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/25',
    cardBorder: 'border-emerald-500/25',
    hoverBorder: 'hover:border-emerald-400/60',
    hoverText: 'group-hover:text-emerald-400',
    tabBarBorder: 'border-emerald-500/30',
    activeTab: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50',
    selectedSwatch: 'border-emerald-400 ring-2 ring-emerald-400/40 font-semibold',
    focusBorder: 'focus:border-emerald-400/60',
    glow: 'group-hover:border-emerald-400/50'
  },
  cyan: {
    hex: '#22d3ee',
    borderHex: 'rgba(6, 182, 212, 0.28)',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/25',
    cardBorder: 'border-cyan-500/25',
    hoverBorder: 'hover:border-cyan-400/60',
    hoverText: 'group-hover:text-cyan-400',
    tabBarBorder: 'border-cyan-500/30',
    activeTab: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50',
    selectedSwatch: 'border-cyan-400 ring-2 ring-cyan-400/40 font-semibold',
    focusBorder: 'focus:border-cyan-400/60',
    glow: 'group-hover:border-cyan-400/50'
  },
  violet: {
    hex: '#a78bfa',
    borderHex: 'rgba(139, 92, 246, 0.28)',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/25',
    cardBorder: 'border-violet-500/25',
    hoverBorder: 'hover:border-violet-400/60',
    hoverText: 'group-hover:text-violet-400',
    tabBarBorder: 'border-violet-500/30',
    activeTab: 'bg-violet-500/20 text-violet-300 border-violet-400/50',
    selectedSwatch: 'border-violet-400 ring-2 ring-violet-400/40 font-semibold',
    focusBorder: 'focus:border-violet-400/60',
    glow: 'group-hover:border-violet-400/50'
  },
  purple: {
    hex: '#a78bfa',
    borderHex: 'rgba(139, 92, 246, 0.28)',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/25',
    cardBorder: 'border-violet-500/25',
    hoverBorder: 'hover:border-violet-400/60',
    hoverText: 'group-hover:text-violet-400',
    tabBarBorder: 'border-violet-500/30',
    activeTab: 'bg-violet-500/20 text-violet-300 border-violet-400/50',
    selectedSwatch: 'border-violet-400 ring-2 ring-violet-400/40 font-semibold',
    focusBorder: 'focus:border-violet-400/60',
    glow: 'group-hover:border-violet-400/50'
  },
  amber: {
    hex: '#fbbf24',
    borderHex: 'rgba(245, 158, 11, 0.28)',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/25',
    cardBorder: 'border-amber-500/25',
    hoverBorder: 'hover:border-amber-400/60',
    hoverText: 'group-hover:text-amber-400',
    tabBarBorder: 'border-amber-500/30',
    activeTab: 'bg-amber-500/20 text-amber-300 border-amber-400/50',
    selectedSwatch: 'border-amber-400 ring-2 ring-amber-400/40 font-semibold',
    focusBorder: 'focus:border-amber-400/60',
    glow: 'group-hover:border-amber-400/50'
  },
  teal: {
    hex: '#2dd4bf',
    borderHex: 'rgba(20, 184, 166, 0.28)',
    color: 'text-teal-400',
    bg: 'bg-teal-500/10',
    border: 'border-teal-500/25',
    cardBorder: 'border-teal-500/25',
    hoverBorder: 'hover:border-teal-400/60',
    hoverText: 'group-hover:text-teal-400',
    tabBarBorder: 'border-teal-500/30',
    activeTab: 'bg-teal-500/20 text-teal-300 border-teal-400/50',
    selectedSwatch: 'border-teal-400 ring-2 ring-teal-400/40 font-semibold',
    focusBorder: 'focus:border-teal-400/60',
    glow: 'group-hover:border-teal-400/50'
  },
  rose: {
    hex: '#fb7185',
    borderHex: 'rgba(244, 63, 94, 0.28)',
    color: 'text-rose-400',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/25',
    cardBorder: 'border-rose-500/25',
    hoverBorder: 'hover:border-rose-400/60',
    hoverText: 'group-hover:text-rose-400',
    tabBarBorder: 'border-rose-500/30',
    activeTab: 'bg-rose-500/20 text-rose-300 border-rose-400/50',
    selectedSwatch: 'border-rose-400 ring-2 ring-rose-400/40 font-semibold',
    focusBorder: 'focus:border-rose-400/60',
    glow: 'group-hover:border-rose-400/50'
  },
  red: {
    hex: '#f87171',
    borderHex: 'rgba(239, 68, 68, 0.28)',
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/25',
    cardBorder: 'border-red-500/25',
    hoverBorder: 'hover:border-red-400/60',
    hoverText: 'group-hover:text-red-400',
    tabBarBorder: 'border-red-500/30',
    activeTab: 'bg-red-500/20 text-red-300 border-red-400/50',
    selectedSwatch: 'border-red-400 ring-2 ring-red-400/40 font-semibold',
    focusBorder: 'focus:border-red-400/60',
    glow: 'group-hover:border-red-400/50'
  },
  indigo: {
    hex: '#818cf8',
    borderHex: 'rgba(99, 102, 241, 0.28)',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/25',
    cardBorder: 'border-indigo-500/25',
    hoverBorder: 'hover:border-indigo-400/60',
    hoverText: 'group-hover:text-indigo-400',
    tabBarBorder: 'border-indigo-500/30',
    activeTab: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/50',
    selectedSwatch: 'border-indigo-400 ring-2 ring-indigo-400/40 font-semibold',
    focusBorder: 'focus:border-indigo-400/60',
    glow: 'group-hover:border-indigo-400/50'
  },
  blue: {
    hex: '#60a5fa',
    borderHex: 'rgba(59, 130, 246, 0.28)',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/25',
    cardBorder: 'border-blue-500/25',
    hoverBorder: 'hover:border-blue-400/60',
    hoverText: 'group-hover:text-blue-400',
    tabBarBorder: 'border-blue-500/30',
    activeTab: 'bg-blue-500/20 text-blue-300 border-blue-400/50',
    selectedSwatch: 'border-blue-400 ring-2 ring-blue-400/40 font-semibold',
    focusBorder: 'focus:border-blue-400/60',
    glow: 'group-hover:border-blue-400/50'
  },
  slate: {
    hex: '#94a3b8',
    borderHex: 'rgba(255, 255, 255, 0.14)',
    color: 'text-slate-300',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/25',
    cardBorder: 'border-white/15',
    hoverBorder: 'hover:border-slate-400/60',
    hoverText: 'group-hover:text-slate-200',
    tabBarBorder: 'border-white/15',
    activeTab: 'bg-white/15 text-slate-100 border-white/30',
    selectedSwatch: 'border-slate-300 ring-2 ring-slate-400/40 font-semibold',
    focusBorder: 'focus:border-slate-400/60',
    glow: 'group-hover:border-slate-400/50'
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
