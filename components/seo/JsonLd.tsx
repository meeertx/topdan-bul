import * as React from 'react';

interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Schema.org JSON-LD yapısal veri enjektörü.
 * `</script>` kapanışını güvenli şekilde kaçırır.
 */
export function JsonLd({ data }: JsonLdProps) {
  const safeJson = JSON.stringify(data).replace(/</g, '\\u003c');
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
