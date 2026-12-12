import React, { useEffect, useMemo, useRef } from 'react';
import styled from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import { reducedMotion } from './shared';

/* Pinned horizontal "Already seen enough?" line: scrolling slides the text
   sideways while each letter tumbles in from a random offset and springs
   into place (elastic) as it crosses the screen. The cursor leaves a trail
   of fading pixels; the text inverts over them (difference blend). */

const TEXT = 'Already seen enough? Let’s get to work.';

const START = 0.9; // letter starts settling when its left edge is at 90% of the width…
const END = 0.1; // …and is fully settled at 10%
const MAX_Y = 200; // ± yPercent of the letter's height at the start
const MAX_ROT = 30; // ± degrees at the start
const SMOOTH = 0.12; // per-frame glide toward the scroll position (scrub)
const CELL = 28; // pixel-trail square size (px)
const TRAIL_LIFE = 700; // ms a pixel takes to fade

// gsap elastic.out(1.2, 1)
const AMP = 1.2;
const PERIOD = 1;
const P3 = (PERIOD / (2 * Math.PI)) * Math.asin(1 / AMP);
const elasticOut = (t) =>
  t <= 0 ? 0 : t >= 1 ? 1 : AMP * 2 ** (-10 * t) * Math.sin(((t - P3) * 2 * Math.PI) / PERIOD) + 1;

const clamp01 = (v) => Math.max(0, Math.min(v, 1));

// Deterministic pseudo-random so the scatter is the same on every visit.
const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const Section = styled.section`
  position: relative;
  background: ${colors.bgCard};
  margin-top: 160px;

  @media (max-width: 1279px) {
    margin-top: 112px;
  }
  @media (max-width: 809px) {
    margin-top: 80px;
  }
`;

const Pin = styled.div`
  position: sticky;
  top: 0;
  height: 100vh;
  overflow: hidden;
  display: flex;
  align-items: center;

  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    position: relative;
    height: auto;
    min-height: 60vh;
    padding: 80px 40px;
  }
`;

const Line = styled.h2`
  position: relative;
  padding: 0 4vw;
  width: max-content;
  white-space: nowrap;
  font-size: clamp(96px, 14vw, 240px);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1;
  color: ${colors.white};
  mix-blend-mode: difference;
  will-change: transform;

  .l {
    display: inline-block;
    will-change: transform;
  }

  @media (prefers-reduced-motion: reduce) {
    width: auto;
    white-space: normal;
    padding: 0;
    font-size: clamp(56px, 9vw, 140px);
  }
`;

export default function LetsWork() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const lineRef = useRef(null);
  const canvasRef = useRef(null);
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
    const canvas = canvasRef.current;
    if (!section || !pin || !line || reducedMotion()) return undefined;

    const letters = letterRefs.current;
    let distance = 0;
    let lefts = []; // each letter's left edge within the line (px, untransformed)
    let cur = 0;
    let raf = 0;
    let visible = false;
    let last = 0;

    // Pin length = how far the line must travel; section = viewport + that.
    const measure = () => {
      distance = Math.max(0, line.scrollWidth - pin.clientWidth);
      section.style.height = `${window.innerHeight + distance}px`;
      lefts = letters.map((el) => (el ? el.offsetLeft : 0));
      sizeCanvas();
    };

    /* --- pixel trail --- */
    const ctx = canvas.getContext('2d');
    const cells = new Map(); // "cx,cy" -> born timestamp
    let prev = null;
    function sizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = pin.clientWidth * dpr;
      canvas.height = pin.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const mark = (x, y, now) => {
      cells.set(`${Math.floor(x / CELL)},${Math.floor(y / CELL)}`, now);
    };
    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      const r = pin.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const now = performance.now();
      // fill the gap between samples so fast moves leave a continuous trail
      if (prev) {
        const steps = Math.ceil(Math.hypot(x - prev.x, y - prev.y) / (CELL / 2));
        for (let i = 1; i < steps; i += 1) {
          mark(prev.x + ((x - prev.x) * i) / steps, prev.y + ((y - prev.y) * i) / steps, now);
        }
      }
      mark(x, y, now);
      prev = { x, y };
    };
    const onLeave = () => {
      prev = null;
    };
    const drawTrail = (now) => {
      ctx.clearRect(0, 0, pin.clientWidth, pin.clientHeight);
      ctx.fillStyle = colors.offWhite;
      cells.forEach((born, key) => {
        const age = (now - born) / TRAIL_LIFE;
        if (age >= 1) {
          cells.delete(key);
          return;
        }
        const [cx, cy] = key.split(',').map(Number);
        ctx.globalAlpha = 1 - age;
        ctx.fillRect(cx * CELL, cy * CELL, CELL, CELL);
      });
      ctx.globalAlpha = 1;
    };

    /* --- scroll-driven line + letters --- */
    const frame = (now) => {
      const dt = last ? Math.min(now - last, 64) : 16.7;
      last = now;
      const rect = section.getBoundingClientRect();
      const target = distance ? clamp01(-rect.top / distance) : 0;
      cur += (target - cur) * (1 - (1 - SMOOTH) ** (dt / 16.7));
      if (Math.abs(target - cur) < 0.0001) cur = target;

      const x = -cur * distance;
      line.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;

      const w = pin.clientWidth;
      for (let i = 0; i < letters.length; i += 1) {
        const el = letters[i];
        if (!el) continue;
        const left = lefts[i] + x; // on-screen left edge
        // Letters near the end never reach END before the pin releases, so
        // they settle at their final resting spot instead (and start earlier).
        const finalLeft = lefts[i] - distance;
        const end = Math.max(END * w, finalLeft + 0.05 * w);
        const start = Math.max(START * w, end + (START - END) * w * 0.6);
        const t = clamp01((start - left) / (start - end));
        const k = 1 - elasticOut(t);
        el.style.transform =
          k === 0 ? '' : `translateY(${(chars[i].y * k).toFixed(2)}%) rotate(${(chars[i].r * k).toFixed(2)}deg)`;
      }

      drawTrail(now);
      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    });

    measure();
    cur = distance ? clamp01(-section.getBoundingClientRect().top / distance) : 0;
    if (document.fonts?.ready) document.fonts.ready.then(measure);
    io.observe(section);
    window.addEventListener('resize', measure);
    pin.addEventListener('pointermove', onMove);
    pin.addEventListener('pointerleave', onLeave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      pin.removeEventListener('pointermove', onMove);
      pin.removeEventListener('pointerleave', onLeave);
      section.style.height = '';
    };
  }, [chars]);

  return (
    <Section ref={sectionRef} aria-label="Let's get to work">
      <Pin ref={pinRef}>
        <canvas ref={canvasRef} aria-hidden="true" />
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
