import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import Header from '../components/Home/Header';
import Intro from '../components/Home/Intro';
import ProjectStrip from '../components/Home/ProjectStrip';
import About from '../components/Home/About';
import Approach from '../components/Home/Approach';
import WorkMarquee from '../components/Home/WorkMarquee';
import LetsWork from '../components/Home/LetsWork';
import Footer from '../components/Home/Footer';
// Kept exactly as they were:
import ZoomWords from '../components/ZoomWords';
import LogoPlayground from '../components/LogoPlayground';

export default function Home() {
  const { hash } = useLocation();

  // Arriving from another page via /#about etc.: jump to that section.
  useEffect(() => {
    if (!hash) return undefined;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 50);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <>
      <Header />
      <main>
        <Intro />
        <ProjectStrip />
        <ZoomWords />
        <About />
        <LogoPlayground />
        <Approach />
        <WorkMarquee />
        <LetsWork />
      </main>
      <Footer />
    </>
  );
}
