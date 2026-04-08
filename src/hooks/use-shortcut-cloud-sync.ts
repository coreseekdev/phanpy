import { t } from '@lingui/core/macro';

import { api } from '../utils/api';
import showToast from '../utils/show-toast';
import states from '../utils/states';
import { getCurrentAccountID } from '../utils/store-utils';

interface UseShortcutCloudSyncProps {
  shortcutsStr: string;
  onDownloaded: (data: string) => void;
  onUploaded?: () => void;
}

interface CloudSyncData {
  v: string;
  dt: number;
  data: string;
}

export function useShortcutCloudSync({
  shortcutsStr,
  onDownloaded,
  onUploaded,
}: UseShortcutCloudSyncProps) {
  const { masto } = api();

  const handleCloudDownload = async () => {
    const currentAccount = getCurrentAccountID();
    showToast(t`Downloading saved shortcuts from server…`);
    try {
      const relationships = await masto.v1.accounts.relationships.fetch({
        id: [currentAccount],
      });
      const relationship = relationships[0];
      if (relationship) {
        const { note = '' } = relationship;
        if (
          /<phanpy-shortcuts-settings>(.*)<\/phanpy-shortcuts-settings>/.test(
            note,
          )
        ) {
          const settings = note.match(
            /<phanpy-shortcuts-settings>(.*)<\/phanpy-shortcuts-settings>/,
          )![1];
          const { data } = JSON.parse(settings) as CloudSyncData;
          onDownloaded(data);
        }
      }
    } catch (e) {
      console.error(e);
      showToast(t`Unable to download shortcuts`);
      throw e;
    }
  };

  const handleCloudUpload = async () => {
    const currentAccount = getCurrentAccountID();
    try {
      const relationships = await masto.v1.accounts.relationships.fetch({
        id: [currentAccount],
      });
      const relationship = relationships[0];
      if (relationship) {
        const { note = '' } = relationship;
        let newNote = '';
        const settingsJSON = JSON.stringify({
          v: '1', // version
          dt: Date.now(), // datetime stamp
          data: shortcutsStr, // shortcuts settings string
        } as CloudSyncData);
        if (
          /<phanpy-shortcuts-settings>(.*)<\/phanpy-shortcuts-settings>/.test(
            note,
          )
        ) {
          newNote = note.replace(
            /<phanpy-shortcuts-settings>(.*)<\/phanpy-shortcuts-settings>/,
            `<phanpy-shortcuts-settings>${settingsJSON}</phanpy-shortcuts-settings>`,
          );
        } else {
          newNote = `${note}\n\n\n<phanpy-shortcuts-settings>${settingsJSON}</phanpy-shortcuts-settings>`;
        }
        showToast(t`Saving shortcuts to server…`);
        await masto.v1.accounts.$select(currentAccount).note.create({
          comment: newNote,
        });
        showToast(t`Shortcuts saved`);
        onUploaded?.();
      }
    } catch (e) {
      console.error(e);
      showToast(t`Unable to save shortcuts`);
      throw e;
    }
  };

  return {
    handleCloudDownload,
    handleCloudUpload,
  };
}
