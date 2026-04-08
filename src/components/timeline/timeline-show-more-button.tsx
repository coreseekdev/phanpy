import { Trans } from '@lingui/react/macro';
import { InView } from 'react-intersection-observer';

interface TimelineShowMoreButtonProps {
  scrollableRef: React.RefObject<HTMLElement>;
  onClick: () => void;
}

export default function TimelineShowMoreButton({
  scrollableRef,
  onClick,
}: TimelineShowMoreButtonProps) {
  return (
    <InView
      root={scrollableRef.current}
      rootMargin={`0px 0px ${screen.height * 1.5}px 0px`}
      onChange={(inView) => {
        if (inView) {
          onClick();
        }
      }}
    >
      <button
        type="button"
        class="plain block"
        onClick={onClick}
        style={{ marginBlockEnd: '6em' }}
      >
        <Trans>Show more…</Trans>
      </button>
    </InView>
  );
}
