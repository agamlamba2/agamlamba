import React from 'react';

import Header from '../components/Home/Header';
import Intro from '../components/Home/Intro';
import ProjectStrip from '../components/Home/ProjectStrip';
import About from '../components/Home/About';
import Approach from '../components/Home/Approach';
import WorkMarquee from '../components/Home/WorkMarquee';
import LetsWork from '../components/Home/LetsWork';
import Contact from '../components/Home/Contact';
import Footer from '../components/Home/Footer';
// Kept exactly as they were:
import ZoomWords from '../components/ZoomWords';
import LogoPlayground from '../components/LogoPlayground';

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Intro />
        <ProjectStrip />
        <About />
        <ZoomWords />
        <Approach />
        <LogoPlayground />
        <WorkMarquee />
        <LetsWork />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
