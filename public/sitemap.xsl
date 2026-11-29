<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="2.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes" />
  <xsl:template match="/">
    <html lang="en">
      <head>
        <title>XML Sitemap — Shoppingey.com</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="robots" content="noindex, follow" />
        <style type="text/css">
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111827; background: #F3F4F6; margin: 0; padding: 32px 20px; }
          .wrap { max-width: 1120px; margin: 0 auto; background: #ffffff; border: 1px solid #E5E7EB; border-radius: 10px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
          header { background: #131921; color: #ffffff; padding: 24px 28px; border-bottom: 3px solid #F59E0B; }
          header h1 { margin: 0 0 6px; font-size: 22px; font-weight: 700; }
          header p { margin: 0; font-size: 13px; color: #D1D5DB; }
          .meta { padding: 14px 28px; background: #F9FAFB; border-bottom: 1px solid #E5E7EB; font-size: 13px; color: #374151; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          th { text-align: left; padding: 12px 18px; background: #F9FAFB; color: #4B5563; font-weight: 600; border-bottom: 1px solid #E5E7EB; }
          td { padding: 10px 18px; border-bottom: 1px solid #F3F4F6; vertical-align: middle; }
          tr:hover td { background: #FFFBEB; }
          a { color: #0F766E; text-decoration: none; font-weight: 500; word-break: break-all; }
          a:hover { text-decoration: underline; }
          .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #FEF3C7; color: #92400E; font-family: ui-monospace, monospace; }
          .date { font-family: ui-monospace, monospace; color: #4B5563; white-space: nowrap; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <header>
            <h1>Shoppingey.com — Google Search XML Sitemap</h1>
            <p>Canonical indexable URLs and product imagery structured for Googlebot &amp; Google Images.</p>
          </header>
          <div class="meta">
            Total indexable URLs: <strong><xsl:value-of select="count(sitemap:urlset/sitemap:url)" /></strong>
            &#160;|&#160;
            Indexed image assets: <strong><xsl:value-of select="count(sitemap:urlset/sitemap:url/image:image)" /></strong>
          </div>
          <table>
            <thead>
              <tr>
                <th>URL</th>
                <th>Images</th>
                <th>Last Modified</th>
              </tr>
            </thead>
            <tbody>
              <xsl:for-each select="sitemap:urlset/sitemap:url">
                <tr>
                  <td>
                    <a href="{sitemap:loc}"><xsl:value-of select="sitemap:loc" /></a>
                  </td>
                  <td>
                    <xsl:choose>
                      <xsl:when test="count(image:image) &gt; 0">
                        <span class="badge"><xsl:value-of select="count(image:image)" /> image</span>
                      </xsl:when>
                      <xsl:otherwise>—</xsl:otherwise>
                    </xsl:choose>
                  </td>
                  <td class="date"><xsl:value-of select="sitemap:lastmod" /></td>
                </tr>
              </xsl:for-each>
            </tbody>
          </table>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
