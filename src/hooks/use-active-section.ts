'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SECTIONS, type SectionId } from '@/lib/sections';

// A click scroll that sends no `scrollend` event is done after this time (ms).
const SCROLL_END_FALLBACK = 1000;
// After a load at a section link, the page keeps the section in place for this
// time (ms) while the content above it changes height.
const PIN_DURATION = 2000;

function isSection(id: string): id is SectionId {
  return (SECTIONS as readonly string[]).includes(id);
}

function navHeight() {
  return (
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 0
  );
}

/* The top of a section in the window, without the few pixels that a hidden
   section is moved by for its fade (see globals.css). */
function sectionTop(section: HTMLElement) {
  const transform = getComputedStyle(section).transform;
  const shift = transform === 'none' ? 0 : new DOMMatrix(transform).m42;
  return section.getBoundingClientRect().top - shift;
}

// The first section opens the page, so it scrolls to the very top.
function scrollToSectionTop(id: SectionId, behavior: ScrollBehavior) {
  const section = document.getElementById(id);
  if (!section) return;
  const top = id === SECTIONS[0] ? 0 : window.scrollY + sectionTop(section) - navHeight();
  window.scrollTo({ top, behavior });
}

/* The active section is the last one whose top is above this line. The line
   is a third of the way down the part of the window below the nav, so a
   section is active when it fills most of the window. */
function sectionAtScroll(): SectionId {
  const root = document.documentElement;
  // At the bottom of the page, a short last section cannot reach the line.
  if (window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
    return SECTIONS[SECTIONS.length - 1];
  }
  const nav = navHeight();
  const line = nav + (window.innerHeight - nav) / 3;
  let active: SectionId = SECTIONS[0];
  for (const id of SECTIONS) {
    const section = document.getElementById(id);
    if (section && sectionTop(section) <= line) active = id;
  }
  return active;
}

/* The section that the nav marks as active, and a function that scrolls the
   home page to a section. Off the home page, no section is active, and the
   scroll function is null, so a nav link opens the home page. */
export function useActiveSection() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [scrolledSection, setScrolledSection] = useState<SectionId>(SECTIONS[0]);
  // While a click scroll moves the page, the nav shows its target, so the bar
  // does not pass over each section between.
  const target = useRef<SectionId | null>(null);
  const clearTarget = useRef<() => void>(() => {});

  useEffect(() => {
    if (!isHome) return;
    let frameId = 0;
    const update = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        if (!target.current) setScrolledSection(sectionAtScroll());
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      clearTarget.current();
    };
  }, [isHome]);

  /* A link such as `/#resume` scrolls before the content above the section
     has its final height: the writings years that the reader opened before
     open again, and images load. Until the reader scrolls or clicks, each
     change of the page height scrolls the section back to the top. */
  useEffect(() => {
    if (!isHome) return;
    const id = window.location.hash.slice(1);
    if (!isSection(id)) return;

    const pin = () => scrollToSectionTop(id, 'auto');
    const observer = new ResizeObserver(pin);
    const stop = () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
      window.removeEventListener('pointerdown', stop);
    };
    const timer = setTimeout(stop, PIN_DURATION);
    observer.observe(document.body);
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    // A click, such as on a nav link, also takes over the scroll.
    window.addEventListener('pointerdown', stop);
    pin();
    return stop;
  }, [isHome]);

  const scrollToSection = useCallback((id: SectionId) => {
    if (!document.getElementById(id)) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    clearTarget.current();
    target.current = id;
    setScrolledSection(id);

    const release = () => {
      clearTimeout(timer);
      window.removeEventListener('scrollend', release);
      // A wheel or a touch takes over the scroll from the click.
      window.removeEventListener('wheel', release);
      window.removeEventListener('touchstart', release);
      target.current = null;
      clearTarget.current = () => {};
      setScrolledSection(sectionAtScroll());
    };
    const timer = setTimeout(release, smooth ? SCROLL_END_FALLBACK : 0);
    window.addEventListener('scrollend', release);
    window.addEventListener('wheel', release, { passive: true });
    window.addEventListener('touchstart', release, { passive: true });
    clearTarget.current = release;

    scrollToSectionTop(id, smooth ? 'smooth' : 'auto');
    // The URL names the section, so a copied link opens at it.
    window.history.replaceState(window.history.state, '', `/#${id}`);
  }, []);

  // While the writings section is off, a post marks no section as active.
  const activeSection: SectionId | null = isHome ? scrolledSection : null;

  /* Only the active section shows: the root gets `data-sections` and the
     section gets `data-active`. The fade between sections is a CSS
     transition on that attribute (see globals.css). The attribute moves in
     one step: if the page drew a frame with no active section between, the
     new section would jump to its place before it fades in. */
  useEffect(() => {
    if (!activeSection) return;
    for (const id of SECTIONS) {
      document.getElementById(id)?.toggleAttribute('data-active', id === activeSection);
    }
    document.documentElement.setAttribute('data-sections', '');
  }, [activeSection]);

  // Off the home page, the next visit starts with no section shown.
  useEffect(() => {
    if (isHome) return;
    document.documentElement.removeAttribute('data-sections');
  }, [isHome]);

  return { activeSection, scrollToSection: isHome ? scrollToSection : null };
}
