import { ShowLottie } from '@/components';
import { Button } from '@/components/ui/button';
import { Layout } from '@/containers';

import Link from 'next/link';

const NotFound = () => {
  return (
    <Layout className="grid h-screen place-items-center">
      <div className="w-full max-w-xl text-center">
        <ShowLottie path="/lotties/404.json" className="mx-auto" />

        <p className="mt-5 text-3xl capitalize md:text-4xl text-dark-2">
          page not found
        </p>

        <Link href="/">
          <Button size="lg" className="mt-20">
            Return to home
          </Button>
        </Link>
      </div>
    </Layout>
  );
};

export default NotFound;
