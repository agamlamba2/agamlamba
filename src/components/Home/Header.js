import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import colors from '../../assets/styles/variables/colors';
import logo from '../../assets/images/AL Full Logo Transparent.svg';
import { GUTTER, GUTTER_MOBILE, MOBILE } from './shared';

const links = [
  { label: 'Projects', to: '/project' },
  { label: 'Work with me', to: '/work-with-me' },
  { label: 'My approach', to: '/my-approach' },
  { label: 'Success stories', to: '/success-stories' },
];

const COLLAPSE_AT = 80; // px scrolled before the links fold into the menu button
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const Bar = styled.header`
  position: relative;
  z-index: 50;
  height: 120px;
  padding: 40px ${GUTTER}px 0;

  ${MOBILE} {
    height: 88px;
    padding: 24px ${GUTTER_MOBILE}px 0;
  }
`;

const Brand = styled(Link)`
  display: inline-flex;
  align-items: center;
  height: 40px;

  img {
    height: 24px;
    width: auto;
  }
`;

/* Fixed so it can follow the page once collapsed. */
const Right = styled.nav`
  position: fixed;
  top: 40px;
  right: ${GUTTER}px;
  z-index: 60;
  height: 40px;
  display: flex;
  align-items: center;

  ${MOBILE} {
    top: 24px;
    right: ${GUTTER_MOBILE}px;
  }
`;

const LinkRow = styled.div`
  display: flex;
  align-items: center;
  gap: 32px;
  margin-right: 8px;

  ${MOBILE} {
    display: none;
  }
`;

/* Each link folds toward the menu button with its own offset (staggered). */
const NavItem = styled(Link)`
  font-size: 18px;
  color: ${colors.gray};
  transform-origin: right center;
  transition: opacity 0.2s ease-out, transform 0.35s ${EASE}, color 0.2s ease;

  &:hover,
  &:focus-visible {
    color: ${colors.white};
  }
  &:focus-visible {
    outline: 2px solid ${colors.primary};
    outline-offset: 4px;
    border-radius: 4px;
  }

  .collapsed & {
    opacity: 0;
    pointer-events: none;
    transform: translateX(var(--fold)) scale(0.82);
  }
`;

const MenuWrap = styled.div`
  position: relative;
  width: 40px;
  height: 40px;
  transform-origin: top right;
  transition: opacity 0.2s ease-out, transform 0.35s ${EASE};
  opacity: 0;
  transform: scale(0.82);
  pointer-events: none;

  .collapsed &,
  .mobile-menu & {
    opacity: 1;
    transform: none;
    pointer-events: auto;
  }
`;

const Toggle = styled.button`
  position: absolute;
  inset: 0;
  z-index: 2;
  border-radius: 50%;
  background: ${colors.bgCard};
  border: 1px solid ${colors.borderLight};
  display: grid;
  place-items: center;
  transition: background 0.2s ease, border-color 0.2s ease;

  &:hover {
    background: ${colors.bgCardHover};
  }
  &:focus-visible {
    outline: 2px solid ${colors.primary};
    outline-offset: 3px;
  }

  /* two bars that cross into an X when open */
  span {
    position: absolute;
    left: 13px;
    width: 14px;
    height: 1.5px;
    border-radius: 2px;
    background: ${colors.white};
    transition: transform 0.3s ${EASE}, top 0.3s ${EASE};
  }
  span:first-child {
    top: 16px;
  }
  span:last-child {
    top: 22px;
  }
  &[aria-expanded='true'] span:first-child {
    top: 19px;
    transform: rotate(45deg);
  }
  &[aria-expanded='true'] span:last-child {
    top: 19px;
    transform: rotate(-45deg);
  }
`;

/* Panel grows out of the button's corner. */
const Panel = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  z-index: 1;
  width: 220px;
  padding: 52px 8px 8px;
  border-radius: 20px;
  background: ${colors.bgCard};
  border: 1px solid ${colors.borderLight};
  transform-origin: top right;
  transition: opacity 0.2s ease, transform 0.35s ${EASE}, visibility 0s linear 0.35s;
  opacity: 0;
  visibility: hidden;
  transform: scale(0.2);

  &.open {
    opacity: 1;
    visibility: visible;
    transform: none;
    transition: opacity 0.2s ease, transform 0.35s ${EASE};
  }

  a {
    display: block;
    padding: 10px 12px;
    border-radius: 10px;
    font-size: 17px;
    color: ${colors.grayLight};
    transition: background 0.15s ease, color 0.15s ease;
  }
  a:hover,
  a:focus-visible {
    background: ${colors.bgCardHover};
    color: ${colors.white};
  }
`;

export default function Header() {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const itemRefs = useRef([]);
  const [folds, setFolds] = useState([]);

  // Collapse once scrolled; close the panel when returning to the top.
  useEffect(() => {
    const onScroll = () => {
      const c = window.scrollY > COLLAPSE_AT;
      setCollapsed(c);
      if (!c) setOpen(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // How far each link travels to fold into the button (further = later in row).
  useEffect(() => {
    // offsetLeft ignores transforms, so this is right even mid-collapse.
    const measure = () => {
      const btn = wrapRef.current;
      if (!btn) return;
      const btnRight = btn.offsetLeft + btn.offsetWidth;
      setFolds(
        itemRefs.current.map((el) =>
          el ? Math.max(0, btnRight - (el.offsetLeft + el.offsetWidth)) : 0
        )
      );
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Escape / outside click closes the panel.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <Bar>
      <Brand to="/" aria-label="Agam Lamba — home">
        <img src={logo} alt="Agam Lamba" />
      </Brand>
      {/* On mobile the links never show inline, so the button is always on. */}
      <Right aria-label="Main" className={collapsed ? 'collapsed' : ''}>
        <LinkRow>
          {links.map((l, i) => (
            <NavItem
              key={l.to}
              to={l.to}
              tabIndex={collapsed ? -1 : 0}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              style={{ '--fold': `${folds[i] || 0}px` }}
            >
              {l.label}
            </NavItem>
          ))}
        </LinkRow>
        <MobileAware>
          <MenuWrap ref={wrapRef}>
            <Toggle
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="home-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span />
              <span />
            </Toggle>
            <Panel id="home-menu" className={open ? 'open' : ''}>
              {links.map((l) => (
                <Link key={l.to} to={l.to} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
                  {l.label}
                </Link>
              ))}
            </Panel>
          </MenuWrap>
        </MobileAware>
      </Right>
    </Bar>
  );
}

/* Applies .mobile-menu below the breakpoint so the button shows at rest. */
function MobileAware({ children }) {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 809px)');
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return <div className={mobile ? 'mobile-menu' : ''}>{children}</div>;
}
