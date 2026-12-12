'use client';

import { useState, useEffect, useRef } from 'react';

import Link from 'next/link';

import { SITE_NAME } from '@/const';

import { ModeToggle } from './ModeToggle';

export const Header: React.FC = () => {
  const [isSticky, setIsSticky] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < lastScrollY.current) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header
      className={`sticky grid h-14 w-full shrink-0 border-b border-b-zinc-600 transition-all duration-300 ease-in-out lg:h-16 ${isSticky ? 'top-0 z-10 backdrop-blur-[6px]' : '-top-full'}`}
    >
      <div className="relative mx-auto flex w-full max-w-5xl items-center justify-between gap-x-2 px-4 md:pl-4 md:pr-16">
        {/* min-w-0 + truncate: 狭い画面でもロゴがはみ出して右側のリンクやボタンを押し出さないようにする */}
        <div className="grid min-w-0 grow md:grow-0">
          <Link href="/" className="truncate text-lg font-bold sm:text-2xl md:text-3xl">
            {SITE_NAME}
          </Link>
        </div>
        <Link href="/articles/" className="shrink-0 text-center text-base font-bold sm:text-xl">
          Articles
        </Link>
        <ModeToggle />
      </div>
    </header>
  );
};
