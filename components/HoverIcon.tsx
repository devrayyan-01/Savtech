/**
 * Arrow geometry adapted from Its Hover's arrow-narrow-right-icon.tsx.
 * Original Copyright 2026 itshover, Apache-2.0.
 * https://github.com/itshover/itshover/blob/master/icons/arrow-narrow-right-icon.tsx
 */
export type HoverIconName = 'right' | 'left' | 'up' | 'down' | 'upRight' | 'downRight' | 'chevronDown' | 'close' | 'check';

export default function HoverIcon({ name, className = '' }: { name: HoverIconName; className?: string }) {
  const arrow = !['chevronDown', 'close', 'check'].includes(name);
  return <svg className={'hover-icon hover-icon--' + name + (className ? ' ' + className : '')}
    xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <g className="hover-icon__shape">
      {arrow && <><path d="M5 12l14 0"/><path d="M15 16l4 -4"/><path d="M15 8l4 4"/></>}
      {name === 'chevronDown' && <path d="m6 9 6 6 6-6"/>}
      {name === 'close' && <><path d="M5 5 19 19"/><path d="M19 5 5 19"/></>}
      {name === 'check' && <path d="m5 12 4 4L19 6"/>}
    </g>
  </svg>;
}
