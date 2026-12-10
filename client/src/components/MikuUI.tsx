import React from 'react';
import { ChevronRight, AlertCircle, RotateCcw, Inbox } from 'lucide-react';

export type CardGroupPosition = 'single' | 'top' | 'middle' | 'bottom';

export function getGroupRadiusClass(position: CardGroupPosition = 'single'): string {
  switch (position) {
    case 'top':
      return 'rounded-t-[26px] rounded-b-[6px]';
    case 'middle':
      return 'rounded-[6px]';
    case 'bottom':
      return 'rounded-t-[6px] rounded-b-[26px]';
    case 'single':
    default:
      return 'rounded-[24px]';
  }
}

export function getPositionForIndex(index: number, total: number): CardGroupPosition {
  if (total <= 1) return 'single';
  if (index === 0) return 'top';
  if (index === total - 1) return 'bottom';
  return 'middle';
}

/* Exact 9-lobe scalloped MikuRay vector path adapted from MusicLocalWrapped uwu_bg_icon.xml */
const SCALLOPED_PATH =
  'M13.325 0.837c1.142-1.047 2.895-1.047 4.036 0l1.237 1.135c0.638 0.585 1.498 0.865 2.358 0.766l1.668-0.191c1.539-0.176 2.957 0.854 3.265 2.372l0.334 1.645c0.172 0.848 0.704 1.58 1.457 2.006l1.461 0.826c1.349 0.762 1.891 2.429 1.247 3.838l-0.697 1.527c-0.359 0.787-0.359 1.692 0 2.479l0.697 1.527c0.643 1.409 0.102 3.076-1.247 3.838l-1.461 0.826c-0.753 0.426-1.285 1.157-1.457 2.006l-0.334 1.645c-0.308 1.518-1.726 2.549-3.265 2.372l-1.668-0.191c-0.86-0.099-1.72 0.181-2.358 0.766l-1.237 1.135c-1.142 1.047-2.895 1.047-4.036 0l-1.237-1.135c-0.638-0.585-1.498-0.865-2.358-0.766l-1.668 0.191c-1.539 0.176-2.957-0.854-3.265-2.372l-0.334-1.645c-0.172-0.848-0.704-1.58-1.457-2.006l-1.461-0.826c-1.349-0.762-1.891-2.429-1.247-3.838l0.697-1.527c0.359-0.787 0.359-1.692 0-2.479l-0.697-1.527c-0.643-1.409-0.102-3.076 1.247-3.838l1.461-0.826c0.753-0.426 1.285-1.157 1.457-2.006l0.334-1.645c0.308-1.518 1.726-2.549 3.265-2.372l1.668 0.191c0.86 0.099 1.72-0.181 2.358-0.766l1.237-1.135z';

export type ScallopedVariant = 'primary' | 'brand' | 'container' | 'secondary' | 'chip' | 'warning';

const SCALLOPED_TONE: Record<ScallopedVariant, { fill: string; text: string }> = {
  primary: { fill: 'text-miku-primary', text: 'text-miku-on-primary' },
  brand: { fill: 'text-miku-brand', text: 'text-miku-on-primary' },
  container: { fill: 'text-miku-primary-container', text: 'text-miku-on-primary-container' },
  secondary: { fill: 'text-miku-secondary', text: 'text-miku-on-primary-container' },
  chip: { fill: 'text-miku-chip', text: 'text-miku-muted' },
  warning: { fill: 'text-miku-warning', text: 'text-miku-on-primary' }
};

interface ScallopedBadgeProps {
  variant?: ScallopedVariant;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
}

export const ScallopedBadge: React.FC<ScallopedBadgeProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children
}) => {
  const dims = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const tone = SCALLOPED_TONE[variant];

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${dims} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 31 32"
        className={`absolute inset-0 w-full h-full ${tone.fill}`}
        fill="currentColor"
        focusable="false"
      >
        <path d={SCALLOPED_PATH} />
      </svg>
      <span className={`relative z-10 flex items-center justify-center ${tone.text}`}>
        {children}
      </span>
    </span>
  );
};

interface MikuCardProps {
  groupPosition?: CardGroupPosition;
  highlighted?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const MikuCard: React.FC<MikuCardProps> = ({
  groupPosition = 'single',
  highlighted = false,
  className = '',
  children
}) => {
  const radius = getGroupRadiusClass(groupPosition);
  const borderClass = highlighted
    ? 'border-[1.5px] border-miku-brand'
    : 'border border-miku-border';

  return (
    <div className={`min-w-0 bg-miku-card text-miku-text ${radius} ${borderClass} ${className}`}>
      {children}
    </div>
  );
};

interface MikuSectionHeaderProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export const MikuSectionHeader: React.FC<MikuSectionHeaderProps> = ({
  icon,
  title,
  subtitle,
  action,
  className = ''
}) => (
  <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
    <div className="flex items-center gap-3 min-w-0">
      <span
        className="w-[38px] h-[38px] rounded-full shrink-0 inline-flex items-center justify-center"
        style={{
          background: 'linear-gradient(135deg, var(--miku-header-grad-from), var(--miku-header-grad-to))',
          color: 'var(--miku-header-icon)'
        }}
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h2 className="text-[1.15rem] sm:text-[1.25rem] font-bold tracking-tight text-miku-primary leading-snug">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-miku-muted mt-0.5 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const MikuChevronBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`w-7 h-7 rounded-full bg-miku-chip text-miku-muted inline-flex items-center justify-center shrink-0 transition-colors group-hover:bg-miku-primary-container group-hover:text-miku-on-primary-container ${className}`}
  >
    <ChevronRight size={16} />
  </span>
);

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: string;
  shortLabel?: string;
  badge?: string | number;
  icon?: React.ReactNode;
}

interface MikuSegmentedControlProps<T extends string | number> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
  compact?: boolean;
}

export function MikuSegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
  compact = false
}: MikuSegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap sm:flex-nowrap items-center gap-1.5 rounded-[28px] bg-miku-chip border border-miku-border p-1.5 ${className}`}
    >
      {options.map(opt => {
        const selected = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(opt.value)}
            className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[22px] px-3.5 sm:px-4 text-xs sm:text-sm transition-colors whitespace-nowrap ${
              compact ? 'py-2' : 'py-2.5'
            } ${
              selected
                ? 'bg-miku-primary text-miku-on-primary font-bold'
                : 'text-miku-muted hover:text-miku-text hover:bg-miku-elevated font-medium'
            }`}
          >
            {opt.icon && <span aria-hidden="true" className="shrink-0">{opt.icon}</span>}
            {opt.shortLabel ? (
              <>
                <span className="sm:hidden">{opt.shortLabel}</span>
                <span className="hidden sm:inline">{opt.label}</span>
              </>
            ) : (
              <span>{opt.label}</span>
            )}
            {opt.badge !== undefined && (
              <span
                className={`text-[11px] font-mono px-1.5 py-0.5 rounded-full ${
                  selected
                    ? 'bg-miku-on-primary/15 text-miku-on-primary'
                    : 'bg-miku-card text-miku-muted'
                }`}
              >
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface MikuStateCardProps {
  kind: 'loading' | 'empty' | 'error';
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const MikuStateCard: React.FC<MikuStateCardProps> = ({
  kind,
  title,
  description,
  actionLabel,
  onAction,
  className = ''
}) => {
  return (
    <MikuCard className={`p-6 sm:p-8 text-center ${className}`}>
      <div className="flex flex-col items-center justify-center gap-3 max-w-md mx-auto">
        {kind === 'loading' && (
          <span
            className="w-6 h-6 rounded-full border-2 border-miku-secondary border-t-miku-primary animate-spin"
            aria-hidden="true"
          />
        )}
        {kind === 'empty' && (
          <ScallopedBadge variant="chip" size="md">
            <Inbox size={18} />
          </ScallopedBadge>
        )}
        {kind === 'error' && (
          <span className="w-10 h-10 rounded-full bg-miku-error-bg text-miku-error inline-flex items-center justify-center" aria-hidden="true">
            <AlertCircle size={20} />
          </span>
        )}
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base font-semibold text-miku-text">{title}</h3>
          {description && (
            <p className="text-xs sm:text-sm text-miku-muted leading-relaxed">{description}</p>
          )}
        </div>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="mt-1 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-2xl bg-miku-primary text-miku-on-primary text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            {kind === 'error' && <RotateCcw size={14} aria-hidden="true" />}
            <span>{actionLabel}</span>
          </button>
        )}
      </div>
    </MikuCard>
  );
};
