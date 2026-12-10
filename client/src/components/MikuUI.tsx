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

/* Exact MikuRay cookie_9 profile mask path adapted from MusicLocalWrapped MikuComponents.kt */
const COOKIE9_PATH =
  'M154.828 43.2757C156.574 41.8498 157.448 41.1369 158.245 40.5351C177.03 26.3549 202.97 26.3549 221.755 40.5351C222.552 41.1369 223.425 41.8498 225.172 43.2757C225.952 43.9121 226.342 44.2304 226.727 44.5333C235.567 51.4788 246.406 55.4148 257.652 55.7636C258.143 55.7788 258.647 55.7851 259.654 55.7976C261.911 55.8255 263.039 55.8395 264.037 55.8898C287.563 57.0742 307.435 73.7107 312.689 96.6205C312.912 97.5929 313.121 98.6991 313.541 100.912C313.728 101.899 313.822 102.393 313.922 102.872C316.219 113.862 321.986 123.828 330.377 131.308C330.743 131.635 331.125 131.963 331.888 132.618C333.599 134.087 334.454 134.821 335.187 135.5C352.445 151.495 356.95 176.983 346.215 197.903C345.76 198.791 345.208 199.773 344.104 201.737C343.611 202.613 343.364 203.052 343.132 203.483C337.812 213.375 335.809 224.708 337.418 235.82C337.488 236.304 337.569 236.8 337.732 237.792C338.096 240.014 338.278 241.125 338.402 242.115C341.318 265.436 328.347 287.851 306.647 296.992C305.726 297.379 304.67 297.778 302.559 298.574C301.617 298.93 301.146 299.107 300.69 299.289C290.241 303.455 281.406 310.852 275.48 320.395C275.221 320.811 274.964 321.243 274.449 322.108C273.297 324.043 272.721 325.011 272.178 325.849C259.387 345.584 235.011 354.436 212.498 347.521C211.543 347.228 210.477 346.856 208.347 346.112C207.396 345.78 206.921 345.614 206.455 345.461C195.767 341.951 184.233 341.951 173.545 345.461C173.079 345.614 172.603 345.78 171.652 346.112C169.522 346.856 168.457 347.228 167.502 347.521C144.989 354.436 120.613 345.584 107.822 325.849C107.279 325.011 106.703 324.043 105.55 322.108C105.036 321.243 104.779 320.811 104.52 320.395C98.5939 310.852 89.7583 303.455 79.3096 299.289C78.8539 299.107 78.3827 298.93 77.4404 298.574C75.3294 297.778 74.274 297.379 73.3529 296.992C51.6523 287.851 38.6819 265.436 41.598 242.115C41.7218 241.125 41.9039 240.014 42.2682 237.792C42.4308 236.8 42.5121 236.304 42.5822 235.82C44.1908 224.708 42.188 213.375 36.8675 203.483C36.6354 203.052 36.389 202.613 35.8962 201.737C34.7921 199.773 34.2401 198.791 33.7845 197.903C23.0499 176.983 27.5544 151.495 44.8128 135.5C45.5454 134.821 46.4007 134.087 48.1113 132.618C48.875 131.963 49.2568 131.635 49.6228 131.308C58.0134 123.828 63.7804 113.862 66.0777 102.872C66.1779 102.393 66.2715 101.899 66.4588 100.912C66.8783 98.6991 67.088 97.5928 67.311 96.6205C72.5652 73.7107 92.4369 57.0742 115.962 55.8898C116.961 55.8395 118.089 55.8255 120.346 55.7976C121.353 55.7851 121.857 55.7788 122.347 55.7636C133.594 55.4148 144.432 51.4788 153.272 44.5333C153.658 44.2304 154.048 43.9121 154.828 43.2757Z';

export const Cookie9Avatar: React.FC<{
  src?: string;
  size?: number;
  className?: string;
}> = ({ src = '/images/miku/avatar-profile.webp', size = 64, className = '' }) => (
  <svg
    viewBox="24 24 332 332"
    width={size}
    height={size}
    className={`shrink-0 ${className}`}
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <clipPath id="miku-cookie9-clip">
        <path d={COOKIE9_PATH} />
      </clipPath>
    </defs>
    <image
      href={src}
      x="24"
      y="24"
      width="332"
      height="332"
      preserveAspectRatio="xMidYMid slice"
      clipPath="url(#miku-cookie9-clip)"
    />
    <path
      d={COOKIE9_PATH}
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="12"
      strokeLinejoin="round"
    />
  </svg>
);

interface MikuBannerCardProps {
  greetingName: string;
  subtitle: string;
  onSubtitleClick?: () => void;
  rightBadge?: string;
  className?: string;
}

/**
 * MikuRay-inspired framed banner card matching MusicLocalWrapped's Home greeting banner:
 * outer 28px card with 12px inset, 19px inner rounded MikuRay artwork, cookie_9 avatar,
 * and high-contrast greeting dock.
 */
export const MikuBannerCard: React.FC<MikuBannerCardProps> = ({
  greetingName,
  subtitle,
  onSubtitleClick,
  rightBadge,
  className = ''
}) => (
  <div
    className={`min-w-0 rounded-[28px] bg-miku-card border border-miku-border p-3 ${className}`}
  >
    <div className="relative h-[164px] sm:h-[205px] rounded-[19px] overflow-hidden bg-[#0E1513]">
      <img
        src="/images/miku/banner-sheet.webp"
        alt="Ilustrasi Hatsune Miku StudyHub TI"
        width={1400}
        height={583}
        fetchPriority="high"
        className="w-full h-full object-cover object-[50%_22%]"
      />

      {/* Flat light uniform tint preserving MikuRay artwork brightness (no heavy black fade) */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(14, 21, 19, 0.16)' }}
      />

      {/* Bottom greeting bar with guaranteed WCAG AA contrast */}
      <div className="absolute inset-x-3 sm:inset-x-4 bottom-3 sm:bottom-4 flex items-end justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Cookie9Avatar size={60} className="w-14 h-14 sm:w-16 sm:h-16" />
          {onSubtitleClick ? (
            <button
              type="button"
              onClick={onSubtitleClick}
              title="Klik untuk ganti pesan acak"
              aria-label={`Halo, ${greetingName}. ${subtitle}. Klik untuk ganti pesan.`}
              className="min-w-0 min-h-[48px] text-left rounded-2xl bg-[#0E1513]/85 hover:bg-[#0E1513]/95 border border-white/15 hover:border-[#82D5C8]/60 px-3.5 py-2 transition-colors"
            >
              <div className="text-sm sm:text-base font-extrabold text-white truncate leading-tight">
                Halo, {greetingName}
              </div>
              <div className="text-xs sm:text-sm font-medium text-[#9EF2E4] truncate mt-0.5">
                {subtitle}
              </div>
            </button>
          ) : (
            <div className="min-w-0 rounded-2xl bg-[#0E1513]/85 border border-white/15 px-3.5 py-2">
              <div className="text-sm sm:text-base font-extrabold text-white truncate leading-tight">
                Halo, {greetingName}
              </div>
              <div className="text-xs sm:text-sm font-medium text-[#9EF2E4] truncate mt-0.5">
                {subtitle}
              </div>
            </div>
          )}
        </div>

        {rightBadge && (
          <span className="hidden sm:inline-flex items-center rounded-full bg-[#0E1513]/85 border border-white/15 px-3 py-1.5 text-xs font-mono font-semibold text-[#82D5C8] shrink-0">
            {rightBadge}
          </span>
        )}
      </div>
    </div>
  </div>
);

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
