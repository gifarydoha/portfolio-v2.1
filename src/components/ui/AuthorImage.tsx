import Image from 'next/image';

type Props = { src: string; alt: string };

const AuthorImage = ({ src, alt }: Props) => {
  return (
    <div className="w-64 h-64 group sm:w-auto sm:h-auto">
      <Image
        src={src}
        alt={alt}
        width={260}
        height={260}
        className="rounded-full shadow-xl p-1"
      />
      {/* <div className="absolute inset-0 border-[3px] z-[-1] rounded-full border-accent translate-x-6 translate-y-6 group-hover:translate-x-4 group-hover:translate-y-4 duration-150 hidden sm:block"></div> */}
    </div>
  );
};

export default AuthorImage;
