'use client';

import * as React from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

function isInternalNavigationLink(anchor: HTMLAnchorElement): boolean {
  if (anchor.target && anchor.target !== '_self') return false;
  if (anchor.hasAttribute('download')) return false;

  const hrefAttr = anchor.getAttribute('href');
  if (
    !hrefAttr ||
    hrefAttr.startsWith('#') ||
    hrefAttr.startsWith('mailto:') ||
    hrefAttr.startsWith('tel:') ||
    hrefAttr.startsWith('javascript:')
  ) {
    return false;
  }

  try {
    const targetUrl = new URL(anchor.href, window.location.href);
    if (targetUrl.origin !== window.location.origin) return false;

    const currentUrl = new URL(window.location.href);
    const sameRoute =
      targetUrl.pathname === currentUrl.pathname &&
      targetUrl.search === currentUrl.search;
    if (sameRoute) return false;

    return true;
  } catch {
    return false;
  }
}

export function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();

  const [visible, setVisible] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const trickleTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const finishTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const safetyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const clearTimers = React.useCallback(() => {
    if (trickleTimerRef.current) {
      clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (finishTimerRef.current) {
      clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const completeNavigation = React.useCallback(() => {
    clearTimers();
    document.documentElement.removeAttribute('data-navigating');
    setProgress(100);
    finishTimerRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 220);
  }, [clearTimers]);

  const startNavigation = React.useCallback(() => {
    clearTimers();
    document.documentElement.setAttribute('data-navigating', 'true');
    setVisible(true);
    setProgress(22);

    trickleTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 50 ? 11 : prev < 75 ? 5 : 2;
        return Math.min(88, prev + step);
      });
    }, 180);

    safetyTimerRef.current = setTimeout(() => {
      completeNavigation();
    }, 9000);
  }, [clearTimers, completeNavigation]);

  // Sayfa veya filtre query değiştiğinde çubuğu tamamla
  React.useEffect(() => {
    completeNavigation();
  }, [pathname, searchKey, completeNavigation]);

  // Sitedeki tüm iç link tıklamalarını 0ms gecikmeyle yakala
  React.useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      if (isInternalNavigationLink(anchor)) {
        startNavigation();
      }
    }

    function handlePopState() {
      startNavigation();
    }

    function handleCustomNavStart() {
      startNavigation();
    }

    document.addEventListener('click', handleDocumentClick, true);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('topdanbul:nav-start', handleCustomNavStart);
    return () => {
      document.removeEventListener('click', handleDocumentClick, true);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('topdanbul:nav-start', handleCustomNavStart);
      clearTimers();
      document.documentElement.removeAttribute('data-navigating');
    };
  }, [startNavigation, clearTimers]);

  if (!visible && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-[3.5px] bg-blue-500/10"
    >
      <div
        className="h-full bg-gradient-to-r from-brand-primary via-sky-400 to-brand-primary shadow-[0_0_12px_rgba(37,99,235,0.75)] transition-all duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: visible ? 1 : 0,
        }}
      />
    </div>
  );
}
