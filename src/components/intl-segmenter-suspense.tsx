import { shouldPolyfill } from '@formatjs/intl-segmenter/should-polyfill.js';
import { Suspense } from 'preact/compat';
import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';

import Loader from './loader';

const supportsIntlSegmenter = !shouldPolyfill();

// Preload IntlSegmenter
setTimeout(() => {
  queueMicrotask(() => {
    if (!supportsIntlSegmenter) {
      import('@formatjs/intl-segmenter/polyfill-force.js').catch(() => {});
    }
  });
}, 1000);

interface IntlSegmenterSuspenseProps {
  children: ComponentChildren;
}

export default function IntlSegmenterSuspense({ children }: IntlSegmenterSuspenseProps): JSX.Element {
  if (supportsIntlSegmenter) {
    return <Suspense fallback={<Loader />}>{children}</Suspense>;
  }

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [polyfillLoaded, setPolyfillLoaded] = useState(false);
  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    (async () => {
      await import('@formatjs/intl-segmenter/polyfill-force.js');
      setPolyfillLoaded(true);
    })();
  }, []);

  return polyfillLoaded ? (
    <Suspense fallback={<Loader />}>{children}</Suspense>
  ) : (
    <Loader />
  );
}
