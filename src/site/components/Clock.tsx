'use client';

import { useEffect, useState } from 'react';

/** Live time in Dhaka. Renders nothing until mounted to avoid hydration drift. */
export default function Clock({ className }: { className?: string }) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Dhaka',
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className={className} suppressHydrationWarning>
      Dhaka {time || '--:--'}
    </span>
  );
}
