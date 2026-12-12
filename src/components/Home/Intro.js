import React, { useEffect, useMemo, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import { Container, Display, reducedMotion } from './shared';

const EYEBROW = 'Agam Lamba — Lead Designer, Design Systems at Ubank';
const TAGLINE =
  'A creative soul living on the intersection of great customer experience and delivering challenging strategic visions.';

const RADIUS = 120; // px of cursor influence
const LIFT = 0.12; // em a letter rises at full influence
const SMOOTH = 0.18; // per-frame easing toward the target
// colors.primary as rgb for interpolation
const P = [0xe2, 0x19, 0x49];

const rise = keyframes`
  from { opacity: 0; transform: translateY(0.35em); }
  to   { opacity: 1; transform: none; }
`;

const Wrap = styled.div`
  padding-top: 64px;

  @media (max-width: 809px) {
    padding-top: 32px;
  }
`;

const Eyebrow = styled.p`
  font-size: 18px;
  color: ${colors.gray};
  margin-bottom: 28px;
  animation: ${rise} 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Tagline = styled(Display)`
  font-size: clamp(38px, 4.6vw, 72px);
  max-width: 19em;
  cursor: default;

  .w {
    display: inline-block;
    white-space: nowrap;
    animation: ${rise} 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
    animation-delay: calc(0.08s + var(--i) * 0.035s);
  }
  .c {
    display: inline-block;
    will-change: transform;
  }

  @media (prefers-reduced-motion: reduce) {
    .w {
      animation: none;
    }
  }
`;

export default function Intro() {
  const h1Ref = useRef(null);
  const charRefs = useRef([]);

  // words -> chars, keeping a flat index for refs
  const words = useMemo(() => {
    let n = 0;
    return TAGLINE.split(' ').map((w) => [...w].map((ch) => ({ ch, idx: n++ })));
  }, []);

  useEffect(() => {
    const h1 = h1Ref.current;
    if (!h1 || reducedMotion() || !window.matchMedia('(hover: hover)').matches) return undefined;

    const chars = charRefs.current.filter(Boolean);
    const vals = new Float32Array(chars.length);
    let centers = [];
    let pointer = null; // {x, y} relative to h1, or null when away
    let raf = 0;
    let running = false;

    // Centers relative to the h1 (offsets ignore our own transforms).
    const measure = () => {
      centers = chars.map((el) => {
        let x = el.offsetWidth / 2;
        let y = el.offsetHeight / 2;
        let node = el;
        while (node && node !== h1) {
          x += node.offsetLeft;
          y += node.offsetTop;
          node = node.offsetParent;
        }
        // offsetParent chain ends at the nearest positioned ancestor; h1 is it.
        return [x, y];
      });
    };

    const frame = () => {
      let active = false;
      for (let i = 0; i < chars.length; i += 1) {
        let target = 0;
        if (pointer) {
          const dx = centers[i][0] - pointer.x;
          const dy = (centers[i][1] - pointer.y) * 1.4; // flatter falloff vertically
          target = Math.exp(-(dx * dx + dy * dy) / (RADIUS * RADIUS));
        }
        const v = vals[i] + (target - vals[i]) * SMOOTH;
        const settled = Math.abs(v - target) < 0.002 && target < 0.002;
        vals[i] = settled ? 0 : v;
        if (!settled) active = true;
        const k = vals[i];
        const el = chars[i];
        if (k === 0) {
          el.style.transform = '';
          el.style.color = '';
        } else {
          el.style.transform = `translateY(${(-k * LIFT).toFixed(3)}em)`;
          const r = Math.round(255 + (P[0] - 255) * k);
          const g = Math.round(255 + (P[1] - 255) * k);
          const b = Math.round(255 + (P[2] - 255) * k);
          el.style.color = `rgb(${r},${g},${b})`;
        }
      }
      if (active) raf = requestAnimationFrame(frame);
      else running = false;
    };

    const kick = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e) => {
      const r = h1.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      kick();
    };
    const onLeave = () => {
      pointer = null;
      kick();
    };

    measure();
    // Re-measure once webfonts settle and on resize.
    if (document.fonts?.ready) document.fonts.ready.then(measure);
    window.addEventListener('resize', measure);
    const zone = h1.parentElement;
    zone.addEventListener('pointermove', onMove);
    zone.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <Container as="section" aria-label="Introduction">
      <Wrap>
        <Eyebrow>{EYEBROW}</Eyebrow>
        <Tagline ref={h1Ref} style={{ position: 'relative' }} aria-label={TAGLINE}>
          {words.map((chars, wi) => (
            <React.Fragment key={wi}>
              <span className="w" style={{ '--i': wi }} aria-hidden="true">
                {chars.map(({ ch, idx }) => (
                  <span
                    key={idx}
                    className="c"
                    ref={(el) => {
                      charRefs.current[idx] = el;
                    }}
                  >
                    {ch}
                  </span>
                ))}
              </span>{' '}
            </React.Fragment>
          ))}
        </Tagline>
      </Wrap>
    </Container>
  );
}
