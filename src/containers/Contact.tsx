import { contactSection } from '@/lib/content/contact';

import { Wrapper } from '@/components';
import { Button } from '@/components/ui/button';

import { getSectionAnimation } from '@/styles/animations';

import Link from 'next/link';

const Contact = () => {
  const { subtitle, title, paragraphs, link } = contactSection;
  return (
    <Wrapper
      id="contact"
      className="max-w-xl mx-auto text-center  !py-16 md:!py-24 mb-20 md:mb-32"
      {...getSectionAnimation}
    >
      <p className="mb-3 font-mono text-sm capitalize text-accent">
        {subtitle}
      </p>
      <h2 className="heading-secondary !mb-5">{title}</h2>

      {paragraphs.map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}

      <Link href={link}>
        <Button className="mt-12">Say Hello</Button>
      </Link>
    </Wrapper>
  );
};

export default Contact;
