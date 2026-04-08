import { Fragment } from 'preact';
import type { ComponentChildren } from 'preact';

import states from '../utils/states';

interface MediaFigureProps {
  children?: ComponentChildren;
  caption?: string | null;
  lang?: string;
  [key: string]: unknown;
}

export default function MediaFigure(props: MediaFigureProps) {
  const { children, caption, lang, ...restProps } = props;

  if (!caption) {
    return <>{children}</>;
  }

  return (
    <figure {...restProps}>
      {children}
      <figcaption
        class="media-caption"
        lang={lang}
        dir="auto"
        onClick={(e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          states.showMediaAlt = {
            alt: caption,
            lang,
          };
        }}
      >
        {caption}
      </figcaption>
    </figure>
  );
}
