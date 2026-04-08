import { Plural, Trans } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import haptics from '../../utils/haptics';
import shortenNumber from '../../utils/shorten-number';

import Icon from '../icon';

interface StatusReplyMenuProps {
  repliesCount: number;
  tooManyMentions: boolean;
  mentionsCount: string;
  username: string;
  acct: string;
  replyStatus: (e: any, mode?: string) => void;
}

export function StatusReplyMenuContent({
  repliesCount,
  tooManyMentions,
}: {
  repliesCount: number;
  tooManyMentions: boolean;
}) {
  return (
    <>
      <Icon icon="comment" />
      <span>
        {repliesCount > 0
          ? shortenNumber(repliesCount)
          : tooManyMentions
            ? 'Reply…'
            : 'Reply'}
      </span>
    </>
  );
}

export function StatusReplyMenuItems({
  repliesCount,
  tooManyMentions,
  mentionsCount,
  username,
  acct,
  replyStatus,
}: StatusReplyMenuProps) {
  return (
    <>
      <MenuItem
        onClick={(e) => {
          haptics.trigger('light');
          replyStatus(e, 'all');
        }}
      >
        <small>
          <Trans>Reply all</Trans>
          <br />
          <span class="more-insignificant">
            <Plural value={mentionsCount} other="# mentions" />
          </span>
        </small>
      </MenuItem>
      <MenuItem
        onClick={(e) => {
          haptics.trigger('light');
          replyStatus(e, 'author-first');
        }}
      >
        <small>
          <Trans>Reply all</Trans>
          <br />
          <span class="more-insignificant">
            <Plural
              value={mentionsCount - 1}
              other={
                <Trans comment="Author mention appears first, other mentions appear below with newlines in between">
                  <span class="bidi-isolate">@{username || acct}</span> first, #
                  others below
                </Trans>
              }
            />
          </span>
        </small>
      </MenuItem>
      <MenuItem
        onClick={(e) => {
          haptics.trigger('light');
          replyStatus(e, 'author-only');
        }}
      >
        <small>
          <Trans>Reply</Trans>
          <br />
          <span class="more-insignificant">
            <Trans>
              Only <span class="bidi-isolate">@{username || acct}</span>
            </Trans>
          </span>
        </small>
      </MenuItem>
    </>
  );
}
