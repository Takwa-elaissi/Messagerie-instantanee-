'use client';

import { useState, useRef, type ReactNode } from 'react';

interface TooltipProps {
  label: string;
  side?: 'right' | 'left' | 'top' | 'bottom';
  children: ReactNode;
  delay?: number;
}

export default function Tooltip({ label, side = 'right', children, delay = 400 }: TooltipProps) {
  const [show, setShow] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleEnter() {
    timeoutRef.current = setTimeout(() => setShow(true), delay);
  }
  function handleLeave() {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setShow(false);
  }

  const positions: Record<string, React.CSSProperties> = {
    right: { left: 'calc(100% + 10px)', top: '50%', transform: 'translateY(-50%)' },
    left: { right: 'calc(100% + 10px)', top: '50%', transform: 'translateY(-50%)' },
    top: { bottom: 'calc(100% + 8px)', left: '50%', transform: 'translateX(-50%)' },
    bottom: { top: 'calc(100% + 8px)', left: '50%', transform: 'translateX(-50%)' },
  };

  return (
    <span
      style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {children}
      {show && (
        <span
          style={{
            position: 'absolute',
            ...positions[side],
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            fontSize: 12,
            fontWeight: 500,
            padding: '6px 10px',
            borderRadius: 6,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 1000,
            boxShadow: 'var(--shadow-md)',
            border: '1px solid var(--border-faint)',
            animation: 'tooltipIn 0.15s ease-out',
          }}
        >
          {label}
        </span>
      )}
    </span>
  );
}
