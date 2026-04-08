import styles from './status-content.module.css';

import { Trans, useLingui } from '@lingui/react/macro';
import { memo } from 'preact/compat';
import { useMemo } from 'preact/hooks';

import { api } from '../utils/api';
import states from '../utils/states';

import CustomEmoji from './custom-emoji';
import Icon from './icon';
import MathBlock from './math-block';
import Media from './media';
import MediaFirstContainer from './media-first-container';
import MultipleMediaFigure from './multiple-media-figure';
import Poll from './poll';
import PostContent from './post-content';
import StatusCard from './status-card';
import StatusTags from './status-tags';
import TranslationBlock from './translation-block';
import { QuoteStatuses } from './quote-status';
import { getPostText, isTranslateble } from './status-utils';
import useTruncated from '../utils/useTruncated';

interface StatusContentProps {
  status: any;
  instance: string;
  size?: 's' | 'm' | 'l';
  readOnly?: boolean;
  enableTranslate?: boolean;
  forceTranslate?: boolean;
  languageAutoDetected?: string;
  language?: string;
  mediaFirst?: boolean;
  previewMode?: boolean;
  withinContext?: boolean;
  spoilerText?: string;
  sensitive?: boolean;
  content?: string;
  poll?: any;
  mediaAttachments?: any[];
  emojis?: any[];
  card?: any;
  quote?: any;
  tags?: any[];
  filterInfo?: any;
  authenticated?: boolean;
  sameInstance?: boolean;
  onMediaClick?: (e: any, i: number, media: any, status: any) => void;
  quoted?: boolean;
  id: string;
}

function StatusContent({
  status,
  instance,
  size = 'm',
  readOnly = false,
  enableTranslate = false,
  forceTranslate = false,
  languageAutoDetected,
  language,
  mediaFirst = false,
  previewMode = false,
  withinContext = false,
  spoilerText,
  sensitive,
  content,
  poll,
  mediaAttachments = [],
  emojis = [],
  card,
  quote,
  tags,
  filterInfo,
  authenticated = false,
  sameInstance = false,
  onMediaClick,
  quoted = false,
  id,
}: StatusContentProps) {
  const { _, t } = useLingui();
  const { masto } = api({ instance });

  const spoilerContentRef = useTruncated();
  const contentRef = useTruncated();
  const mediaContainerRef = useTruncated();

  const isSizeLarge = size === 'l';
  const hasMediaAttachments = !!mediaAttachments?.length;

  const snapStates = useMemo(() => states, []);

  const showSpoiler =
    previewMode ||
    !!snapStates.spoilers[id];
  const showSpoilerMedia =
    previewMode ||
    !!snapStates.spoilersMedia[id];

  const displayedMediaAttachments = mediaAttachments.slice(
    0,
    isSizeLarge ? undefined : 4,
  );
  const showMultipleMediaCaptions =
    mediaAttachments.length > 1 &&
    displayedMediaAttachments.some(
      (media) => !!media.description && media.description.length < 100,
    );

  const captionChildren = useMemo(() => {
    if (!showMultipleMediaCaptions) return null;
    const attachments = [];
    displayedMediaAttachments.forEach((media, i) => {
      if (!media.description) return;
      const index = attachments.findIndex(
        (attachment) => attachment.media.description === media.description,
      );
      if (index === -1) {
        attachments.push({
          media,
          indices: [i],
        });
      } else {
        attachments[index].indices.push(i);
      }
    });
    return attachments.map(({ media, indices }) => (
      <div
        key={media.id}
        data-caption-index={indices.map((i) => i + 1).join(' ')}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          states.showMediaAlt = {
            alt: media.description,
            lang: language,
          };
        }}
        title={media.description}
      >
        <sup>{indices.map((i) => i + 1).join(' ')}</sup> {media.description}
      </div>
    ));
  }, [showMultipleMediaCaptions, displayedMediaAttachments, language]);

  const { contentTranslation, contentTranslationAutoInline } =
    snapStates.settings;
  if (!contentTranslation) enableTranslate = false;

  const differentLanguage = !!language && language !== 'en';

  return (
    <div
      className={`${styles['content-container']} ${
        spoilerText ||
        sensitive ||
        filterInfo?.action === 'blur'
          ? styles['has-spoiler']
          : ''
      } ${showSpoiler ? styles['show-spoiler'] : ''} ${
        showSpoilerMedia ? styles['show-media'] : ''
      }`}
    >
      {mediaFirst && hasMediaAttachments ? (
        <>
          {!!spoilerText && (
            <>
              <span
                className={`${styles['spoiler-content']} ${styles['media-first-spoiler-content']}`}
                lang={language}
                dir="auto"
                ref={spoilerContentRef}
              >
                <CustomEmoji text={spoilerText} emojis={emojis} />
              </span>
              <button
                className={`light ${styles['spoiler-button']} ${styles['media-first-spoiler-button']} ${
                  showSpoiler ? styles.spoiling : ''
                }`}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (showSpoiler) {
                    delete states.spoilers[id];
                  } else {
                    states.spoilers[id] = true;
                  }
                }}
              >
                <Icon icon={showSpoiler ? 'eye-open' : 'eye-close'} />{' '}
                {showSpoiler ? t`Show less` : t`Show content`}
              </button>
            </>
          )}
          <MediaFirstContainer
            mediaAttachments={mediaAttachments}
            language={language}
            postID={id}
            instance={instance}
          />
          {!!content && (
            <div className={`${styles.content} ${styles['media-first-content']}`} ref={contentRef}>
              <PostContent
                post={status}
                instance={instance}
                previewMode={previewMode}
              />
            </div>
          )}
        </>
      ) : (
        <>
          {!!spoilerText && (
            <>
              <div
                className={`${styles.content} ${styles['spoiler-content']}`}
                lang={language}
                dir="auto"
                ref={spoilerContentRef}
              >
                <p>
                  <CustomEmoji text={spoilerText} emojis={emojis} />
                </p>
              </div>
              {previewMode ? (
                <div className={styles['spoiler-divider']}>
                  <Icon icon="eye-open" /> <Trans>Content warning</Trans>
                </div>
              ) : (
                <button
                  className={`light ${styles['spoiler-button']} ${
                    showSpoiler ? styles.spoiling : ''
                  }`}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (showSpoiler) {
                      delete states.spoilers[id];
                    } else {
                      states.spoilers[id] = true;
                    }
                  }}
                >
                  <Icon icon={showSpoiler ? 'eye-open' : 'eye-close'} />{' '}
                  {showSpoiler ? t`Show less` : t`Show content`}
                </button>
              )}
            </>
          )}
          {!!content && (
            <div
              className={styles.content}
              ref={contentRef}
              inert={!!spoilerText && !showSpoiler ? true : undefined}
            >
              <PostContent
                post={status}
                instance={instance}
                previewMode={previewMode}
              />
            </div>
          )}
          {!!content && (
            <MathBlock
              content={content}
              contentRef={contentRef}
            />
          )}
          {!!poll && (
            <Poll
              lang={language}
              poll={poll}
              readOnly={readOnly || !sameInstance || !authenticated}
              onUpdate={(newPoll) => {
                const sKey = `${instance}-${status.id}`;
                states.statuses[sKey].poll = newPoll;
              }}
              refresh={() => {
                return masto.v1.polls
                  .$select(poll.id)
                  .fetch()
                  .then((pollResponse) => {
                    const sKey = `${instance}-${status.id}`;
                    states.statuses[sKey].poll = pollResponse;
                  })
                  .catch((e) => {}); // Silently fail
              }}
              votePoll={(choices) => {
                return masto.v1.polls
                  .$select(poll.id)
                  .votes.create({
                    choices,
                  })
                  .then((pollResponse) => {
                    const sKey = `${instance}-${status.id}`;
                    states.statuses[sKey].poll = pollResponse;
                  });
              }}
            />
          )}
          {(enableTranslate &&
            isTranslateble(content, emojis) &&
            differentLanguage) || forceTranslate ? (
            <TranslationBlock
              forceTranslate={forceTranslate}
              mini={!isSizeLarge && !withinContext}
              sourceLanguage={language}
              autoDetected={languageAutoDetected}
              text={getPostText(status, {
                maskCustomEmojis: true,
                maskURLs: true,
                hideInlineQuote: true,
              })}
            />
          ) : null}
          {!previewMode &&
            (sensitive ||
              filterInfo?.action === 'blur') &&
            !!mediaAttachments.length &&
            filterInfo?.action === 'blur' && (
              <button
                className={`plain ${styles['spoiler-media-button']} ${
                  showSpoilerMedia ? styles.spoiling : ''
                }`}
                type="button"
                hidden={!!spoilerText}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (showSpoilerMedia) {
                    delete states.spoilersMedia[id];
                  } else {
                    states.spoilersMedia[id] = true;
                  }
                }}
              >
                <Icon
                  icon={showSpoilerMedia ? 'eye-open' : 'eye-close'}
                />{' '}
                <span>
                  {filterInfo?.action === 'blur' && (
                    <small>
                      <Trans>Filtered: {filterInfo?.titlesStr}</Trans>
                      <br />
                    </small>
                  )}
                  {showSpoilerMedia ? t`Show less` : t`Show media`}
                </span>
              </button>
            )}
          {!!mediaAttachments.length &&
            (mediaAttachments.length > 1 &&
            (isSizeLarge || (withinContext && size === 'm')) ? (
              <div className={styles['media-large-container']}>
                {mediaAttachments.map((media, i) => (
                  <div key={media.id} className={`${styles['media-container']} ${styles['media-eq1']}`}>
                    <Media
                      media={media}
                      autoAnimate
                      showCaption
                      allowLongerCaption={!content || isSizeLarge}
                      lang={language}
                      to={`/${instance}/s/${id}?${
                        withinContext ? 'media' : 'media-only'
                      }=${i + 1}`}
                      onClick={
                        onMediaClick
                          ? (e) => onMediaClick(e, i, media, status)
                          : undefined
                      }
                    />
                  </div>
                ))}
              </div>
            ) : (
              <MultipleMediaFigure
                lang={language}
                enabled={showMultipleMediaCaptions}
                captionChildren={captionChildren}
              >
                <div
                  ref={mediaContainerRef}
                  className={`${styles['media-container']} ${styles[`media-eq${mediaAttachments.length}`]} ${
                    mediaAttachments.length > 2 ? styles['media-gt2'] : ''
                  } ${
                    mediaAttachments.length > 4 ? styles['media-gt4'] : ''
                  }`}
                >
                  {displayedMediaAttachments.map((media, i) => (
                    <Media
                      key={media.id}
                      media={media}
                      autoAnimate={isSizeLarge}
                      showCaption={mediaAttachments.length === 1}
                      allowLongerCaption={
                        !content && mediaAttachments.length === 1
                      }
                      lang={language}
                      altIndex={
                        showMultipleMediaCaptions &&
                        !!media.description &&
                        i + 1
                      }
                      to={`/${instance}/s/${id}?${
                        withinContext ? 'media' : 'media-only'
                      }=${i + 1}`}
                      onClick={
                        onMediaClick
                          ? (e) => {
                              onMediaClick(e, i, media, status);
                            }
                          : undefined
                      }
                      checkAspectRatio={mediaAttachments.length === 1}
                    />
                  ))}
                </div>
              </MultipleMediaFigure>
            ))}
          <QuoteStatuses
            id={id}
            instance={instance}
            level={quoted}
            collapsed={!isSizeLarge && !withinContext}
            fallbackQuote={quote}
          />
          {!!card &&
            /^https/i.test(card?.url) &&
            !sensitive &&
            !spoilerText &&
            !poll &&
            !mediaAttachments.length &&
            !snapStates.statusQuotes[`${instance}-${id}`] && (
              <StatusCard
                card={card}
                selfReferential={
                  card?.url === status.url || card?.url === status.uri
                }
                selfAuthor={card?.authors?.some(
                  (a) => a.account?.url === status.account?.url,
                )}
                instance={instance}
              />
            )}
          {size !== 's' && <StatusTags tags={tags} content={content} />}
        </>
      )}
    </div>
  );
}

export default memo(StatusContent);
