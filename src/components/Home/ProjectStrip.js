import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import { featuredProjects } from '../../data/projects';
import { Chevron, GRID_GAP, GUTTER, GUTTER_MOBILE, MOBILE, reducedMotion } from './shared';

const PARALLAX = 0.12; // image drift relative to card travel
const DRAG_THRESHOLD = 6; // px before a press counts as a drag (and not a click)

const Strip = styled.section`
  --card-w: min(calc((100vw - ${GUTTER * 2}px) * 0.9), 135vh);
  margin-top: 80px;

  ${MOBILE} {
    --card-w: calc(100vw - ${GUTTER_MOBILE * 2}px);
    margin-top: 48px;
  }
`;

const Viewport = styled.div`
  position: relative; /* makes card offsetLeft scroll-content coordinates */
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: ${GUTTER}px;
  scrollbar-width: none;
  cursor: grab;
  &::-webkit-scrollbar {
    display: none;
  }
  &.dragging {
    cursor: grabbing;
    scroll-snap-type: none;
    user-select: none;
  }
  &:focus-visible {
    outline: 2px solid ${colors.primary};
    outline-offset: -2px;
  }

  ${MOBILE} {
    scroll-padding-inline: ${GUTTER_MOBILE}px;
    cursor: auto;
  }
`;

const Track = styled.ul`
  display: flex;
  gap: ${GRID_GAP}px;
  width: max-content;
  padding: 0 ${GUTTER}px;

  ${MOBILE} {
    gap: 16px;
    padding: 0 ${GUTTER_MOBILE}px;
  }
`;

const Card = styled.li`
  width: var(--card-w);
  scroll-snap-align: center;
  &:first-child {
    scroll-snap-align: start;
  }
  &:last-child {
    scroll-snap-align: end;
  }
`;

const CardLink = styled(Link)`
  position: relative;
  display: block;
  aspect-ratio: 3 / 2;
  border-radius: 20px;
  overflow: hidden;
  background: ${colors.bgCard};
  border: 1px solid ${colors.border};
  -webkit-user-drag: none;

  ${MOBILE} {
    aspect-ratio: 4 / 5;
    border-radius: 16px;
  }

  &:focus-visible {
    outline: 2px solid ${colors.primary};
    outline-offset: 3px;
  }
`;

const Media = styled.div`
  position: absolute;
  inset: 0 -8%;
  background-size: cover;
  background-position: center;
  will-change: transform;

  /* inner layer handles hover zoom so it doesn't fight the parallax */
  > div {
    position: absolute;
    inset: 0;
    background: inherit;
    transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
  }
  ${CardLink}:hover & > div {
    transform: scale(1.04);
  }
`;

const Shade = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 35%, rgba(0, 0, 0, 0.55) 65%, rgba(0, 0, 0, 0.9) 100%);
`;

const Caption = styled.div`
  position: absolute;
  left: 32px;
  right: 32px;
  bottom: 32px;

  ${MOBILE} {
    left: 20px;
    right: 20px;
    bottom: 20px;
  }
`;

const Title = styled.h3`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: clamp(26px, 2.4vw, 34px);
  font-weight: 500;
  letter-spacing: -0.02em;
  color: ${colors.white};

  svg {
    opacity: 0;
    transform: translateX(-6px);
    transition: opacity 0.25s ease, transform 0.35s ease;
  }
  ${CardLink}:hover & svg,
  ${CardLink}:focus-visible & svg {
    opacity: 1;
    transform: none;
  }
`;

const Desc = styled.p`
  margin-top: 6px;
  font-size: clamp(16px, 1.4vw, 20px);
  color: ${colors.grayLight};
`;

const Pills = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;

  li {
    padding: 7px 14px;
    border: 1px solid rgba(255, 255, 255, 0.32);
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${colors.offWhite};
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 24px;
  padding: 0 ${GUTTER}px;

  ${MOBILE} {
    padding: 0 ${GUTTER_MOBILE}px;
  }
`;

const Count = styled.p`
  font-size: 15px;
  font-variant-numeric: tabular-nums;
  color: ${colors.gray};

  strong {
    font-weight: 500;
    color: ${colors.white};
  }
`;

const Arrow = styled.button`
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid ${colors.borderLight};
  color: ${colors.white};
  display: grid;
  place-items: center;
  transition: background 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;

  &:hover:not(:disabled) {
    background: ${colors.bgCardHover};
    border-color: ${colors.grayDark};
  }
  &:disabled {
    opacity: 0.3;
    cursor: default;
  }
  &:focus-visible {
    outline: 2px solid ${colors.primary};
    outline-offset: 3px;
  }
  &.prev svg {
    transform: rotate(180deg);
  }
`;

const pad = (n) => String(n).padStart(2, '0');

export default function ProjectStrip() {
  const vpRef = useRef(null);
  const cardRefs = useRef([]);
  const mediaRefs = useRef([]);
  const dragRef = useRef(null); // {x, left, moved}
  const [active, setActive] = useState(0);
  const N = featuredProjects.length;

  // Parallax + active index, recomputed on horizontal scroll.
  useEffect(() => {
    const vp = vpRef.current;
    if (!vp) return undefined;
    const still = reducedMotion();
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = vp.scrollLeft + vp.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const center = card.offsetLeft + card.offsetWidth / 2;
        const d = center - mid;
        if (Math.abs(d) < bestD) {
          bestD = Math.abs(d);
          best = i;
        }
        const m = mediaRefs.current[i];
        if (m && !still) {
          const shift = Math.max(-1, Math.min(1, d / card.offsetWidth)) * PARALLAX * 100;
          m.style.transform = `translate3d(${(-shift).toFixed(2)}%, 0, 0)`;
        }
      });
      // the last card can't reach centre; treat scroll-end as the last card
      if (vp.scrollLeft + vp.clientWidth >= vp.scrollWidth - 4) best = N - 1;
      setActive(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    vp.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      vp.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [N]);

  const go = useCallback((i) => {
    const vp = vpRef.current;
    const card = cardRefs.current[i];
    if (!vp || !card) return;
    const left = card.offsetLeft - (vp.clientWidth - card.offsetWidth) / 2;
    vp.scrollTo({ left, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, []);

  // Mouse drag-to-scroll (touch already scrolls natively).
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragRef.current = { x: e.clientX, left: vpRef.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > DRAG_THRESHOLD) {
      d.moved = true;
      vpRef.current.classList.add('dragging');
    }
    if (d.moved) vpRef.current.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const d = dragRef.current;
    if (!d) return;
    const vp = vpRef.current;
    if (d.moved) {
      // release snap, then glide to the nearest card
      vp.classList.remove('dragging');
      const mid = vp.scrollLeft + vp.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      cardRefs.current.forEach((c, i) => {
        const dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (dd < bestD) {
          bestD = dd;
          best = i;
        }
      });
      go(best);
      // swallow the click that follows a drag
      setTimeout(() => {
        dragRef.current = null;
      }, 0);
    } else {
      dragRef.current = null;
    }
  };
  const onClickCapture = (e) => {
    if (dragRef.current?.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(Math.min(active + 1, N - 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(Math.max(active - 1, 0));
    }
  };

  return (
    <Strip aria-roledescription="carousel" aria-label="Featured projects">
      <Viewport
        ref={vpRef}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onKeyDown={onKeyDown}
        onDragStart={(e) => e.preventDefault()}
      >
        <Track>
          {featuredProjects.map((p, i) => (
            <Card
              key={p.slug}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${N}`}
            >
              <CardLink to={`/${p.slug}`} draggable={false}>
                <Media
                  ref={(el) => {
                    mediaRefs.current[i] = el;
                  }}
                  style={{ backgroundImage: `url(${p.featuredCover || p.cover})` }}
                >
                  <div />
                </Media>
                <Shade />
                <Caption>
                  <Title>
                    {p.title}
                    <Chevron size={20} />
                  </Title>
                  <Desc>{p.desc}</Desc>
                  {p.meta?.length > 0 && (
                    <Pills>
                      {p.meta.map((m) => (
                        <li key={m.label}>{m.value}</li>
                      ))}
                    </Pills>
                  )}
                </Caption>
              </CardLink>
            </Card>
          ))}
        </Track>
      </Viewport>
      <Controls>
        <Count aria-live="polite">
          <strong>{pad(active + 1)}</strong> / {pad(N)}
        </Count>
        <Arrow
          type="button"
          className="prev"
          aria-label="Previous project"
          disabled={active === 0}
          onClick={() => go(active - 1)}
        >
          <Chevron size={16} />
        </Arrow>
        <Arrow
          type="button"
          aria-label="Next project"
          disabled={active === N - 1}
          onClick={() => go(active + 1)}
        >
          <Chevron size={16} />
        </Arrow>
      </Controls>
    </Strip>
  );
}
