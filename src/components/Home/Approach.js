import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import {
  BodyLarge,
  Container,
  GRID_GAP,
  H2,
  Main,
  MOBILE,
  Section,
  Sidebar,
  reducedMotion,
} from './shared';

/* DRAFT COPY — replace with your own approach. */
const steps = [
  {
    title: 'Research first',
    body: 'I make the customer real for everyone in the room, so decisions are grounded in evidence rather than opinion.',
  },
  {
    title: 'Systems that scale',
    body: 'Design systems let teams move faster and stay consistent. I build them to be adopted, not just admired.',
  },
  {
    title: 'Strategy and craft',
    body: 'Framing the right problem and sweating the details are the same job. I bring both to every engagement.',
  },
  {
    title: 'Outcomes over output',
    body: 'Ship early, measure what matters, and keep raising the bar for the team around me.',
  },
];

// Rows light up as they cross this line (fraction of viewport height).
const FOCUS = 0.55;
const SPAN = 0.32; // how far from the line a row stays partly lit
const DIM = 0.28; // opacity of a row far from the line

const List = styled.ol`
  list-style: none;
  margin-top: 64px;

  ${MOBILE} {
    margin-top: 40px;
  }
`;

const Row = styled.li`
  position: relative;
  padding: 48px 0;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  column-gap: ${GRID_GAP}px;
  align-items: baseline;

  ${MOBILE} {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 12px;
  }

  /* divider draws in from the left once the row is reached */
  &:not(:last-child)::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 1px;
    background: ${colors.borderLight};
    transform: scaleX(var(--line, 0));
    transform-origin: left;
  }

  ${MOBILE} {
    padding: 32px 0;
  }
`;

const Lit = styled.div`
  opacity: var(--lit, 1);
`;

const Head = styled(Lit)`
  display: flex;
  align-items: baseline;
  gap: 24px;
`;

const Num = styled.span`
  min-width: 24px;
  font-size: 22px;
  font-variant-numeric: tabular-nums;
  color: ${colors.primary};
`;

const Title = styled.h3`
  font-size: clamp(20px, 1.8vw, 26px);
  font-weight: 500;
  letter-spacing: -0.01em;
  color: ${colors.white};
`;

const Copy = styled(BodyLarge)`
  max-width: 34em;
`;

export default function Approach() {
  const rowRefs = useRef([]);

  useEffect(() => {
    const rows = rowRefs.current.filter(Boolean);
    if (reducedMotion()) {
      rows.forEach((r) => {
        r.style.setProperty('--lit', 1);
        r.style.setProperty('--line', 1);
      });
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const line = vh * FOCUS;
      rows.forEach((r) => {
        const rect = r.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const d = Math.abs(center - line) / (vh * SPAN);
        const lit = DIM + (1 - DIM) * Math.max(0, 1 - d);
        r.style.setProperty('--lit', lit.toFixed(3));
        // divider grows as the row's bottom edge rises past the viewport bottom
        const grow = Math.max(0, Math.min(1, (vh - rect.bottom) / (vh * 0.35)));
        r.style.setProperty('--line', grow.toFixed(3));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <Section aria-labelledby="approach-heading">
      <Container>
        <H2 id="approach-heading">Working with me</H2>
        <List>
          {steps.map((s, i) => (
            <Row
              key={s.title}
              ref={(el) => {
                rowRefs.current[i] = el;
              }}
            >
              <Sidebar>
                <Head>
                  <Num>{i + 1}</Num>
                  <Title>{s.title}</Title>
                </Head>
              </Sidebar>
              <Main>
                <Lit>
                  <Copy>{s.body}</Copy>
                </Lit>
              </Main>
            </Row>
          ))}
        </List>
      </Container>
    </Section>
  );
}
