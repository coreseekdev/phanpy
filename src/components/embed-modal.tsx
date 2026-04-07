import styles from './embed-modal.module.css';

import { Trans, useLingui } from '@lingui/react/macro';
import type { ComponentProps } from 'preact';

import Icon from './icon';

interface EmbedModalProps {
  html: string;
  url?: string;
  width?: number;
  height?: number;
  onClose?: () => void;
}

function EmbedModal({ html, url, width, height, onClose = () => {} }: EmbedModalProps) {
  const { t } = useLingui();
  return (
    <div class={styles['embed-modal-container']}>
      <div class={styles['top-controls']}>
        <button type="button" class="light" onClick={() => onClose()}>
          <Icon icon="x" alt={t`Close`} />
        </button>
        {url && (
          <a href={url} target="_blank" rel="noopener" class="button plain">
            <span>
              <Trans>Open in new window</Trans>
            </span>{' '}
            <Icon icon="external" />
          </a>
        )}
      </div>
      <div
        class={styles['embed-content']}
        dangerouslySetInnerHTML={{ __html: html }}
        style={{
          '--width': width + 'px',
          '--height': height + 'px',
          '--aspect-ratio': `${width}/${height}`,
        }}
      />
    </div>
  );
}

export default EmbedModal;
