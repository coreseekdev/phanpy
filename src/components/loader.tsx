import styles from './loader.module.css';
import type { JSX } from 'preact';

interface LoaderProps {
  abrupt?: boolean;
  hidden?: boolean;
  [key: string]: unknown;
}

function Loader({ abrupt, hidden, ...props }: LoaderProps): JSX.Element {
  return (
    <span
      {...props}
      class={`${styles['loader-container']} ${abrupt ? styles.abrupt : ''} ${
        hidden ? styles.hidden : ''
      }`}
    >
      <span class={styles.loader} />
    </span>
  );
}

export default Loader;
