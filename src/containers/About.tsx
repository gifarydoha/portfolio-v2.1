'use client';
import { useEffect, useState } from 'react';
import { RxArrowRight, RxDownload } from 'react-icons/rx';

import { aboutSection } from '@/lib/content/about';
import { author } from '@/lib/content/portfolio';

import { AuthorImage, Link, Wrapper } from '@/components';
import { Button } from '@/components/ui/button';

import { getSectionAnimation } from '@/styles/animations';

const About = () => {
  const { title, img } = aboutSection;
  // To avoid hydration error
  const [domLoaded, setDomLoaded] = useState(false);

  useEffect(() => {
    setDomLoaded(true);
  }, []);

  //  { console.log(aboutSection)}

  return domLoaded ? (
    <Wrapper id="about" {...getSectionAnimation}>
      <h2 className="heading-secondary">{title}</h2>
      <main className="flex flex-col items-center gap-16 lg:items-start lg:flex-row">
        <div className="order-last lg:order-first space-y-4 lg:w-3/5">
          <p>
            Hi, my name is Abu Jar Gifary Doha, I am enthusiastic about creating
            visually appealing and user-friendly web applications.
          </p>
          <p>
            As an ambitious full-stack web developer, I want to explore every
            tech stack. <br />I specialize in building responsive web
            applications using modern technologies such as React.js, Next.js,
            Express.js, TailwindCSS and MongoDB.
          </p>
          <p>
            I love coding and enjoy collaborating with cross-functional teams to
            deliver high-quality web applications. Let's connect to discuss your
            next project.
          </p>
          <div className="flex items-center justify-start space-x-4 lg:space-x-6 pt-6">
            {/* <Button className="flex justify-center items-center">
              
            </Button> */}

            <Link download="resume.pdf" href="/resume.pdf">
              <Button
                variant="default"
                className="flex justify-center items-center dark:text-[#475569] text-[#cdd9e8] hover:text-accent border-primary"
              >
                <RxDownload className="mr-1" size="1.5em" />
                Resume
              </Button>
            </Link>

            <Link href="/#projects">
              <Button
                variant="outline"
                className="flex justify-center items-center text-[#475569] dark:text-[#cdd9e8] hover:text-accent border-primary"
              >
                View Projects
                <RxArrowRight className="ml-1" size="1.5rem" />
              </Button>
            </Link>
          </div>
        </div>
        <AuthorImage src={img} alt={author.name} />
      </main>
    </Wrapper>
  ) : (
    <></>
  );
};

export default About;
