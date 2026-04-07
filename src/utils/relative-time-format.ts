import mem from './mem';

export default mem(
  (locale?: string | null): Intl.RelativeTimeFormat =>
    new Intl.RelativeTimeFormat(locale || undefined),
);
