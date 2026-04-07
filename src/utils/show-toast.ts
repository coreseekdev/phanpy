import Toastify from 'toastify-js';

declare module 'toastify-js' {
  interface ToastifyOptions {
    destination?: string;
    [key: string]: unknown;
  }
}

interface ToastifyInstance {
  showToast: () => void;
  hideToast: () => void;
}

interface ShowToastOptions {
  text?: string;
  onClick?: (toast: ToastifyInstance) => void;
  delay?: number;
  destination?: string;
  duration?: number;
  [key: string]: unknown;
}

window._showToast = showToast;

function showToast(props: string | ShowToastOptions): ToastifyInstance {
  if (typeof props === 'string') {
    props = { text: props };
  }
  const { onClick, delay, ...rest } = props;
  const toast: ToastifyInstance = Toastify({
    className: `${onClick || props.destination ? 'shiny-pill' : ''}`,
    gravity: 'bottom',
    position: 'center',
    ...rest,
    onClick: () => {
      onClick?.(toast); // Pass in the object itself!
    },
  });
  if (delay) {
    setTimeout(() => {
      toast.showToast();
    }, delay);
  } else {
    toast.showToast();
  }
  return toast;
}

export default showToast;
