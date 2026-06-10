import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  path?: string;
}

export function SEO({ title, description, path }: SEOProps) {
  const siteTitle = 'LyricDrop – Create Lyric Videos From Timestamped Lyrics';
  const defaultDesc = 'Create lyric videos and lyric slides from timestamped lyrics. Upload LRC files, paste synced lyrics, search lyrics through LRCLIB, customize layouts, and export videos or image slides instantly.';
  
  const finalTitle = title ? `${title} – LyricDrop` : siteTitle;
  const finalDesc = description || defaultDesc;
  const canonicalUrl = `https://lyric-drop.vercel.app${path || ''}`;
  const ogImageUrl = 'https://lyric-drop.vercel.app/og-image.jpg?v=3';

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{finalTitle}</title>
      <meta name="description" content={finalDesc} />
      <link rel="canonical" href={canonicalUrl} />
      
      {/* Theme & Icons (Ensures consistency across all routes) */}
      <meta name="theme-color" content="#89ef00" />
      <link rel="icon" type="image/x-icon" href="https://lyric-drop.vercel.app/favicon.ico" />
      <link rel="icon" type="image/png" sizes="16x16" href="https://lyric-drop.vercel.app/favicon-16x16.png" />
      <link rel="icon" type="image/png" sizes="32x32" href="https://lyric-drop.vercel.app/favicon-32x32.png" />
      <link rel="icon" type="image/png" sizes="48x48" href="https://lyric-drop.vercel.app/favicon-48x48.png" />
      <link rel="apple-touch-icon" href="https://lyric-drop.vercel.app/apple-touch-icon.png" />
      <link rel="manifest" href="https://lyric-drop.vercel.app/site.webmanifest" />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDesc} />
      <meta property="og:image" content={ogImageUrl} />
      <meta property="og:image:secure_url" content={ogImageUrl} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="LyricDrop Open Graph Preview" />
      <meta property="og:site_name" content="LyricDrop" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:domain" content="lyric-drop.vercel.app" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDesc} />
      <meta name="twitter:image" content={ogImageUrl} />
      <meta name="twitter:image:alt" content="LyricDrop Open Graph Preview" />
    </Helmet>
  );
}
