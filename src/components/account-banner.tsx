import styles from './account-banner.module.css';

import type { Account } from 'masto';
import { Trans, useLingui } from '@lingui/react/macro';
import { MenuDivider, MenuItem } from '@szhsin/react-menu';
import { useState } from 'preact/hooks';

import states from '../utils/states';
import showToast from '../utils/show-toast';
import { handleScannerClick, lightenRGB } from './account-info';
import AccountBlock from './account-block';
import AccountHandleInfo from './account-handle-info';
import Icon from './icon';
import Menu2 from './menu2';

interface AccountBannerProps {
  account: Account;
  instance: string;
  standalone?: boolean;
}

export default function AccountBanner({
  account: info,
  instance,
  standalone,
}: AccountBannerProps) {
  const { t } = useLingui();
  const [headerCornerColors, setHeaderCornerColors] = useState<string[]>([]);

  const {
    acct,
    avatar,
    avatarStatic,
    header,
    headerStatic,
    url,
  } = info;

  let headerIsAvatar = false;
  let displayHeader = header;
  let displayHeaderStatic = headerStatic;
  if (!header || /missing\.png$/.test(header)) {
    if (avatar && !/missing\.png$/.test(avatar)) {
      displayHeader = avatar;
      headerIsAvatar = true;
      if (avatarStatic && !/missing\.png$/.test(avatarStatic)) {
        displayHeaderStatic = avatarStatic;
      }
    }
  }

  return (
    <>
      {!!displayHeader && !/missing\.png$/.test(displayHeader) && (
        <img
          src={displayHeader}
          alt=""
          class={`${styles['header-banner']} ${
            headerIsAvatar ? styles['header-is-avatar'] : ''
          }`}
          style={{
            '--header-color-1': headerCornerColors[0],
            '--header-color-2': headerCornerColors[1],
            '--header-color-3': headerCornerColors[2],
            '--header-color-4': headerCornerColors[3],
          }}
          onError={(e) => {
            if (e.target.crossOrigin) {
              if (e.target.src !== displayHeaderStatic) {
                e.target.src = displayHeaderStatic;
              } else {
                e.target.removeAttribute('crossorigin');
                e.target.src = displayHeader;
              }
            } else if (e.target.src !== displayHeaderStatic) {
              e.target.src = displayHeaderStatic;
            } else {
              e.target.remove();
            }
          }}
          crossOrigin="anonymous"
          onLoad={(e) => {
            e.target.classList.add(styles.loaded);
            const { width, height } = e.target;
            // 25px per second (rough estimate)
            // Clamp between 10s and 120s
            e.target.style.setProperty(
              '--anim-duration',
              `${Math.min(
                Math.max(Math.max(width, height) / 25, 10),
                120,
              )}s`,
            );
            try {
              // Get color from four corners of image
              const canvas = window.OffscreenCanvas
                ? new OffscreenCanvas(1, 1)
                : document.createElement('canvas');
              const ctx = canvas.getContext('2d', {
                willReadFrequently: true,
              }) as CanvasRenderingContext2D;
              canvas.width = width;
              canvas.height = height;
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(e.target, 0, 0);
              // Get 10x10 pixels from corners, get average color from each
              const pixelDimension = 10;
              const colors = [
                ctx.getImageData(0, 0, pixelDimension, pixelDimension)
                  .data,
                ctx.getImageData(
                  e.target.width - pixelDimension,
                  0,
                  pixelDimension,
                  pixelDimension,
                ).data,
                ctx.getImageData(
                  0,
                  e.target.height - pixelDimension,
                  pixelDimension,
                  pixelDimension,
                ).data,
                ctx.getImageData(
                  e.target.width - pixelDimension,
                  e.target.height - pixelDimension,
                  pixelDimension,
                  pixelDimension,
                ).data,
              ].map((data) => {
                let r = 0;
                let g = 0;
                let b = 0;
                let a = 0;
                for (let i = 0; i < data.length; i += 4) {
                  r += data[i];
                  g += data[i + 1];
                  b += data[i + 2];
                  a += data[i + 3];
                }
                const dataLength = data.length / 4;
                return [
                  r / dataLength,
                  g / dataLength,
                  b / dataLength,
                  a / dataLength,
                ];
              });
              const rgbColors = colors.map((color) => {
                const [r, g, b, a] = lightenRGB(color);
                return `rgba(${r}, ${g}, ${b}, ${a})`;
              });
              setHeaderCornerColors(rgbColors);
              console.log({ colors, rgbColors });
            } catch (e) {
              // Silently fail
            }
          }}
        />
      )}
      <header class={styles.header}>
        {standalone ? (
          <Menu2
            shift={
              window.matchMedia('(min-width: calc(40em))').matches
                ? 114
                : 64
            }
            menuButton={
              <div>
                <AccountBlock
                  account={info}
                  instance={instance}
                  avatarSize="xxxl"
                  onClick={() => {}}
                />
              </div>
            }
          >
            <div class="szh-menu__header">
              <AccountHandleInfo acct={acct} instance={instance!} />
            </div>
            <MenuItem
              onClick={() => {
                const handleWithInstance = acct.includes('@')
                  ? `@${acct}`
                  : `@${acct}@${instance}`;
                try {
                  navigator.clipboard.writeText(handleWithInstance);
                  showToast(t`Handle copied`);
                } catch (e) {
                  console.error(e);
                  showToast(t`Unable to copy handle`);
                }
              }}
            >
              <Icon icon="link" />
              <span>
                <Trans>Copy handle</Trans>
              </span>
            </MenuItem>
            <MenuItem
              onClick={() => {
                states.showQrCodeModal = {
                  text: url,
                  arena: avatarStatic,
                  backgroundMask: displayHeaderStatic,
                  caption: acct.includes('@')
                    ? acct
                    : `${acct}@${instance}`,
                  onScannerClick: handleScannerClick,
                };
              }}
            >
              <Icon icon="qrcode" />
              <span>
                <Trans>QR code</Trans>
              </span>
            </MenuItem>
            <MenuItem href={url} target="_blank">
              <Icon icon="external" />
              <span>
                <Trans>Go to original profile page</Trans>
              </span>
            </MenuItem>
            <MenuDivider />
            <MenuItem
              onClick={() => {
                states.showMediaModal = {
                  mediaAttachments: [
                    {
                      type: 'image',
                      url: avatarStatic,
                    },
                  ],
                };
              }}
            >
              <Icon icon="user" />
              <span>
                <Trans>View profile image</Trans>
              </span>
            </MenuItem>
            {!!displayHeaderStatic && !headerIsAvatar && (
              <MenuItem
                onClick={() => {
                  states.showMediaModal = {
                    mediaAttachments: [
                      {
                        type: 'image',
                        url: displayHeaderStatic,
                      },
                    ],
                  };
                }}
              >
                <Icon icon="media" />
                <span>
                  <Trans>View profile header</Trans>
                </span>
              </MenuItem>
            )}
          </Menu2>
        ) : (
          <AccountBlock
            account={info}
            instance={instance}
            avatarSize="xxxl"
            internal
          />
        )}
      </header>
    </>
  );
}
