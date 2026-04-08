import { Trans } from '@lingui/react/macro';

import Icon from '../icon';
import MenuLink from '../menu-link';

interface ExploreMenuItemsProps {
  instance: string;
}

export default function ExploreMenuItems({ instance }: ExploreMenuItemsProps) {
  return (
    <>
      <MenuLink to={`/search`}>
        <Icon icon="search" size="l" />{' '}
        <span>
          <Trans>Search</Trans>
        </span>
      </MenuLink>
      <MenuLink to={`/${instance}/trending`}>
        <Icon icon="chart" size="l" />{' '}
        <span>
          <Trans>Trending</Trans>
        </span>
      </MenuLink>
      <MenuLink to={`/${instance}/p/l`}>
        <Icon icon="building" size="l" />{' '}
        <span>
          <Trans>Local</Trans>
        </span>
      </MenuLink>
      <MenuLink to={`/${instance}/p`}>
        <Icon icon="earth" size="l" />{' '}
        <span>
          <Trans>Federated</Trans>
        </span>
      </MenuLink>
    </>
  );
}
