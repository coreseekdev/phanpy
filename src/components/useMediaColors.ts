import { useEffect, useLayoutEffect, useMemo } from 'preact/hooks';
import { getBlurHashAverageColor } from 'fast-blurhash';
import type { MediaAttachment } from 'masto';

import { oklch2rgb, rgb2oklch } from '../utils/color-utils';
import store from '../utils/store';

interface MediaColorSet {
  light: number[];
  dark: number[];
  default: number[];
}

interface MediaAccentGradients {
  light: string;
  dark: string;
}

export function useMediaColors(mediaAttachments: MediaAttachment[], currentIndex: number) {
  const mediaOkColors = useMemo(() => {
    return mediaAttachments?.map((media) => {
      const { blurhash } = media;
      if (blurhash) {
        const averageColor = getBlurHashAverageColor(blurhash);
        return rgb2oklch(averageColor);
      }
      return null;
    });
  }, [mediaAttachments]);

  const mediaAccentColors = useMemo(() => {
    return mediaOkColors?.map((okColor) => {
      if (okColor) {
        return {
          light: oklch2rgb([0.95, 0.01, okColor[2]]),
          dark: oklch2rgb([0.35, 0.01, okColor[2]]),
          default: oklch2rgb([0.6, okColor[1], okColor[2]]),
        };
      }
      return null;
    });
  }, [mediaOkColors]);

  const mediaAccentGradients = useMemo<MediaAccentGradients>(() => {
    const gap = 5;
    const range = 100 / mediaAccentColors.length;
    const colors = mediaAccentColors.map((color, i) => {
      const start = i * range + gap;
      const end = (i + 1) * range - gap;
      if (color?.light && color?.dark) {
        return {
          light: `
                rgb(${color.light?.join(',')}) ${start}%,
                rgb(${color.light?.join(',')}) ${end}%
              `,
          dark: `
                rgb(${color.dark?.join(',')}) ${start}%,
                rgb(${color.dark?.join(',')}) ${end}%
              `,
        };
      }

      return {
        light: `
              transparent ${start}%,
              transparent ${end}%
            `,
        dark: `
              transparent ${start}%,
              transparent ${end}%
            `,
      };
    });
    const lightGradient = colors.map((color) => color.light).join(', ');
    const darkGradient = colors.map((color) => color.dark).join(', ');
    return {
      light: lightGradient,
      dark: darkGradient,
    };
  }, [mediaAccentColors]);

  useLayoutEffect(() => {
    const currentColor = mediaAccentColors[currentIndex];
    let $meta: HTMLMetaElement | null;
    let metaColor: string | undefined;
    if (currentColor) {
      const theme = store.local.get('theme');
      if (theme) {
        const mediaColor = `rgb(${currentColor[theme as 'light' | 'dark' | 'default'].join(',')})`;
        console.log({ mediaColor });
        $meta = document.querySelector(
          `meta[name="theme-color"][data-theme-setting="manual"]`,
        );
        if ($meta) {
          metaColor = $meta.content;
          $meta.content = mediaColor;
        }
        document.documentElement.style.setProperty(
          '--meta-theme-color',
          mediaColor,
        );
      } else {
        const colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
          .matches
          ? 'dark'
          : 'light';
        const mediaColor = `rgb(${currentColor[colorScheme].join(',')})`;
        console.log({ mediaColor });
        $meta = document.querySelector(
          `meta[name="theme-color"][media*="${colorScheme}"]`,
        );
        if ($meta) {
          metaColor = $meta.content;
          $meta.content = mediaColor;
        }
        document.documentElement.style.setProperty(
          '--meta-theme-color',
          mediaColor,
        );
      }
    }
    return () => {
      // Reset meta color
      if ($meta && metaColor) {
        $meta.content = metaColor;
      }
      document.documentElement.style.removeProperty('--meta-theme-color');
    };
  }, [currentIndex, mediaAccentColors]);

  return {
    mediaOkColors,
    mediaAccentColors,
    mediaAccentGradients,
  };
}
