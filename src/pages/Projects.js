import React, { useEffect } from 'react';

import Navbar from '../components/Navbar';
import CaseStudiesHero from '../components/CaseStudiesHero';
import ProjectReel from '../components/ProjectReel';
import Footer from '../components/Home/Footer';
import { projects } from '../data/projects';

export default function Projects() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <CaseStudiesHero
        title="Case Studies"
        intro="A selection of product design work across fintech, health, media, and beyond."
        facts={[
          { label: 'Case studies', value: String(projects.length) },
          { label: 'Industries', value: ['Fintech', 'Health', 'Media'] },
          { label: 'Experience', value: '13 years' },
        ]}
      />
      <Navbar />
      <ProjectReel />
      <Footer />
    </>
  );
}
