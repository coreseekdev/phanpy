import styles from './drafts.module.css';

import { Trans, useLingui } from '@lingui/react/macro';
import { useEffect, useMemo, useReducer, useState } from 'react';

import { api } from '../utils/api';
import db from '../utils/db';
import niceDateTime from '../utils/nice-date-time';
import states from '../utils/states';
import { getCurrentAccountNS } from '../utils/store-utils';

import type { Status } from 'masto';

import Icon from './icon';
import Loader from './loader';
import MenuConfirm from './menu-confirm';

interface DraftData {
  key: string;
  updatedAt: string;
  draftStatus: {
    status?: string;
    spoilerText?: string;
    poll?: Record<string, unknown>;
    mediaAttachments?: Array<Record<string, unknown>>;
  };
  replyTo?: {
    id: string;
    account: {
      id: string;
      username: string;
      acct: string;
    };
  };
  quote?: {
    id: string;
  };
}

interface DraftsProps {
  onClose?: () => void;
}

function Drafts({ onClose }: DraftsProps) {
  const { t } = useLingui();
  const { masto } = api();
  const [uiState, setUIState] = useState<string>('default');
  const [drafts, setDrafts] = useState<DraftData[]>([]);
  const [reloadCount, reload] = useReducer((c: number) => c + 1, 0);

  useEffect(() => {
    setUIState('loading');
    (async () => {
      try {
        const keys = await db.drafts.keys();
        if (keys.length) {
          const ns = getCurrentAccountNS();
          const ownKeys = keys.filter((key) => key.startsWith(ns));
          if (ownKeys.length) {
            const drafts = await db.drafts.getMany(ownKeys);
            drafts.sort(
              (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
            );
            setDrafts(drafts);
          } else {
            setDrafts([]);
          }
        } else {
          setDrafts([]);
        }
        setUIState('default');
      } catch (e) {
        console.error(e);
        setUIState('error');
      }
    })();
  }, [reloadCount]);

  const hasDrafts = drafts?.length > 0;

  return (
    <div class="sheet">
      {!!onClose && (
        <button type="button" class="sheet-close" onClick={onClose}>
          <Icon icon="x" alt={t`Close`} />
        </button>
      )}
      <header>
        <h2>
          <Trans>Unsent drafts</Trans>{' '}
          <Loader abrupt hidden={uiState !== 'loading'} />
        </h2>
        {hasDrafts && (
          <div class="insignificant">
            <Trans>
              Looks like you have unsent drafts. Let's continue where you left
              off.
            </Trans>
          </div>
        )}
      </header>
      <main>
        {hasDrafts ? (
          <>
            <ul class={styles['drafts-list']}>
              {drafts.map((draft) => {
                const { updatedAt, key, draftStatus, replyTo, quote } = draft;
                const updatedAtDate = new Date(updatedAt);
                return (
                  <li key={updatedAt}>
                    <div class={styles['mini-draft-meta']}>
                      <b>
                        <Icon icon={replyTo ? 'reply' : 'quill'} size="s" />{' '}
                        <time>
                          {!!replyTo && (
                            <>
                              <span class="bidi-isolate">
                                @{replyTo.account.acct}
                              </span>
                              <br />
                            </>
                          )}
                          {niceDateTime(updatedAtDate)}
                        </time>
                      </b>
                      <MenuConfirm
                        confirmLabel={
                          <span>
                            <Trans>Delete this draft?</Trans>
                          </span>
                        }
                        menuItemClassName="danger"
                        align="end"
                        disabled={uiState === 'loading'}
                        onClick={() => {
                          (async () => {
                            try {
                              await db.drafts.del(key);
                              reload();
                            } catch (e) {
                              alert(t`Error deleting draft! Please try again.`);
                            }
                          })();
                        }}
                      >
                        <button
                          type="button"
                          class="small light"
                          disabled={uiState === 'loading'}
                        >
                          <Trans>Delete...</Trans>
                        </button>
                      </MenuConfirm>
                    </div>
                    <button
                      type="button"
                      disabled={uiState === 'loading'}
                      class={styles['draft-item']}
                      onClick={async () => {
                        let replyToStatus: Status | undefined;
                        let quoteStatus: Status | undefined;
                        if (replyTo?.id || quote?.id) {
                          setUIState('loading');
                          if (replyTo) {
                            try {
                              replyToStatus = await masto.v1.statuses
                                .$select(replyTo.id)
                                .fetch();
                            } catch (e) {
                              console.error(e);
                              alert(t`Error fetching reply-to status!`);
                              setUIState('default');
                              return;
                            }
                          }
                          if (quote) {
                            try {
                              quoteStatus = await masto.v1.statuses
                                .$select(quote.id)
                                .fetch();
                            } catch (e) {
                              console.error(e);
                              alert(t`Error fetching quoted status!`);
                              setUIState('default');
                            }
                          }
                          setUIState('default');
                        }
                        window.__COMPOSE__ = {
                          draftStatus,
                          replyToStatus,
                          quoteStatus,
                        };
                        states.showCompose = true;
                        states.showDrafts = false;
                      }}
                    >
                      <MiniDraft draft={draft} />
                    </button>
                  </li>
                );
              })}
            </ul>
            {drafts.length > 1 && (
              <p>
                <MenuConfirm
                  confirmLabel={
                    <span>
                      <Trans>Delete all drafts?</Trans>
                    </span>
                  }
                  menuItemClassName="danger"
                  disabled={uiState === 'loading'}
                  onClick={() => {
                    (async () => {
                      setUIState('loading');
                      try {
                        await db.drafts.delMany(
                          drafts.map((draft) => draft.key),
                        );
                        setUIState('default');
                        reload();
                      } catch (e) {
                        console.error(e);
                        alert(t`Error deleting drafts! Please try again.`);
                        setUIState('error');
                      }
                    })();
                  }}
                >
                  <button
                    type="button"
                    class="light danger"
                    disabled={uiState === 'loading'}
                  >
                    <Trans>Delete all...</Trans>
                  </button>
                </MenuConfirm>
              </p>
            )}
          </>
        ) : (
          <p>
            <Trans>No drafts found.</Trans>
          </p>
        )}
      </main>
    </div>
  );
}

interface MiniDraftProps {
  draft: DraftData;
}

function MiniDraft({ draft }: MiniDraftProps) {
  const { t } = useLingui();
  const { draftStatus, quote } = draft;
  const { status, spoilerText, poll, mediaAttachments } = draftStatus;
  const hasPoll = (poll?.options as unknown[])?.length > 0;
  const hasMedia = (mediaAttachments)?.length > 0;
  const hasQuote = !!quote?.id;
  const hasPollOrMedia = hasPoll || hasMedia || hasQuote;
  const firstImageMedia = useMemo(() => {
    if (!hasMedia) return;
    const image = mediaAttachments!.find((media) => /image/.test((media as Record<string, unknown>).type as string));
    if (!image) return;
    const { fileData, type, file, url } = image as Record<string, unknown>;
    if (fileData) {
      const blob = new Blob([fileData as ArrayBuffer], { type: type as string });
      return URL.createObjectURL(blob);
    }
    if (file) return URL.createObjectURL(file as File);
    return (url as string) || null;
  }, [hasMedia, mediaAttachments]);

  useEffect(() => {
    return () => {
      if (firstImageMedia?.startsWith('blob:')) {
        URL.revokeObjectURL(firstImageMedia);
      }
    };
  }, [firstImageMedia]);

  return (
    <>
      <div class={styles['mini-draft']}>
        {hasPollOrMedia && (
          <div
            class={`${styles['mini-draft-aside']} ${firstImageMedia ? styles['has-image'] : ''}`}
            style={
              firstImageMedia
                ? {
                    '--bg-image': `url(${firstImageMedia})`,
                  }
                : {}
            }
          >
            {hasPoll && <Icon icon="poll" alt={t`Poll`} />}
            {hasMedia && (
              <span>
                <Icon icon="attachment" alt={t`Media`} />{' '}
                <small>{mediaAttachments?.length}</small>
              </span>
            )}
            {hasQuote && <Icon icon="quote" alt={t`Quote`} />}
          </div>
        )}
        <div class={styles['mini-draft-main']}>
          {!!spoilerText && <div class={styles['mini-draft-spoiler']}>{spoilerText}</div>}
          {!!status && <div class={styles['mini-draft-status']}>{status}</div>}
        </div>
      </div>
    </>
  );
}

export default Drafts;
