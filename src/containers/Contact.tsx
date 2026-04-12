import { contactSection } from '@/lib/content/contact';

import { Wrapper } from '@/components';
import { Button } from '@/components/ui/button';

import { getSectionAnimation } from '@/styles/animations';

import Link from 'next/link';
import { MdOutlineWavingHand } from 'react-icons/md';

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
        <Button variant="default" className="mt-12 font-medium hover:text-accent">
          Say Hello
          <MdOutlineWavingHand className="ml-2" size="1.5em" color="#38bdf8" />
        </Button>
      </Link>
    </Wrapper>
  );
};

export default Contact;
