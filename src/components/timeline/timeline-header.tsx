import { Trans } from '@lingui/react/macro';
import { forwardRef } from 'preact/compat';

import Icon from '../icon';
import Link from '../link';
import NavMenu from '../nav-menu';

interface TimelineHeaderProps {
  title?: any;
  titleComponent?: any;
  headerStart?: any;
  headerEnd?: any;
  uiState: string;
  showNewPostsIndicator: boolean;
  onLoadNewPosts: () => void;
  onScrollToTop: () => void;
  onRefresh: () => void;
}

const TimelineHeader = forwardRef<
  HTMLElement,
  TimelineHeaderProps
>(({
  title,
  titleComponent,
  headerStart,
  headerEnd,
  uiState,
  showNewPostsIndicator,
  onLoadNewPosts,
  onScrollToTop,
  onRefresh,
}, ref) => {
  return (
    <header
      ref={ref}
      onClick={(e) => {
        if (!e.target.closest('a, button')) {
          onScrollToTop();
        }
      }}
      onDblClick={(e) => {
        if (!e.target.closest('a, button')) {
          onRefresh();
        }
      }}
      class={uiState === 'loading' ? 'loading' : ''}
    >
      <div class="header-grid">
        <div class="header-side">
          <NavMenu />
          {headerStart !== null && headerStart !== undefined ? (
            headerStart
          ) : (
            <Link to="/" class="button plain home-button">
              <Icon icon="home" size="l" alt="Home" />
            </Link>
          )}
        </div>
        {title && (titleComponent ? titleComponent : <h1>{title}</h1>)}
        <div class="header-side">
          {!!headerEnd && headerEnd}
        </div>
      </div>
      {showNewPostsIndicator && (
        <button
          class="updates-button shiny-pill"
          type="button"
          onClick={onLoadNewPosts}
        >
          <Icon icon="arrow-up" /> <Trans>New posts</Trans>
        </button>
      )}
    </header>
  );
});

export default TimelineHeader;
