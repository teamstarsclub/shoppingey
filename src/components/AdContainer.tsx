import React, { useEffect, useRef, useState } from 'react';
import {
  ADSENSE_CLIENT_ID,
  isConfiguredAdSlotId,
  type AdPlacementId,
} from '../config/adsense';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>> & { loaded?: boolean };
  }
}

export type AdLoadState = 'loading' | 'filled' | 'empty';

export interface AdContainerProps {
  adSlot: string;
  slotNumber?: number;
  adClient?: string;
  adFormat?: 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'autorelaxed';
  adLayout?: 'in-article' | string;
  adLayoutKey?: string;
  fullWidthResponsive?: boolean;
  insStyle?: React.CSSProperties;
  label?: string;
  minHeightClass?: string;
  placement?: AdPlacementId | string;
  routeKey?: string;
  isConfigured?: boolean;
  collapseTimeoutMs?: number;
  fallback?: React.ReactNode;
  className?: string;
}

const ADSENSE_SCRIPT_BASE = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
const scriptLoadPromises = new Map<string, Promise<boolean>>();

export function isAdSenseScriptReady(): boolean {
  if (typeof window === 'undefined' || !window.adsbygoogle) return false;
  return (
    Boolean(window.adsbygoogle.loaded) ||
    typeof window.adsbygoogle.push !== 'function' ||
    window.adsbygoogle.push !== Array.prototype.push
  );
}

export function resetAdSenseScriptCacheForTests(): void {
  scriptLoadPromises.clear();
}

export function ensureAdSenseScript(adClient: string = ADSENSE_CLIENT_ID): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }

  if (isAdSenseScriptReady()) {
    return Promise.resolve(true);
  }

  const cached = scriptLoadPromises.get(adClient);
  if (cached) {
    return cached;
  }

  const promise = new Promise<boolean>((resolve) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src*="${ADSENSE_SCRIPT_BASE}"]`
    );

    if (existingScript) {
      if (existingScript.dataset.adsenseStatus === 'error') {
        resolve(false);
        return;
      }
      if (existingScript.dataset.adsenseStatus === 'loaded' || isAdSenseScriptReady()) {
        existingScript.dataset.adsenseStatus = 'loaded';
        resolve(true);
        return;
      }

      let settled = false;
      let pollInterval: number | undefined;
      let fallbackTimer: number | undefined;

      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        existingScript.removeEventListener('load', onLoad);
        existingScript.removeEventListener('error', onError);
        if (pollInterval !== undefined) window.clearInterval(pollInterval);
        if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
        resolve(ok);
      };

      const onLoad = () => {
        existingScript.dataset.adsenseStatus = 'loaded';
        finish(true);
      };
      const onError = () => {
        existingScript.dataset.adsenseStatus = 'error';
        finish(false);
      };

      existingScript.addEventListener('load', onLoad);
      existingScript.addEventListener('error', onError);

      // If <head> async script already finished downloading before hydration, poll readiness cleanly
      pollInterval = window.setInterval(() => {
        if (isAdSenseScriptReady()) {
          existingScript.dataset.adsenseStatus = 'loaded';
          finish(true);
        }
      }, 250);

      // Do not falsely mark existing <head> script as 'error' if 'load' already fired pre-hydration
      fallbackTimer = window.setTimeout(() => {
        if (isAdSenseScriptReady()) {
          existingScript.dataset.adsenseStatus = 'loaded';
        }
        finish(true);
      }, 8000);
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = `${ADSENSE_SCRIPT_BASE}?client=${encodeURIComponent(adClient)}`;
    script.crossOrigin = 'anonymous';
    script.dataset.adsenseInjected = 'true';
    script.dataset.adsenseStatus = 'loading';

    script.addEventListener(
      'load',
      () => {
        script.dataset.adsenseStatus = 'loaded';
        resolve(true);
      },
      { once: true }
    );
    script.addEventListener(
      'error',
      () => {
        script.dataset.adsenseStatus = 'error';
        resolve(false);
      },
      { once: true }
    );

    (document.head || document.documentElement).appendChild(script);
  });

  scriptLoadPromises.set(adClient, promise);
  return promise;
}

export const AdContainer: React.FC<AdContainerProps> = ({
  adSlot,
  slotNumber,
  adClient = ADSENSE_CLIENT_ID,
  adFormat,
  adLayout,
  adLayoutKey,
  fullWidthResponsive = true,
  insStyle,
  label = 'Advertisement',
  minHeightClass = 'min-h-[96px] sm:min-h-[104px]',
  placement,
  routeKey = '',
  isConfigured,
  collapseTimeoutMs = 3000,
  fallback,
  className = '',
}) => {
  const effectiveConfigured = isConfigured ?? isConfiguredAdSlotId(adSlot);
  const [adState, setAdState] = useState<AdLoadState>(() =>
    effectiveConfigured ? 'loading' : 'empty'
  );
  const insRef = useRef<HTMLModElement>(null);
  const instanceKey = `${adSlot}-${routeKey}`;

  useEffect(() => {
    setAdState(effectiveConfigured ? 'loading' : 'empty');
  }, [effectiveConfigured, adSlot, adClient, routeKey]);

  useEffect(() => {
    if (!effectiveConfigured || typeof window === 'undefined') {
      return;
    }

    const insEl = insRef.current;
    if (!insEl) return;

    let cancelled = false;
    let pushed = false;
    let rafId = 0;
    let resizeObserver: ResizeObserver | undefined;
    let mutationObserver: MutationObserver | undefined;
    let collapseTimer: number | undefined;
    let blockerCheckTimer: number | undefined;

    const inspectInsState = (): AdLoadState => {
      const status = insEl.getAttribute('data-ad-status');
      if (status === 'unfilled') return 'empty';

      const iframe = insEl.querySelector('iframe');
      const hasVisibleIframe = Boolean(iframe && iframe.getBoundingClientRect().height > 10);
      const hasVisibleContent =
        insEl.children.length > 0 && insEl.getBoundingClientRect().height > 10;

      if (status === 'filled') {
        return hasVisibleIframe || hasVisibleContent ? 'filled' : 'loading';
      }
      if (hasVisibleIframe) {
        return 'filled';
      }
      // Google's "unfill-optimized" (Related Search / Ad Intents fallback) renders a non-iframe <div> inside <ins>
      if (status === 'unfill-optimized' && hasVisibleContent) {
        return 'filled';
      }
      return 'loading';
    };

    const clearTimers = () => {
      if (collapseTimer !== undefined) {
        window.clearTimeout(collapseTimer);
        collapseTimer = undefined;
      }
      if (blockerCheckTimer !== undefined) {
        window.clearTimeout(blockerCheckTimer);
        blockerCheckTimer = undefined;
      }
    };

    const startOptionalCollapseTimer = () => {
      if (collapseTimeoutMs > 0 && collapseTimer === undefined) {
        collapseTimer = window.setTimeout(() => {
          if (cancelled) return;
          if (inspectInsState() !== 'filled') {
            setAdState('empty');
          }
        }, collapseTimeoutMs);
      }

      // Collapse if AdSense script itself was silently blocked and never upgraded window.adsbygoogle
      if (blockerCheckTimer === undefined) {
        blockerCheckTimer = window.setTimeout(() => {
          if (cancelled) return;
          if (
            inspectInsState() !== 'filled' &&
            !insEl.getAttribute('data-adsbygoogle-status') &&
            !isAdSenseScriptReady()
          ) {
            setAdState('empty');
          }
        }, 5000);
      }
    };

    const syncObservedState = () => {
      if (cancelled) return;
      const observed = inspectInsState();
      if (observed === 'filled') {
        clearTimers();
        setAdState('filled');
      } else if (observed === 'empty') {
        clearTimers();
        setAdState('empty');
      }
    };

    if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(() => {
        syncObservedState();
      });
      mutationObserver.observe(insEl, {
        attributes: true,
        attributeFilter: ['data-ad-status', 'data-adsbygoogle-status', 'style'],
        childList: true,
        subtree: true,
      });
    }

    const tryPushAd = () => {
      if (cancelled || pushed) return;

      const observed = inspectInsState();
      if (observed !== 'loading') {
        pushed = true;
        setAdState(observed);
        return;
      }

      if (insEl.getAttribute('data-adsbygoogle-status')) {
        pushed = true;
        startOptionalCollapseTimer();
        return;
      }

      // Prevent AdSense availableWidth=0 errors when hidden (e.g., 728x90 on narrow screens)
      const width = insEl.getBoundingClientRect().width;
      if (insEl.offsetParent === null || width <= 0) {
        return;
      }

      const scriptEl = document.querySelector<HTMLScriptElement>(
        `script[src*="${ADSENSE_SCRIPT_BASE}"]`
      );
      if (scriptEl?.dataset.adsenseStatus === 'error') {
        setAdState('empty');
        return;
      }

      pushed = true;
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = undefined;
      }

      try {
        // Official AdSense async queue: works both before and after adsbygoogle.js executes
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        startOptionalCollapseTimer();
      } catch {
        setAdState('empty');
      }
    };

    ensureAdSenseScript(adClient).then((loaded) => {
      if (cancelled) return;
      if (!loaded) {
        clearTimers();
        setAdState('empty');
      }
    });

    rafId = window.requestAnimationFrame(() => {
      tryPushAd();
      if (!pushed && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          tryPushAd();
        });
        resizeObserver.observe(insEl);
      }
    });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      clearTimers();
      if (resizeObserver) resizeObserver.disconnect();
      if (mutationObserver) mutationObserver.disconnect();
    };
  }, [effectiveConfigured, adClient, adSlot, routeKey, collapseTimeoutMs]);

  const isEmpty = !effectiveConfigured || adState === 'empty';
  const isFilled = effectiveConfigured && adState === 'filled';
  const showFallback = isEmpty && Boolean(fallback);
  const shouldHideShell = isEmpty && !showFallback;
  const showCardChrome = isFilled || showFallback;
  const isInArticle = adLayout === 'in-article';
  const resolvedFormat = adFormat ?? (insStyle ? undefined : 'auto');
  const insClassName = effectiveConfigured
    ? insStyle
      ? 'adsbygoogle'
      : 'adsbygoogle block w-full'
    : insStyle
      ? ''
      : 'block w-full';

  return (
    <div
      role="complementary"
      aria-label={label}
      data-ad-state={adState}
      data-ad-configured={effectiveConfigured ? 'true' : 'false'}
      {...(slotNumber !== undefined ? { 'data-ad-slot-number': String(slotNumber) } : {})}
      {...(placement ? { 'data-ad-placement': placement } : {})}
      {...(fallback ? { 'data-ad-has-fallback': 'true' } : {})}
      hidden={shouldHideShell}
      className={`ad-slot-shell ${
        showCardChrome
          ? 'bg-[#FAFAFA] dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg px-3 py-2.5 sm:px-4 sm:py-3'
          : ''
      } ${shouldHideShell ? 'hidden' : ''} ${className}`}
    >
      {showFallback ? (
        <div className="w-full text-center">{fallback}</div>
      ) : (
        <>
          {isFilled && (
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] dark:text-[#6B7280] text-center mb-1.5 select-none">
              {label}
            </p>
          )}
          <div className={`w-full overflow-x-auto overflow-y-visible text-center ${isFilled ? minHeightClass : ''}`}>
            <ins
              key={instanceKey}
              ref={insRef}
              className={insClassName}
              style={
                insStyle ??
                (isInArticle ? { display: 'block', textAlign: 'center' } : { display: 'block' })
              }
              data-ad-client={adClient}
              data-ad-slot={adSlot}
              {...(resolvedFormat ? { 'data-ad-format': resolvedFormat } : {})}
              {...(adLayout ? { 'data-ad-layout': adLayout } : {})}
              {...(adLayoutKey ? { 'data-ad-layout-key': adLayoutKey } : {})}
              {...(fullWidthResponsive ? { 'data-full-width-responsive': 'true' } : {})}
            />
          </div>
        </>
      )}
    </div>
  );
};
