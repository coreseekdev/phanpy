import styles from './quote-chain-modal.module.css';

import { Trans, useLingui } from '@lingui/react/macro';
import type { Status } from 'masto';
import { useEffect, useRef, useState } from 'preact/hooks';

import { api } from '../utils/api';
import { getStatus } from '../utils/states';
import useTruncated from '../utils/useTruncated';

import Icon from './icon';
import Link from './link';
import Loader from './loader';
import Status from './status';

function TruncatedLink(props: Record<string, unknown>) {
  const { t } = useLingui();
  const ref = useTruncated();
  return <Link {...props} data-read-more={t`Read more →`} ref={ref} />;
}

const FETCH_DELAY = 500;
const BATCH_LIMIT = 30;

interface QuoteChainModalProps {
  statusId: string;
  instance: string;
  onClose?: () => void;
}

export default function QuoteChainModal({
  statusId,
  instance,
  onClose = () => {},
}: QuoteChainModalProps) {
  const { t } = useLingui();
  const { masto } = api();

  const [posts, setPosts] = useState<Status[]>([]);
  const [uiState, setUIState] = useState<string>('default');
  const [nextPostID, setNextPostID] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchQuoteChain = async (postID: string) => {
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setUIState('loading');
    let fetchCount = 0;
    let currentPostID = postID;

    while (currentPostID && !signal.aborted && fetchCount < BATCH_LIMIT) {
      if (posts.some((p) => p.id === currentPostID)) {
        break;
      }

      let fullStatus = getStatus(currentPostID, instance) as Status | undefined;
      const cached = !!fullStatus;

      if (!cached) {
        try {
          fullStatus = await masto.v1.statuses.$select(currentPostID).fetch() as Status;
          fetchCount++;
        } catch (e) {
          console.error('Error fetching quote:', e);
          setUIState('error');
          break;
        }
      }

      setPosts((prev) => [...prev, fullStatus!]);

      currentPostID =
        (fullStatus as any)?.quote?.quotedStatusId || (fullStatus as any)?.quote?.quotedStatus?.id;

      if (
        !cached &&
        currentPostID &&
        !signal.aborted &&
        fetchCount < BATCH_LIMIT
      ) {
        await new Promise((resolve) => setTimeout(resolve, FETCH_DELAY));
      }
    }

    if (!signal.aborted) {
      setNextPostID(currentPostID || null);
      setUIState('default');
    }
  };

  useEffect(() => {
    fetchQuoteChain(statusId);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [statusId]);

  return (
    <div id="quote-chain-modal" class="sheet" tabindex="-1">
      {onClose && (
        <button type="button" class="sheet-close" onClick={onClose}>
          <Icon icon="x" alt={t`Close`} />
        </button>
      )}
      <header>
        <b>
          <Trans>Quote chain</Trans>
        </b>{' '}
        {posts.length > 0 && (
          <small class="tag insignificant collapsed">
            {posts.length}
            {(!!nextPostID || uiState === 'loading') && '+'}
          </small>
        )}
      </header>
      <main>
        <ul class={styles['quoted-posts-list']}>
          {posts.map((post) => (
            <li key={post.id} class={styles['quoted-post-item']}>
              <TruncatedLink
                to={instance ? `/${instance}/s/${post.id}` : `/s/${post.id}`}
                class="status-link"
                onContextMenu={(e: MouseEvent) => {
                  const postEl = (e.target as HTMLElement).querySelector('.status');
                  if (postEl) {
                    if (e.metaKey) return;
                    e.preventDefault();
                    postEl.dispatchEvent(
                      new MouseEvent('contextmenu', {
                        clientX: e.clientX,
                        clientY: e.clientY,
                      }),
                    );
                  }
                }}
              >
                <Status
                  status={post}
                  instance={instance}
                  size="s"
                  readOnly
                  showCommentCount
                  showQuoteCount={(c: number) => c > 1}
                />
              </TruncatedLink>
            </li>
          ))}
        </ul>
        {uiState === 'error' ? (
          <p class="ui-state">
            <Trans>Failed to unwrap quote chain</Trans>
          </p>
        ) : uiState === 'loading' ? (
          <p class="ui-state">
            <Loader abrupt />
          </p>
        ) : nextPostID ? (
          <button
            type="button"
            class="light block"
            onClick={() => {
              fetchQuoteChain(nextPostID);
            }}
          >
            <Icon icon="arrow-down" /> <Trans>Continue unwrapping…</Trans>
          </button>
        ) : (
          <p class="ui-state insignificant">
            <Trans>The end.</Trans>
          </p>
        )}
      </main>
    </div>
  );
}
