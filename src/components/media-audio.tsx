import { memo } from 'preact/compat';

import formatDuration from '../utils/format-duration';

import AltBadge from './alt-badge';
import Icon from './icon';

interface MediaAudioProps {
  class?: string;
  media: any;
  lang?: string;
  showOriginal?: boolean;
  showCaption?: boolean;
  altIndex?: number;
  onClick?: (e: MouseEvent) => void;
  Parent: any;
  orientation: string | null;
  mediaStyles: any;
  width?: number;
  height?: number;
  showInlineDesc: boolean;
  description?: string | null;
}

function MediaAudio({
  class: className = '',
  media,
  lang,
  showOriginal,
  altIndex,
  onClick,
  Parent,
  orientation,
  mediaStyles,
  width,
  height,
  showInlineDesc,
  description,
}: MediaAudioProps) {
  let { previewUrl, remoteUrl, url, meta } = media;
  const { original = {} as any } = meta || {};

  const formattedDuration = formatDuration(original.duration);

  return (
    <Parent
      class={`media media-audio ${className}`}
      data-formatted-duration={!showOriginal ? formattedDuration : undefined}
      data-has-alt={!showInlineDesc || undefined}
      onClick={onClick}
      style={!showOriginal && mediaStyles}
    >
      {showOriginal ? (
        previewUrl ? (
          <video
            src={(remoteUrl || url) + '#t=0.1'}
            width={width}
            height={height}
            data-orientation={orientation}
            poster={previewUrl}
            style={{
              background: `url(${previewUrl}) center/cover`,
              aspectRatio: `${width}/${height}`,
            }}
            preload="metadata"
            controls
            controlsList="nofullscreen"
            autoPlay
            playsInline
          />
        ) : (
          <audio src={remoteUrl || url} preload="none" controls autoPlay />
        )
      ) : previewUrl ? (
        <img
          src={previewUrl}
          alt={showInlineDesc ? '' : description}
          width={width}
          height={height}
          data-orientation={orientation}
          loading="lazy"
          onError={(e: Event) => {
            try {
              (e.target as HTMLElement)?.remove?.();
            } catch (e) {}
          }}
        />
      ) : null}
      {!showOriginal && (
        <>
          <div class="media-play">
            <Icon icon="play" size="xl" alt="▶" />
          </div>
          {!showInlineDesc && (
            <AltBadge alt={description} lang={lang} index={altIndex} />
          )}
        </>
      )}
    </Parent>
  );
}

export default memo(MediaAudio);
