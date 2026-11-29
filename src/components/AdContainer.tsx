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

function isAdSenseScriptReady(): boolean {
  if (typeof window === 'undefined' || !window.adsbygoogle) return false;
  return (
    Boolean(window.adsbygoogle.loaded) ||
    typeof window.adsbygoogle.push !== 'function' ||
    window.adsbygoogle.push !== Array.prototype.push
  );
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
      if (existingScript.dataset.adsenseStatus === 'loaded' || isAdSenseScriptReady()) {
        existingScript.dataset.adsenseStatus = 'loaded';
        resolve(true);
        return;
      }
      if (existingScript.dataset.adsenseStatus === 'error') {
        resolve(false);
        return;
      }

      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        existingScript.removeEventListener('load', onLoad);
        existingScript.removeEventListener('error', onError);
        window.clearTimeout(readyFallbackTimer);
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

      // If <head> async script already settled before hydration, inspect actual readiness
      const readyFallbackTimer = window.setTimeout(() => {
        const ready = isAdSenseScriptReady();
        existingScript.dataset.adsenseStatus = ready ? 'loaded' : 'error';
        finish(ready);
      }, 1500);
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
  collapseTimeoutMs = 6000,
  fallback,
  className = '',
}) => {
  const effectiveConfigured = isConfigured ?? isConfiguredAdSlotId(adSlot);
  const [adState, setAdState] = useState<AdLoadState>(() =>
    effectiveConfigured ? 'loading' : 'empty'
  );
  const insRef = useRef<HTMLModElement>(null);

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

    const inspectInsState = (): AdLoadState => {
      const status = insEl.getAttribute('data-ad-status');
      if (status === 'unfilled') return 'empty';
      if (status === 'filled') return 'filled';
      const iframe = insEl.querySelector('iframe');
      if (iframe && iframe.getBoundingClientRect().height > 0) {
        return 'filled';
      }
      return 'loading';
    };

    const startCollapseTimer = () => {
      if (collapseTimeoutMs <= 0 || collapseTimer !== undefined) return;
      collapseTimer = window.setTimeout(() => {
        if (cancelled) return;
        const current = inspectInsState();
        if (current === 'loading') {
          setAdState('empty');
        }
      }, collapseTimeoutMs);
    };

    const syncObservedState = () => {
      if (cancelled) return;
      const observed = inspectInsState();
      if (observed === 'filled') {
        if (collapseTimer !== undefined) {
          window.clearTimeout(collapseTimer);
          collapseTimer = undefined;
        }
        setAdState('filled');
      } else if (observed === 'empty') {
        if (collapseTimer !== undefined) {
          window.clearTimeout(collapseTimer);
          collapseTimer = undefined;
        }
        setAdState('empty');
      }
    };

    if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(() => {
        syncObservedState();
      });
      mutationObserver.observe(insEl, {
        attributes: true,
        attributeFilter: ['data-ad-status', 'data-adsbygoogle-status'],
        childList: true,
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
        startCollapseTimer();
        return;
      }

      // Prevent AdSense availableWidth=0 errors when hidden (e.g., lg-only sidebar on mobile)
      const width = insEl.getBoundingClientRect().width;
      if (insEl.offsetParent === null || width <= 0) {
        return;
      }

      pushed = true;
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = undefined;
      }

      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
        startCollapseTimer();
      } catch {
        setAdState('empty');
      }
    };

    ensureAdSenseScript(adClient).then((loaded) => {
      if (cancelled) return;
      if (!loaded) {
        setAdState('empty');
        return;
      }

      rafId = window.requestAnimationFrame(() => {
        tryPushAd();
        if (!pushed && typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(() => {
            tryPushAd();
          });
          resizeObserver.observe(insEl);
        }
      });
    });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (collapseTimer !== undefined) window.clearTimeout(collapseTimer);
      if (resizeObserver) resizeObserver.disconnect();
      if (mutationObserver) mutationObserver.disconnect();
    };
  }, [effectiveConfigured, adClient, adSlot, routeKey, collapseTimeoutMs]);

  const isEmpty = !effectiveConfigured || adState === 'empty';
  const showFallback = isEmpty && Boolean(fallback);
  const shouldHideShell = isEmpty && !showFallback;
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
      key={`${placement ?? adSlot}-${routeKey}`}
      role="complementary"
      aria-label={label}
      data-ad-state={adState}
      data-ad-configured={effectiveConfigured ? 'true' : 'false'}
      {...(slotNumber !== undefined ? { 'data-ad-slot-number': String(slotNumber) } : {})}
      {...(placement ? { 'data-ad-placement': placement } : {})}
      {...(fallback ? { 'data-ad-has-fallback': 'true' } : {})}
      hidden={shouldHideShell}
      className={`ad-slot-shell bg-[#FAFAFA] dark:bg-[#131B24] border border-[#E5E7EB] dark:border-[#283442] rounded-lg px-3 py-2.5 sm:px-4 sm:py-3 ${
        shouldHideShell ? 'hidden' : ''
      } ${className}`}
    >
      {showFallback ? (
        <div className="w-full text-center">{fallback}</div>
      ) : (
        <>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] dark:text-[#6B7280] text-center mb-1.5 select-none">
            {label}
          </p>
          <div className={`w-full overflow-hidden text-center ${isEmpty ? '' : minHeightClass}`}>
            <ins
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
