import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import { projects } from '../../data/projects';
import { ArrowBadge, Chevron, Container, H2, MOBILE, Section, TextLink, reducedMotion } from './shared';

const BASE_SPEED = 36; // px/s drift
const SCROLL_BOOST = 0.35; // extra px/s per px/s of page scroll
const BOOST_DECAY = 0.92; // per-frame (60fps) decay of the scroll boost
const HOVER_EASE = 0.08; // how quickly a hovered row eases to a stop / restarts
const WIDTHS = [1.55, 1.05, 1.3]; // card width:height ratios, cycled for rhythm

// Two rows of every project: in order, and rotated + reversed so the two
// rows never show the same neighbours side by side.
const half = Math.ceil(projects.length / 2);
const ROWS = [projects, [...projects.slice(half), ...projects.slice(0, half)].reverse()];

const Head = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 24px;
`;

const Rows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 56px;
  overflow: hidden;

  ${MOBILE} {
    margin-top: 32px;
    gap: 12px;
  }
`;

const RowEl = styled.div`
  --h: 315px;
  @media (max-width: 1279px) {
    --h: 288px;
  }
  ${MOBILE} {
    --h: 216px;
  }
`;

const Track = styled.ul`
  display: flex;
  gap: 16px;
  width: max-content;
  will-change: transform;

  ${MOBILE} {
    gap: 12px;
  }
`;

const Tile = styled(Link)`
  position: relative;
  display: block;
  height: var(--h);
  border-radius: 16px;
  overflow: hidden;
  background: ${colors.bgCard};
  border: 1px solid ${colors.border};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1), filter 0.4s ease;
  }

  --badge-size: 40px;
  --badge-inset: 14px;

  .name {
    position: absolute;
    left: 16px;
    bottom: 16px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 8px 14px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    font-size: 14px;
    color: ${colors.white};
    opacity: 0;
    transform: translateY(6px);
    transition: opacity 0.25s ease, transform 0.3s ease;
  }

  &:hover img,
  &:focus-visible img {
    transform: scale(1.05);
  }
  &:hover .name,
  &:focus-visible .name {
    opacity: 1;
    transform: none;
  }
  &:focus-visible {
    outline: 2px solid ${colors.primary};
    outline-offset: -2px;
  }
`;

function MarqueeRow({ items, rowRef, trackRef, dupe }) {
  return (
    <RowEl ref={rowRef}>
      <Track ref={trackRef}>
        {[...items, ...items].map((p, i) => {
          const copy = i >= items.length;
          return (
            <li key={`${p.slug}-${i}`} aria-hidden={copy || undefined}>
              <Tile
                className="has-badge"
                to={`/${p.slug}`}
                tabIndex={copy ? -1 : 0}
                style={{ width: `calc(var(--h) * ${WIDTHS[(i + dupe) % WIDTHS.length]})` }}
                draggable={false}
              >
                <img src={p.cover} alt={copy ? '' : p.title} decoding="async" />
                <span className="name">{p.title}</span>
                <ArrowBadge size={14} />
              </Tile>
            </li>
          );
        })}
      </Track>
    </RowEl>
  );
}

export default function WorkMarquee() {
  const sectionRef = useRef(null);
  const rowRefs = [useRef(null), useRef(null)];
  const trackRefs = [useRef(null), useRef(null)];

  useEffect(() => {
    const section = sectionRef.current;
    const tracks = trackRefs.map((r) => r.current);
    const rowEls = rowRefs.map((r) => r.current);
    if (!section || tracks.some((t) => !t)) return undefined;
    if (reducedMotion()) return undefined;

    const dir = [-1, 1]; // row 1 drifts left, row 2 right
    const offset = [0, 0];
    const speedMul = [1, 1]; // eases to 0 while a row is hovered
    const hovered = [false, false];
    let widths = [0, 0];
    let boost = 0;
    let lastY = window.scrollY;
    let last = 0;
    let raf = 0;
    let visible = false;

    // Loop period = distance from the first tile to the first duplicate tile.
    const measure = () => {
      widths = tracks.map((t) => {
        const n = t.children.length / 2;
        return t.children[n].offsetLeft - t.children[0].offsetLeft;
      });
      // row 2 starts mid-loop so it isn't aligned with row 1
      if (!offset[1]) offset[1] = -widths[1] / 2;
    };

    const tick = (now) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      const f = dt * 60;
      boost *= Math.pow(BOOST_DECAY, f);
      for (let i = 0; i < 2; i += 1) {
        speedMul[i] += ((hovered[i] ? 0 : 1) - speedMul[i]) * (1 - Math.pow(1 - HOVER_EASE, f));
        const v = (BASE_SPEED + boost) * speedMul[i] * dir[i];
        offset[i] += v * dt;
        const w = widths[i] || 1;
        // keep offset in (-w, 0]
        offset[i] = ((offset[i] % w) - w) % w;
        tracks[i].style.transform = `translate3d(${offset[i].toFixed(2)}px, 0, 0)`;
      }
      raf = visible ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(section);

    const onScroll = () => {
      const y = window.scrollY;
      const v = Math.abs(y - lastY) * 60; // ≈ px/s at 60fps
      lastY = y;
      boost = Math.min(Math.max(boost, v * SCROLL_BOOST), 600);
    };

    const enter = rowEls.map((_, i) => () => {
      hovered[i] = true;
    });
    const leave = rowEls.map((_, i) => () => {
      hovered[i] = false;
    });
    rowEls.forEach((el, i) => {
      el.addEventListener('pointerenter', enter[i]);
      el.addEventListener('pointerleave', leave[i]);
      el.addEventListener('focusin', enter[i]);
      el.addEventListener('focusout', leave[i]);
    });

    measure();
    // images change widths only via CSS var, but fonts/layout can shift
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll);
      rowEls.forEach((el, i) => {
        el.removeEventListener('pointerenter', enter[i]);
        el.removeEventListener('pointerleave', leave[i]);
        el.removeEventListener('focusin', enter[i]);
        el.removeEventListener('focusout', leave[i]);
      });
    };
    // refs are stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Section ref={sectionRef} aria-labelledby="work-heading">
      <Container>
        <Head>
          <H2 id="work-heading">Work</H2>
          <TextLink as={Link} to="/project">
            See all <Chevron />
          </TextLink>
        </Head>
      </Container>
      <Rows>
        {ROWS.map((items, i) => (
          <MarqueeRow key={i} items={items} rowRef={rowRefs[i]} trackRef={trackRefs[i]} dupe={i} />
        ))}
      </Rows>
    </Section>
  );
}
