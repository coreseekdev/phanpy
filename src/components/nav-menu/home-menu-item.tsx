import { Trans } from '@lingui/react/macro';

import Icon from '../icon';
import MenuLink from '../menu-link';

export default function HomeMenuItem() {
  return (
    <MenuLink to="/">
      <Icon icon="home" size="l" />{' '}
      <span>
        <Trans>Home</Trans>
      </span>
    </MenuLink>
  );
}
