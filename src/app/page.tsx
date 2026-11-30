import type { NextPage } from 'next';

import Nav from '@/site/components/Nav';
import About from '@/site/sections/About';
import Contact from '@/site/sections/Contact';
import Experience from '@/site/sections/Experience';
import Hero from '@/site/sections/Hero';
import Index from '@/site/sections/Index';
import Marquee from '@/site/sections/Marquee';
import Toolkit from '@/site/sections/Toolkit';
import Work from '@/site/sections/Work';

const Home: NextPage = () => (
  <>
    <Nav />
    <main>
      <Hero />
      <Marquee />
      <Work />
      <Index />
      <About />
      <Toolkit />
      <Experience />
      <Contact />
    </main>
  </>
);

export default Home;
