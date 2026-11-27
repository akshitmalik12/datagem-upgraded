import React, { useEffect } from 'react';

export default function SEO({ 
  title, 
  description, 
  path = '', 
  keywords,
  image = 'https://www.datagem.app/og-image.jpg',
  type = 'website',
  schema,
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
}) {
  useEffect(() => {
    // 1. Page Title
    if (title) {
      document.title = title;
    }

    // Helper for meta tags
    const setMeta = (name, content, isProperty = false) => {
      if (!content) return;
      const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (isProperty) el.setAttribute('property', name);
        else el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // 2. Standard Meta
    if (description) {
      setMeta('description', description);
      setMeta('og:description', description, true);
      setMeta('twitter:description', description);
    }

    if (title) {
      setMeta('og:title', title, true);
      setMeta('twitter:title', title);
    }

    if (keywords) {
      setMeta('keywords', keywords);
    }

    setMeta('robots', robots);

    // 3. Canonical URL
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = `https://www.datagem.app${cleanPath === '/' ? '' : cleanPath}`;
    
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl || 'https://www.datagem.app/');

    // 4. Open Graph & Twitter Card
    setMeta('og:url', canonicalUrl || 'https://www.datagem.app/', true);
    setMeta('og:type', type, true);
    setMeta('og:site_name', 'DataGem', true);
    setMeta('og:image', image, true);
    setMeta('og:image:width', '1200', true);
    setMeta('og:image:height', '630', true);

    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:site', '@datagem_app');
    setMeta('twitter:image', image);

    // 5. JSON-LD Structured Data
    if (schema) {
      let script = document.querySelector('script[data-schema="datagem-page-schema"]');
      if (!script) {
        script = document.createElement('script');
        script.setAttribute('type', 'application/ld+json');
        script.setAttribute('data-schema', 'datagem-page-schema');
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(schema);
    }
  }, [title, description, path, keywords, image, type, schema, robots]);

  return null;
}
