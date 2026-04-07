import './loader.css';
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
      class={`loader-container ${abrupt ? 'abrupt' : ''} ${
        hidden ? 'hidden' : ''
      }`}
    >
      <span class="loader" />
    </span>
  );
}

export default Loader;
