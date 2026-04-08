import { Trans } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import { getPostText } from '../status-utils';
import { speak, supportsTTS } from '../../utils/speech';
import { supportsNativeQuote } from '../../utils/quote-utils';

import Icon from '../icon';
import MenuLink from '../menu-link';

interface StatusTranslateMenuProps {
  status: any;
  id: string;
  instance: string;
  language: string;
  enableTranslate: boolean;
  forceTranslate: boolean;
  setForceTranslate: (value: boolean) => void;
}

export function StatusTranslateMenuItem({
  status,
  id,
  instance,
  language,
  enableTranslate,
  forceTranslate,
  setForceTranslate,
}: StatusTranslateMenuProps) {
  return (
    <div class={supportsTTS ? 'menu-horizontal' : ''}>
      {enableTranslate ? (
        <MenuItem
          disabled={forceTranslate}
          onClick={() => setForceTranslate(true)}
        >
          <Icon icon="translate" />
          <span>
            <Trans>Translate</Trans>
          </span>
        </MenuItem>
      ) : (
        <MenuLink to={`${instance ? `/${instance}` : ''}/s/${id}?translate=1`}>
          <Icon icon="translate" />
          <span>
            <Trans>Translate</Trans>
          </span>
        </MenuLink>
      )}
      {supportsTTS && (
        <MenuItem
          onClick={() => {
            try {
              const postText = getPostText(status, {
                hideInlineQuote: supportsNativeQuote(),
              });
              if (postText) {
                speak(postText, language);
              }
            } catch (error) {
              console.error('Failed to speak text:', error);
            }
          }}
        >
          <Icon icon="speak" />
          <span>
            <Trans>Speak</Trans>
          </span>
        </MenuItem>
      )}
    </div>
  );
}
