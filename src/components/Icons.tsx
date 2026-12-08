import React from 'react';
import { VoiceModelRow } from '../data/moniData';

export function VocalLogo({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md dark:bg-white dark:px-1.5 dark:py-0.5 select-none ${className}`}
    >
      <img
        src="/assets/aistudio/Vocal_AI_Microphone_Logo_a63e8d6d.png"
        alt="Vocal AI"
        className="h-10 w-auto object-contain scale-110 mix-blend-multiply dark:mix-blend-normal"
      />
    </span>
  );
}

export const MoniLogo = VocalLogo;

export function VoiceLogo({
  icon,
  model,
  size,
  className = 'h-5 w-5',
}: {
  icon?: VoiceModelRow['icon'];
  model?: { icon?: VoiceModelRow['icon']; logo?: string };
  size?: number;
  className?: string;
}) {
  const resolvedIcon =
    icon ??
    model?.icon ??
    (model?.logo as VoiceModelRow['icon'] | undefined) ??
    'generic';

  const sizeStyle = size ? { width: `${size}px`, height: `${size}px` } : undefined;

  switch (resolvedIcon) {
    case 'ella':
      return (
        <span
          style={sizeStyle}
          className={`grid shrink-0 place-items-center ${size ? '' : className}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            role="img"
            aria-hidden="true"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="ella-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#a99ff2" />
                <stop offset="1" stopColor="#6f5fe0" />
              </linearGradient>
            </defs>
            <g fill="url(#ella-grad)">
              <rect x="1.5" y="8.5" width="3" height="7" rx="1.5" />
              <rect x="6" y="5" width="3" height="14" rx="1.5" />
              <rect x="10.5" y="1.5" width="3" height="21" rx="1.5" />
              <rect x="15" y="6" width="3" height="12" rx="1.5" />
              <rect x="19.5" y="9" width="3" height="6" rx="1.5" />
            </g>
          </svg>
        </span>
      );
    case 'gemini':
      return (
        <span
          style={sizeStyle}
          className={`grid shrink-0 place-items-center ${size ? '' : className}`}
        >
          <svg
            fill="#4285F4"
            role="img"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-full w-full"
          >
            <path d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81" />
          </svg>
        </span>
      );
    case 'elevenlabs':
      return (
        <span
          style={sizeStyle}
          className={`grid shrink-0 place-items-center text-ink ${size ? '' : className}`}
        >
          <svg
            fill="currentColor"
            role="img"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-full w-full"
          >
            <path d="M4.6035 0v24h4.9317V0zm9.8613 0v24h4.9317V0z" />
          </svg>
        </span>
      );
    case 'meta':
      return (
        <span
          style={sizeStyle}
          className={`grid shrink-0 place-items-center ${size ? '' : className}`}
        >
          <svg
            fill="#0467DF"
            role="img"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-full w-full"
          >
            <path d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z" />
          </svg>
        </span>
      );
    case 'grok':
      return (
        <span
          style={sizeStyle}
          className={`grid shrink-0 place-items-center text-ink ${size ? '' : className}`}
        >
          <svg
            fill="currentColor"
            role="img"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-full w-full"
          >
            <path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z" />
          </svg>
        </span>
      );
    default:
      return (
        <span
          style={sizeStyle}
          className={`grid shrink-0 place-items-center text-ink ${size ? '' : className}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            role="img"
            aria-hidden="true"
            className="h-full w-full"
          >
            <path d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm0 2a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17ZM11 7v10h2V7h-2Zm-3.5 2.5v5h2v-5h-2Zm7 0v5h2v-5h-2Z" />
          </svg>
        </span>
      );
  }
}

export function getSeriesColor(
  row: { id: string; slot?: number | null },
  _idx?: number
): string {
  if (row.slot) return `var(--series-${row.slot})`;
  let t = 0;
  for (let n = 0; n < row.id.length; n++) {
    t = (31 * t + row.id.charCodeAt(n)) >>> 0;
  }
  return `var(--series-${(t % 8) + 1})`;
}
