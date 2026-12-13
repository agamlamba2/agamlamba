import React, { useLayoutEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import { Aurora } from '../PageHero/styles';

/* Simplified listing hero (after gabrielvaldivia.com/work/*): one oversized
   title that spans the width, then a short intro on the left and a small
   facts list on the right. The aurora behind it is the existing PageHero one,
   unchanged. */

const SIDE = 48;
const SIDE_MOBILE = 20;

const slideIn = keyframes`
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: none; }
`;

const Hero = styled.section`
  position: relative;
  overflow: hidden;
  background: ${colors.bg};
`;

const Inner = styled.div`
  position: relative;
  z-index: 2;
  /* bottom padding includes the 96px (72px mobile) the Navbar overlaps */
  padding: 96px ${SIDE}px ${112 + 96}px;

  @media (max-width: 768px) {
    padding: 56px ${SIDE_MOBILE}px ${72 + 72}px;
  }
`;

const Title = styled.h1`
  /* font-size is fitted to the width in JS; this is the pre-JS fallback */
  font-size: 15vw;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.045em;
  white-space: nowrap;
  width: max-content; /* so scrollWidth is the text's own width */
  max-width: none;
  color: ${colors.white};
  animation: ${slideIn} 0.8s ease both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Row = styled.div`
  margin-top: 96px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  column-gap: 80px;
  animation: ${slideIn} 0.8s ease 0.2s both;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    row-gap: 48px;
    margin-top: 56px;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Intro = styled.p`
  max-width: 31em;
  font-size: 20px;
  line-height: 1.5;
  color: ${colors.offWhite};
`;

const Facts = styled.dl`
  display: grid;
  grid-template-columns: 140px 1fr;
  row-gap: 20px;
  align-items: center;
  align-content: start;

  dt {
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${colors.gray};
  }
  dd {
    font-size: 20px;
    color: ${colors.white};
  }
`;

const Pills = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  li {
    padding: 8px 16px;
    border: 1px solid ${colors.borderLight};
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: ${colors.offWhite};
  }
`;

export default function CaseStudiesHero({ title, intro, facts = [] }) {
  const titleRef = useRef(null);

  // Fit the title to the content width (like the reference's edge-to-edge type).
  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el) return undefined;
    const fit = () => {
      const avail = el.parentElement.clientWidth - parseFloat(getComputedStyle(el.parentElement).paddingLeft) * 2;
      el.style.fontSize = '100px';
      const w = el.scrollWidth;
      if (w) el.style.fontSize = `${Math.min(240, (100 * avail) / w).toFixed(2)}px`;
    };
    fit();
    if (document.fonts?.ready) document.fonts.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el.parentElement);
    return () => ro.disconnect();
  }, [title]);

  return (
    <Hero>
      <Aurora aria-hidden="true" />
      <Inner>
        <Title ref={titleRef}>{title}</Title>
        <Row>
          <Intro>{intro}</Intro>
          {facts.length > 0 && (
            <Facts>
              {facts.map((f) => (
                <React.Fragment key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>
                    {Array.isArray(f.value) ? (
                      <Pills>
                        {f.value.map((v) => (
                          <li key={v}>{v}</li>
                        ))}
                      </Pills>
                    ) : (
                      f.value
                    )}
                  </dd>
                </React.Fragment>
              ))}
            </Facts>
          )}
        </Row>
      </Inner>
    </Hero>
  );
}
