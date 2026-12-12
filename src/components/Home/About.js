import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import imgMe from '../../assets/images/img_me.webp';
import {
  BodyLarge,
  Chevron,
  Container,
  Grid,
  H2,
  Main,
  Reveal,
  Section,
  Sidebar,
  TextLink,
  useInView,
} from './shared';

/* Copy is drawn from facts already on the site (hero notes + client logos). */

const Portrait = styled.div`
  position: relative;
  aspect-ratio: 4 / 5;
  border-radius: 20px;
  overflow: hidden;
  background: ${colors.bgCard};
  /* wipes up from the bottom while the photo settles from a slight zoom */
  clip-path: inset(100% 0 0 0 round 20px);
  transition: clip-path 1.1s cubic-bezier(0.65, 0, 0.35, 1);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 30%;
    transform: scale(1.12);
    transition: transform 1.6s cubic-bezier(0.22, 1, 0.36, 1);
  }

  &.in {
    clip-path: inset(0 0 0 0 round 20px);
  }
  &.in img {
    transform: none;
  }

  @media (max-width: 809px) {
    aspect-ratio: 1 / 1;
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

const Statement = styled(H2)`
  line-height: 1.2;
  max-width: 18em;
`;

const Body = styled(BodyLarge)`
  margin-top: 32px;
  max-width: 34em;
  color: ${colors.grayLight};

  & + & {
    margin-top: 20px;
  }
`;

const More = styled.div`
  margin-top: 40px;
`;

export default function About() {
  const [ref, inView] = useInView(0.2);
  const cls = inView ? 'in' : '';

  return (
    <Section aria-label="About">
      <Container>
        <Grid ref={ref}>
          <Sidebar>
            <Portrait className={cls}>
              <img src={imgMe} alt="Agam Lamba" loading="lazy" />
            </Portrait>
          </Sidebar>
          <Main>
            <Reveal className={cls} $delay={0.15}>
              <Statement>
                13 years designing products for some of Australia&rsquo;s biggest banks and
                brands.
              </Statement>
            </Reveal>
            <Reveal className={cls} $delay={0.25}>
              <Body>
                I&rsquo;m currently a Lead Designer for EDB &amp; Design Systems at Ubank,
                Australia&rsquo;s first digital bank. Along the way I&rsquo;ve designed across
                banking, insurance, media and government — for teams like CommBank, Westpac,
                Telstra and News Corp Australia.
              </Body>
              <Body>
                I&rsquo;ve been in the design industry for over 13 years, with a background in
                product design and a Bachelor&rsquo;s Degree in Design Computing from USyd.
              </Body>
            </Reveal>
            <Reveal className={cls} $delay={0.35}>
              <More>
                <TextLink as={Link} to="/work-with-me">
                  More about working with me <Chevron />
                </TextLink>
              </More>
            </Reveal>
          </Main>
        </Grid>
      </Container>
    </Section>
  );
}
