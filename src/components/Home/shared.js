import { useEffect, useRef, useState } from 'react';
import styled, { css } from 'styled-components';
import colors from '../../assets/styles/variables/colors';

/* Layout + type primitives for the homepage. Deliberately small: every colour
   comes from colors.js; the only new values here are the layout rhythm. */

export const GUTTER = 40; // desktop side gutter
export const GUTTER_MOBILE = 20;
export const GRID_GAP = 40;
export const MAX_WIDTH = 1400;
export const MOBILE = '@media (max-width: 809px)';

export const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const Container = styled.div`
  width: 100%;
  /* content is MAX_WIDTH; gutters sit outside it so edges align with the header */
  max-width: ${MAX_WIDTH + GUTTER * 2}px;
  margin: 0 auto;
  padding: 0 ${GUTTER}px;

  ${MOBILE} {
    padding: 0 ${GUTTER_MOBILE}px;
  }
`;

/* 6-column grid: sidebar spans 2, main spans 4 (stacks on mobile). */
export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  column-gap: ${GRID_GAP}px;

  ${MOBILE} {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 40px;
  }
`;

export const Sidebar = styled.div`
  grid-column: span 2;
  ${MOBILE} {
    grid-column: auto;
  }
`;

export const Main = styled.div`
  grid-column: span 4;
  min-width: 0;
  ${MOBILE} {
    grid-column: auto;
  }
`;

/* Vertical rhythm between sections. */
export const Section = styled.section`
  margin-top: 160px;

  @media (max-width: 1279px) {
    margin-top: 112px;
  }
  ${MOBILE} {
    margin-top: 80px;
  }
`;

const display = css`
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.05;
  color: ${colors.white};
`;

export const Display = styled.h1`
  ${display};
  font-size: clamp(44px, 6.6vw, 96px);
`;

export const H2 = styled.h2`
  ${display};
  font-size: clamp(34px, 3.4vw, 48px);
  line-height: 1.15;
`;

export const BodyLarge = styled.p`
  font-size: clamp(19px, 1.8vw, 26px);
  line-height: 1.4;
  letter-spacing: -0.01em;
  color: ${colors.offWhite};
`;

/* Muted text link with a chevron that nudges on hover. */
export const TextLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 18px;
  color: ${colors.gray};
  transition: color 0.2s ease;

  svg {
    transition: transform 0.25s ease;
  }

  &:hover,
  &:focus-visible {
    color: ${colors.white};
  }
  &:hover svg,
  &:focus-visible svg {
    transform: translateX(3px);
  }
  &:focus-visible {
    outline: 2px solid ${colors.primary};
    outline-offset: 4px;
    border-radius: 4px;
  }
`;

/* Fade-up reveal driven by useInView. */
export const Reveal = styled.div`
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: ${({ $delay = 0 }) => $delay}s;

  &.in {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    opacity: 1;
    transform: none;
    transition: none;
  }
`;

/** True once the element has entered the viewport (one-shot). */
export function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

export function Chevron({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* White arrow badge for image cards. Hidden at rest; on hover of the closest
   `.has-badge` ancestor it springs in at the top-right corner, and the arrow
   loops out to the top-right while a fresh one slides in from bottom-left. */
const BADGE_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)'; // slight overshoot
const SLIDE_EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';

const BadgeEl = styled.span`
  position: absolute;
  top: var(--badge-inset, 20px);
  right: var(--badge-inset, 20px);
  z-index: 2;
  width: var(--badge-size, 48px);
  height: var(--badge-size, 48px);
  border-radius: 50%;
  background: ${colors.white};
  color: ${colors.bg};
  overflow: hidden;
  pointer-events: none;
  opacity: 0;
  transform: translate(-6px, 6px) scale(0.5) rotate(-45deg);
  transition: opacity 0.25s ease, transform 0.55s ${BADGE_EASE};

  i {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    transition: transform 0.5s ${SLIDE_EASE};
  }
  i + i {
    transform: translate(-100%, 100%);
  }

  .has-badge:hover &,
  .has-badge:focus-visible & {
    opacity: 1;
    transform: none;
  }
  .has-badge:hover & i:first-child,
  .has-badge:focus-visible & i:first-child {
    transform: translate(100%, -100%);
    transition-delay: 0.18s;
  }
  .has-badge:hover & i + i,
  .has-badge:focus-visible & i + i {
    transform: none;
    transition-delay: 0.18s;
  }

  /* touch screens have no hover: keep it visible */
  @media (hover: none) {
    opacity: 1;
    transform: none;
  }
  @media (prefers-reduced-motion: reduce) {
    transition: opacity 0.2s ease;
    transform: none;
    i,
    i + i {
      transition: none;
    }
  }
`;

function ArrowSvg({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4.5 11.5L11.5 4.5M5.5 4.5H11.5V10.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowBadge({ size = 18 }) {
  return (
    <BadgeEl aria-hidden="true">
      <i>
        <ArrowSvg size={size} />
      </i>
      <i>
        <ArrowSvg size={size} />
      </i>
    </BadgeEl>
  );
}
