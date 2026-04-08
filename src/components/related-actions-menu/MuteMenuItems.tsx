import { msg } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';
import { useEffect, useState } from 'preact/hooks';

import { api } from '../../utils/api';
import i18nDuration from '../../utils/i18n-duration';
import showToast from '../../utils/show-toast';
import states from '../../utils/states';
import Icon from '../icon';
import SubMenu2 from '../submenu2';

const MUTE_DURATIONS = [
  60 * 5, // 5 minutes
  60 * 30, // 30 minutes
  60 * 60, // 1 hour
  60 * 60 * 6, // 6 hours
  60 * 60 * 24, // 1 day
  60 * 60 * 24 * 3, // 3 days
  60 * 60 * 24 * 7, // 1 week
  60 * 60 * 24 * 30, // 30 days
  0, // forever
];

const MUTE_DURATIONS_LABELS: Record<number, any> = {
  0: msg`Forever`,
  300: i18nDuration(5, 'minute'),
  1_800: i18nDuration(30, 'minute'),
  3_600: i18nDuration(1, 'hour'),
  21_600: i18nDuration(6, 'hour'),
  86_400: i18nDuration(1, 'day'),
  259_200: i18nDuration(3, 'day'),
  604_800: i18nDuration(1, 'week'),
  2592_000: i18nDuration(30, 'day'),
};

interface MuteMenuItemsProps {
  currentInfo: any;
  id: string;
  username: string;
  muting: boolean;
  relationshipUIState: string;
  setRelationshipUIState: (state: string) => void;
  setRelationship: (relationship: any) => void;
}

export function MuteMenuItems({
  currentInfo,
  id,
  username,
  muting,
  relationshipUIState,
  setRelationshipUIState,
  setRelationship,
}: MuteMenuItemsProps) {
  const { _ } = useLingui();
  const { masto: currentMasto } = api();

  if (muting) {
    return (
      <MenuItem
        onClick={() => {
          setRelationshipUIState('loading');
          (async () => {
            try {
              const newRelationship = await currentMasto.v1.accounts
                .$select(currentInfo?.id || id)
                .unmute();
              console.log('unmuting', newRelationship);
              setRelationship(newRelationship);
              setRelationshipUIState('default');
              showToast(t`Unmuted @${username}`);
              states.reloadGenericAccounts.id = 'mute';
              states.reloadGenericAccounts.counter++;
            } catch (e) {
              console.error(e);
              setRelationshipUIState('error');
            }
          })();
        }}
      >
        <Icon icon="unmute" />
        <span>
          <Trans>
            Unmute <span class="bidi-isolate">@{username}</span>
          </Trans>
        </span>
      </MenuItem>
    );
  }

  return (
    <SubMenu2
      menuClassName="menu-blur"
      openTrigger="clickOnly"
      direction="bottom"
      overflow="auto"
      shift={16}
      label={
        <>
          <Icon icon="mute" />
          <span class="menu-grow">
            <Trans>
              Mute <span class="bidi-isolate">@{username}</span>…
            </Trans>
          </span>
          <span
            style={{
              textOverflow: 'clip',
            }}
          >
            <Icon icon="time" />
            <Icon icon="chevron-right" />
          </span>
        </>
      }
    >
      <div class="menu-wrap">
        {MUTE_DURATIONS.map((duration) => (
          <MenuItem
            key={duration}
            onClick={() => {
              setRelationshipUIState('loading');
              (async () => {
                try {
                  const newRelationship =
                    await currentMasto.v1.accounts
                      .$select(currentInfo?.id || id)
                      .mute({
                        duration,
                      });
                  console.log('muting', newRelationship);
                  setRelationship(newRelationship);
                  setRelationshipUIState('default');
                  showToast(
                    t`Muted @${username} for ${
                      typeof MUTE_DURATIONS_LABELS[duration] ===
                      'function'
                        ? MUTE_DURATIONS_LABELS[duration]()
                        : _(MUTE_DURATIONS_LABELS[duration])
                    }`,
                  );
                  states.reloadGenericAccounts.id = 'mute';
                  states.reloadGenericAccounts.counter++;
                } catch (e) {
                  console.error(e);
                  setRelationshipUIState('error');
                  showToast(t`Unable to mute @${username}`);
                }
              })();
            }}
          >
            {typeof MUTE_DURATIONS_LABELS[duration] === 'function'
              ? MUTE_DURATIONS_LABELS[duration]()
              : _(MUTE_DURATIONS_LABELS[duration])}
          </MenuItem>
        ))}
      </div>
    </SubMenu2>
  );
}
