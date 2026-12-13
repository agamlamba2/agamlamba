import React from 'react';
import styled from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import imgMe from '../../assets/images/img_professional_me.webp';
import { Container, MOBILE, Reveal, Section, useInView } from './shared';

/* Bio — layout and copy from Figma (node "Bio"): 400px photo, 80px gap,
   copy column on the right. The photo stays pinned while the copy scrolls. */

const STICKY_TOP = 120; // clears the collapsed menu button

/* Extra breathing room before "Companies I've worked with". */
const BioSection = styled(Section)`
  padding-bottom: 160px;

  @media (max-width: 1279px) {
    padding-bottom: 112px;
  }
  ${MOBILE} {
    padding-bottom: 80px;
  }
`;

const Layout = styled.div`
  display: grid;
  grid-template-columns: 400px minmax(0, 1fr);
  column-gap: 80px;
  align-items: start;

  @media (max-width: 1099px) {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    column-gap: 48px;
  }
  ${MOBILE} {
    grid-template-columns: 1fr;
    row-gap: 40px;
  }
`;

const Pin = styled.div`
  position: sticky;
  top: ${STICKY_TOP}px;

  ${MOBILE} {
    position: static;
  }
`;

const Portrait = styled.div`
  aspect-ratio: 400 / 667;
  /* never taller than the space below the sticky offset */
  max-height: calc(100vh - ${STICKY_TOP + 40}px);
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  background: ${colors.bgCard};
  /* wipes up from the bottom while the photo settles from a slight zoom */
  clip-path: inset(100% 0 0 0 round 16px);
  transition: clip-path 1.1s cubic-bezier(0.65, 0, 0.35, 1);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
    transform: scale(1.12);
    transition: transform 1.6s cubic-bezier(0.22, 1, 0.36, 1);
  }

  &.in {
    clip-path: inset(0 0 0 0 round 16px);
  }
  &.in img {
    transform: none;
  }

  ${MOBILE} {
    aspect-ratio: 4 / 5;
    max-height: none;
  }
  @media (prefers-reduced-motion: reduce) {
    clip-path: none;
    transition: none;
    img {
      transform: none;
      transition: none;
    }
  }
`;

/* Figma: SemiBold 48 / 64 heading, Regular 24 / 40 body */
const Heading = styled.h2`
  font-size: clamp(30px, 3.34vw, 48px);
  font-weight: 600;
  line-height: 1.333;
  letter-spacing: 0;
  color: ${colors.white};

  br {
    @media (max-width: 1099px) {
      display: none;
    }
  }
`;

const Body = styled.p`
  margin-top: 40px;
  font-size: clamp(18px, 1.67vw, 24px);
  line-height: 1.667;
  color: ${colors.grayLight};
`;

export default function About() {
  const [ref, inView] = useInView(0.15);
  const cls = inView ? 'in' : '';

  return (
    <BioSection id="about" aria-labelledby="about-heading">
      <Container>
        <Layout ref={ref}>
          <Pin>
            <Portrait className={cls}>
              <img src={imgMe} alt="Agam Lamba" loading="lazy" />
            </Portrait>
          </Pin>
          <div>
            <Reveal className={cls} $delay={0.15}>
              <Heading id="about-heading">
                I help leaders and executives
                <br /> avoid attractive wrong turns when building impact with their products.
              </Heading>
            </Reveal>
            <Reveal className={cls} $delay={0.25}>
              <Body>
                Millions of Australians use products I&rsquo;ve helped build. I&rsquo;ve spent 13
                years leading product and design across banking, fintech, media, recruitment and
                healthtech. As a founder, I&rsquo;ve learned what it takes for a product to make
                money and still do right by its customers.
              </Body>
            </Reveal>
            <Reveal className={cls} $delay={0.35}>
              <Body>
                At Ubank, I lead the strategic vision for Everyday Banking across our mobile and
                web channels. I also own product and delivery for our design system, from roadmap
                to release. Adoption has reached 29% in under 6 months, cutting delivery time for
                teams and giving customers one consistent experience.
              </Body>
            </Reveal>
            <Reveal className={cls} $delay={0.45}>
              <Body>
                I&rsquo;ve also built products from zero. I founded Gaia, a digital platform for
                end-of-life planning, with a consumer subscription and a B2B product for funeral
                providers. I set the pricing, the roadmap and the go-to-market strategy with my
                team. At OROX Global, I led customer and digital experience, presenting to
                investors alongside the CEO in the UAE and Milan. I&rsquo;ve built the customer
                experience foundations for Pawmates, QuietGrowth, myBeepr, UrsaCare and Dehancer
                Film Emulation. Pawmates now has over 40,000 users. QuietGrowth has 7,000 users and
                $5M in funding.
              </Body>
            </Reveal>
          </div>
        </Layout>
      </Container>
    </BioSection>
  );
}
