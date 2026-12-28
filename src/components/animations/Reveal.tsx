import type { ReactNode } from 'react';
import { useScrollReveal } from '@/src/hooks/useScrollReveal';

interface RevealProps {
  children: ReactNode;
  variant?: 'up' | 'fade' | 'scale' | 'left' | 'right';
  delay?: number;
  className?: string;
}

export function Reveal({
  children,
  variant = 'up',
  delay = 0,
  className = '',
}: RevealProps) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  const variantClass =
    variant === 'fade'
      ? 'reveal-fade'
      : variant === 'scale'
      ? 'reveal-scale'
      : variant === 'left'
      ? 'reveal-left'
      : variant === 'right'
      ? 'reveal-right'
      : '';

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
      className={`reveal ${variantClass} ${isVisible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function ImageReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>({ threshold: 0.08 });

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
      className={`overflow-hidden ${className}`}
    >
      <div className={`img-reveal w-full h-full ${isVisible ? 'is-visible' : ''}`}>
        {children}
      </div>
    </div>
  );
}
