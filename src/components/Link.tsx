import React from 'react';
import { prefetchClientRoute } from '../utils/routePrefetch';
import { navigateTo, withBasePath } from '../utils/router';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export const Link: React.FC<LinkProps> = ({
  to,
  onClick,
  onMouseEnter,
  onFocus,
  onTouchStart,
  children,
  ...rest
}) => {
  const isExternal =
    to.startsWith('http://') || to.startsWith('https://') || to.startsWith('mailto:');
  const isHashOnly = to.startsWith('#');
  const resolvedHref = isExternal || isHashOnly ? to : withBasePath(to);

  const triggerPrefetch = () => {
    if (!isExternal && !isHashOnly) {
      prefetchClientRoute(to);
    }
  };

  const handleMouseEnter = (event: React.MouseEvent<HTMLAnchorElement>) => {
    triggerPrefetch();
    onMouseEnter?.(event);
  };

  const handleFocus = (event: React.FocusEvent<HTMLAnchorElement>) => {
    triggerPrefetch();
    onFocus?.(event);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLAnchorElement>) => {
    triggerPrefetch();
    onTouchStart?.(event);
  };

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(event);
    }
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      rest.target === '_blank'
    ) {
      return;
    }

    if (isExternal || isHashOnly) {
      return;
    }

    event.preventDefault();
    navigateTo(to);
  };

  return (
    <a
      href={resolvedHref}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onFocus={handleFocus}
      onTouchStart={handleTouchStart}
      {...rest}
    >
      {children}
    </a>
  );
};
