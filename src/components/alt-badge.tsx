import { useLingui } from '@lingui/react/macro';

import states from '../utils/states';

const dataAltLabel = 'ALT';

interface AltBadgeProps {
  alt?: string | null;
  lang?: string;
  index?: number;
  [key: string]: unknown;
}

export default function AltBadge(props: AltBadgeProps) {
  const { t } = useLingui();
  const { alt, lang, index, ...rest } = props;
  if (!alt || !alt.trim()) return null;
  return (
    <button
      type="button"
      class="alt-badge clickable"
      {...rest}
      onClick={(e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        states.showMediaAlt = {
          alt,
          lang,
        };
      }}
      title={t`Media description`}
    >
      {dataAltLabel}
      {!!index && <sup>{index}</sup>}
    </button>
  );
}
