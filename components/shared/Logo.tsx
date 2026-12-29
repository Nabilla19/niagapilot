'use client';

import { useEffect, useState } from 'react';

interface LogoProps {
  color?: string;
  animate?: boolean;
}

const boxes = [
  { x: 16, y: 60 },
  { x: 40, y: 60 },
  { x: 64, y: 60 },
  { x: 40, y: 36 },
  { x: 64, y: 36 },
  { x: 64, y: 12 },
];

export function Logo({ color = '#0f3d2e', animate = false }: LogoProps) {
  const [shown, setShown] = useState(animate ? 0 : boxes.length);

  useEffect(() => {
    if (!animate) {
      setShown(boxes.length);
      return;
    }
    let i = 0;
    const interval = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= boxes.length) clearInterval(interval);
    }, 90);
    return () => clearInterval(interval);
  }, [animate]);

  return (
    <svg viewBox="8 4 84 84" width="40" height="40" aria-hidden="true">
      {boxes.map((b, idx) => {
        const isLast = idx === boxes.length - 1;
        const fill = isLast ? '#c8f250' : color;
        const visible = idx < shown;
        return (
          <rect
            key={idx}
            x={b.x}
            y={b.y}
            width={20}
            height={20}
            rx={6}
            fill={fill}
            style={{
              opacity: visible ? 1 : 0,
              transition: 'opacity 200ms ease',
            }}
          />
        );
      })}
    </svg>
  );
}
