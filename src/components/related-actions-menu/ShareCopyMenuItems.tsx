import { Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import { handleScannerClick } from '../account-info';
import punycode from 'punycode/';
import states from '../../utils/states';
import showToast from '../../utils/show-toast';
import Icon from '../icon';

interface ShareCopyMenuItemsProps {
  url: string;
  acct: string;
  instance: string;
  avatarStatic: string;
  headerStatic: string;
}

export function ShareCopyMenuItems({
  url,
  acct,
  instance,
  avatarStatic,
  headerStatic,
}: ShareCopyMenuItemsProps) {
  const { t } = useLingui();

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(url);
      showToast(t`Link copied`);
    } catch (e) {
      console.error(e);
      showToast(t`Unable to copy link`);
    }
  };

  const handleShare = () => {
    try {
      navigator.share({
        url,
      });
    } catch (e) {
      console.error(e);
      alert(t`Sharing doesn't seem to work.`);
    }
  };

  const handleQRCode = () => {
    states.showQrCodeModal = {
      text: url,
      arena: avatarStatic,
      backgroundMask: headerStatic,
      caption: acct.includes('@') ? acct : `${acct}@${instance}`,
      onScannerClick: handleScannerClick,
    };
  };

  return (
    <>
      <div class="menu-horizontal">
        <MenuItem onClick={handleCopy}>
          <Icon icon="link" />
          <span>
            <Trans>Copy</Trans>
          </span>
        </MenuItem>
        {navigator?.share &&
          navigator?.canShare?.({
            url,
          }) && (
            <MenuItem onClick={handleShare}>
              <Icon icon="share" />
              <span>
                <Trans>Share…</Trans>
              </span>
            </MenuItem>
          )}
      </div>
      <MenuItem onClick={handleQRCode}>
        <Icon icon="qrcode" />
        <span>
          <Trans>QR code</Trans>
        </span>
      </MenuItem>
    </>
  );
}

function niceAccountURL(url: string) {
  if (!url) return;
  const urlObj = URL.parse(url);
  if (!urlObj) return;
  const { host, pathname } = urlObj;
  const path = pathname.replace(/\/$/, '').replace(/^\//, '');
  return (
    <>
      <span class="more-insignificant">{punycode.toUnicode(host)}/</span>
      <wbr />
      <span>{path}</span>
    </>
  );
}
