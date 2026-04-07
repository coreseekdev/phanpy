import { shouldPolyfill } from '@formatjs/intl-segmenter/should-polyfill.js';
import { ComponentType } from 'preact';
import { useEffect, useState } from 'preact/hooks';

import Loader from './loader';

const supportsIntlSegmenter = !shouldPolyfill();

function importIntlSegmenter() {
  if (!supportsIntlSegmenter) {
    return import('@formatjs/intl-segmenter/polyfill-force.js').catch(() => {});
  }
}

function importCompose() {
  return import('./compose');
}

export async function preload() {
  try {
    await importIntlSegmenter();
    importCompose();
  } catch (e) {
    console.error(e);
  }
}

export default function ComposeSuspense(props: Record<string, unknown>) {
  const [Compose, setCompose] = useState<ComponentType<Record<string, unknown>> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        if (supportsIntlSegmenter) {
          const component = await importCompose();
          setCompose(component.default);
        } else {
          await importIntlSegmenter();
          const component = await importCompose();
          setCompose(component.default);
        }
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  return Compose ? <Compose {...props} /> : <Loader />;
}
