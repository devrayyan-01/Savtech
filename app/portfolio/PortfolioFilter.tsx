'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import styles from './portfolio.module.css';

export default function PortfolioFilter({ services, active, count }: { services: string[]; active?: string; count: number }) {
  const disclosure = useRef<HTMLDetailsElement>(null);

  function close(returnFocus = false) {
    const element = disclosure.current;
    if (!element?.open) return;
    element.open = false;
    if (returnFocus) element.querySelector('summary')?.focus();
  }

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !disclosure.current?.contains(event.target)) close();
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);

  return <nav className={styles.filters} aria-label="Filter portfolio by service">
    <details ref={disclosure} onKeyDown={event => {
      if (event.key === 'Escape') close(true);
    }} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
    }}>
      <summary>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <path d="M3 7h6m4 0h8M3 17h10m4 0h4"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>
        </svg>
        {active ? `Filter · ${active}` : 'Filter'}
      </summary>
      <div className={styles.choices}>
        {[undefined, ...services].map(name => <Link key={name ?? 'all'} scroll={false} prefetch={false}
          href={name ? { pathname: '/portfolio', query: { service: name } } : '/portfolio'}
          aria-current={active === name ? 'true' : undefined}
          onNavigate={() => close(true)}>{name ?? 'All work'}</Link>)}
      </div>
    </details>
    <span className={styles.resultCount} role="status">{count} {count === 1 ? 'project' : 'projects'}</span>
  </nav>;
}
