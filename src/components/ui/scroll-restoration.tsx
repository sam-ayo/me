'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

const STORAGE_KEY = 'scroll-positions';

function getScrollPositions(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveScrollPosition(path: string, y = window.scrollY) {
  try {
    const positions = getScrollPositions();
    positions[path] = y;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions));
  } catch {
    // Without storage, a page opens at the top.
  }
}

function restoreScrollPosition(path: string) {
  window.scrollTo(0, getScrollPositions()[path] ?? 0);
}

export function ScrollRestoration() {
  const pathname = usePathname();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    const handleBeforeNav = () => {
      saveScrollPosition(prevPathname.current);
    };

    document.addEventListener('click', handleBeforeNav, { capture: true });
    window.addEventListener('beforeunload', handleBeforeNav);

    return () => {
      document.removeEventListener('click', handleBeforeNav, { capture: true });
      window.removeEventListener('beforeunload', handleBeforeNav);
    };
  }, []);

  useEffect(() => {
    if (pathname !== prevPathname.current) {
      // A link to a section, such as `/#projects`, scrolls to that section
      // and not to the saved position.
      if (!window.location.hash) {
        requestAnimationFrame(() => {
          restoreScrollPosition(pathname);
        });
      }
      prevPathname.current = pathname;
    }
  }, [pathname]);

  return null;
}
