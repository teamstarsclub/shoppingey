import { useEffect } from 'react';
import { buildSchemaGraphJsonLd, serializeJsonLd } from '../utils/catalogCore';

export interface SchemaMarkupProps {
  id: string;
  schemas: Record<string, unknown>[];
}

/**
 * Synchronizes unified JSON-LD @graph structured data in <head> for Google Rich Results
 * (Product, Review, positiveNotes/negativeNotes, FAQPage, BreadcrumbList, CollectionPage, Organization, WebSite).
 * Preserves matching pre-rendered SSR <script> nodes in place on initial load to avoid
 * DOM teardown flicker during Googlebot rendering.
 */
export function SchemaMarkup({ id, schemas }: SchemaMarkupProps) {
  const hasSchemas = schemas.length > 0;
  const serialized = hasSchemas ? serializeJsonLd(buildSchemaGraphJsonLd(schemas)) : '';

  useEffect(() => {
    const stalePrerenderedSelector =
      id === 'sitewide'
        ? 'script[data-prerendered-schema="sitewide"]'
        : 'script[data-prerendered-schema]:not([data-prerendered-schema="sitewide"])';

    const existingPrerendered = Array.from(
      document.head.querySelectorAll<HTMLScriptElement>(stalePrerenderedSelector)
    );

    const exactPrerenderedMatch =
      hasSchemas &&
      existingPrerendered.length === 1 &&
      existingPrerendered[0].dataset.prerenderedSchema === id &&
      existingPrerendered[0].textContent?.trim() === serialized;

    if (exactPrerenderedMatch) {
      return;
    }

    existingPrerendered.forEach((node) => node.parentNode?.removeChild(node));

    if (!hasSchemas) {
      return;
    }

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.schemaGroup = id;
    script.textContent = serialized;
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [id, hasSchemas, serialized]);

  return null;
}

