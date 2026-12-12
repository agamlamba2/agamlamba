import React, { useEffect, useMemo, useRef } from 'react';
import styled from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import { reducedMotion } from './shared';

/* "Already seen enough?" (nathandodesign.webflow.io style).
   1. Entrance: as the section scrolls up, a small square appears mid-screen
      and grows while spinning until it covers the viewport.
   2. The section pins on an empty screen; scrolling slides the line in from
      off the right edge. Letters start scattered (random lift + tilt) and
      spring into line with an elastic ease as they travel left, finishing
      with the last word against the right edge. */

const TEXT = 'Already seen enough? Let’s get to work.';

const START = 0.9; // a letter starts settling when its left edge is at 90% of the width…
const END = 0.1; // …and is settled by 10% (or by its final resting spot)
const MAX_Y = 200; // ± yPercent scatter
const MAX_ROT = 30; // ± degrees scatter
const SMOOTH = 0.14; // per-frame scrub smoothing
const SQUARE_START = 0.04; // square size at first sight (fraction of its final size)
const SQUARE_SPIN = 150; // degrees turned while growing

// gsap elastic.out(1.2, 1)
const AMP = 1.2;
const PERIOD = 1;
const P3 = (PERIOD / (2 * Math.PI)) * Math.asin(1 / AMP);
const elasticOut = (t) =>
  t <= 0 ? 0 : t >= 1 ? 1 : AMP * 2 ** (-10 * t) * Math.sin(((t - P3) * 2 * Math.PI) / PERIOD) + 1;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const clamp01 = (v) => Math.max(0, Math.min(v, 1));

// Deterministic pseudo-random so the scatter is identical on every visit.
const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const Section = styled.section`
  position: relative;
  z-index: 2; /* the entrance square paints over the section above */
  background: ${colors.bgCard};
  margin-top: 160px;

  @media (max-width: 1279px) {
    margin-top: 112px;
  }
  @media (max-width: 809px) {
    margin-top: 80px;
  }
`;

/* Fixed, centred square used only during the entrance. */
const Square = styled.div`
  position: fixed;
  left: 50%;
  top: 50%;
  width: 10px;
  height: 10px;
  background: ${colors.bgCard};
  outline: 1px solid ${colors.borderLight};
  pointer-events: none;
  visibility: hidden;
  will-change: transform;
`;

const Pin = styled.div`
  position: sticky;
  top: 0;
  height: 100vh;
  overflow: hidden;

  @media (prefers-reduced-motion: reduce) {
    position: relative;
    height: auto;
    min-height: 60vh;
    padding: 80px 40px;
  }
`;

const Line = styled.h2`
  position: absolute;
  left: 0;
  top: 24vh;
  width: max-content;
  white-space: nowrap;
  font-size: clamp(80px, 11vw, 200px);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1;
  color: ${colors.white};
  will-change: transform;
  /* parked off-screen right until the script takes over */
  transform: translate3d(100vw, 0, 0);

  .l {
    display: inline-block;
    will-change: transform;
  }

  @media (prefers-reduced-motion: reduce) {
    position: static;
    transform: none;
    width: auto;
    white-space: normal;
    font-size: clamp(56px, 9vw, 140px);
  }
`;

export default function LetsWork() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const lineRef = useRef(null);
  const squareRef = useRef(null);
  const letterRefs = useRef([]);

  const chars = useMemo(() => {
    const rand = seeded(11);
    return [...TEXT].map((ch) => ({
      ch,
      y: (rand() - 0.5) * 2 * MAX_Y,
      r: (rand() - 0.5) * 2 * MAX_ROT,
    }));
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const line = lineRef.current;
    const square = squareRef.current;
    if (!section || !pin || !line || !square || reducedMotion()) return undefined;

    const letters = letterRefs.current;
    let w = 0;
    let vh = 0;
    let startX = 0; // line fully off-screen right
    let endX = 0; // last word against the right edge
    let travel = 0;
    let lefts = [];
    let cover = 0; // square side that covers the viewport at any rotation
    let cur = 0;
    let raf = 0;
    let visible = false;
    let last = 0;

    const measure = () => {
      w = pin.clientWidth;
      vh = window.innerHeight;
      const textW = line.scrollWidth;
      const pad = w * 0.04;
      startX = w;
      endX = Math.min(pad, w - pad - textW);
      travel = startX - endX;
      section.style.height = `${vh + travel}px`;
      lefts = letters.map((el) => (el ? el.offsetLeft : 0));
      cover = Math.hypot(w, vh) * 1.02;
    };

    const frame = (now) => {
      const dt = last ? Math.min(now - last, 64) : 16.7;
      last = now;
      const rect = section.getBoundingClientRect();

      // 1. entrance square: grows from section-top-at-bottom to section-top-at-top
      const e = clamp01((vh - rect.top) / vh);
      if (e > 0 && e < 1) {
        const k = easeInOut(e);
        const size = cover * (SQUARE_START + (1 - SQUARE_START) * k);
        square.style.visibility = 'visible';
        // size set directly (not scale) so the hairline outline stays 1px
        square.style.width = `${size.toFixed(1)}px`;
        square.style.height = `${size.toFixed(1)}px`;
        square.style.transform = `translate(-50%, -50%) rotate(${(SQUARE_SPIN * k).toFixed(2)}deg)`;
      } else {
        square.style.visibility = 'hidden';
      }

      // 2. pinned horizontal travel
      const target = travel ? clamp01(-rect.top / travel) : 0;
      cur += (target - cur) * (1 - (1 - SMOOTH) ** (dt / 16.7));
      if (Math.abs(target - cur) < 0.0001) cur = target;
      const x = startX - cur * travel;
      line.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;

      for (let i = 0; i < letters.length; i += 1) {
        const el = letters[i];
        if (!el) continue;
        const left = lefts[i] + x;
        // the last letters can't reach END before the pin releases, so they
        // settle at their final resting spot instead (starting a bit earlier)
        const finalLeft = lefts[i] + endX;
        const end = Math.max(END * w, finalLeft + 0.05 * w);
        const start = Math.max(START * w, end + (START - END) * w * 0.6);
        const k = 1 - elasticOut(clamp01((start - left) / (start - end)));
        el.style.transform =
          k === 0
            ? ''
            : `translateY(${(chars[i].y * k).toFixed(2)}%) rotate(${(chars[i].r * k).toFixed(2)}deg)`;
      }

      raf = visible ? requestAnimationFrame(frame) : 0;
      if (!raf) square.style.visibility = 'hidden';
    };

    // Run while the section (or the approach to it) is on screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) {
          last = 0;
          raf = requestAnimationFrame(frame);
        }
      },
      { rootMargin: '0px 0px 10% 0px' }
    );

    measure();
    const r0 = section.getBoundingClientRect();
    cur = travel ? clamp01(-r0.top / travel) : 0;
    if (document.fonts?.ready) document.fonts.ready.then(measure);
    io.observe(section);
    window.addEventListener('resize', measure);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      section.style.height = '';
    };
  }, [chars]);

  return (
    <Section ref={sectionRef} aria-label="Let's get to work">
      <Square ref={squareRef} aria-hidden="true" />
      <Pin ref={pinRef}>
        <Line ref={lineRef} aria-label={TEXT}>
          {chars.map(({ ch }, i) =>
            ch === ' ' ? (
              <span key={i} aria-hidden="true">
                {' '}
              </span>
            ) : (
              <span
                key={i}
                className="l"
                aria-hidden="true"
                ref={(el) => {
                  letterRefs.current[i] = el;
                }}
              >
                {ch}
              </span>
            )
          )}
        </Line>
      </Pin>
    </Section>
  );
}
