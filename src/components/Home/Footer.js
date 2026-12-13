import React from "react";
import styled from "styled-components";
import colors from "../../assets/styles/variables/colors";
import { useInView } from "./shared";
import LetsWork from "./LetsWork";

// Same rule colour as the original Contact footer so it reads identically.
const RULE = "#4f4f4f";

// Reading order: left to right, then top to bottom.
const links = [
  {
    label: "Download CV",
    href: "https://www.dropbox.com/scl/fi/b92qa01p9q5m0mhhhizwy/Agam-Lamba-CV-v12-2026-compressed.pdf?rlkey=myfhl8lalme49w53od7z31fct&st=2mmmdgo6&e=1&dl=0",
    external: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/agamlamba/",
    external: true,
  },
  { label: "Email me", href: "mailto:agamlamba2@gmail.com", external: false },
  {
    label: "Book a meeting",
    href: "https://calendly.com/agamlamba2/30min",
    external: true,
  },
];

const Wrap = styled.footer`
  margin-top: 160px; /* under the "Let's get to work" line (LetsWork FOOTER_GAP) */
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  overflow: hidden; /* cells slide in from 40px right; don't widen the page */
  border-top: 1px solid ${RULE};
  background: ${colors.bg};
`;

const Bar = styled.span`
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 0;
  background: ${colors.primary};
  transition: width 0.3s ease;
`;

const Label = styled.span`
  position: relative;
  font-size: 20px;
  font-weight: 600;
  line-height: 26px;
  color: ${colors.offWhite};
  white-space: nowrap;
  transition: transform 0.3s ease;

  @media (max-width: 480px) {
    font-size: 16px;
  }
`;

const Cell = styled.a`
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
  height: 200px;
  padding: 0 40px 40px 48px;
  border-bottom: 1px solid ${RULE};
  opacity: 0;
  transform: translateX(40px);
  transition:
    opacity 0.6s ease var(--d, 0s),
    transform 0.6s ease var(--d, 0s),
    padding-left 0.3s ease;

  &:nth-child(odd) {
    border-right: 1px solid ${RULE};
  }

  &.in {
    opacity: 0.9;
    transform: none;
  }

  &:hover,
  &:focus-visible {
    padding-left: 64px;
    ${Bar} {
      width: 6px;
    }
    ${Label} {
      transform: translateX(4px);
    }
  }
  &:focus-visible {
    outline: none;
  }

  @media (max-width: 900px) {
    height: 160px;
    padding: 0 24px 32px 32px;
    &:hover,
    &:focus-visible {
      padding-left: 48px;
    }
  }
  @media (max-width: 480px) {
    height: 120px;
    padding: 0 16px 24px 20px;
    &:hover,
    &:focus-visible {
      padding-left: 32px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    opacity: 0.9;
    transform: none;
    transition: none;
  }
`;

/* Site footer: the "Already seen enough? Let's get to work." line, then the
   2x2 button grid. `gap` is the space between the page content and the line. */
export default function Footer({ gap = 160 }) {
  const [ref, inView] = useInView(0.15);
  return (
    <>
      <LetsWork gap={gap} />
      <Wrap ref={ref} id="footer" aria-label="Get in touch">
        {links.map((l, i) => (
          <Cell
            key={l.label}
            href={l.href}
            className={inView ? "in" : ""}
            style={{ "--d": `${i * 0.12}s` }}
            {...(l.external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            <Bar />
            <Label>{l.label}</Label>
          </Cell>
        ))}
      </Wrap>
    </>
  );
}
