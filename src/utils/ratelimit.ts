// Rate limit repeated function calls and queue them to set interval
export default function rateLimit<T extends (...args: any[]) => any>(
  fn: T,
  interval: number,
): (...args: Parameters<T>) => void {
  const queue: Array<() => void> = [];
  let isRunning = false;

  function executeNext() {
    if (queue.length === 0) {
      isRunning = false;
      return;
    }

    const nextFn = queue.shift();
    nextFn!();
    setTimeout(executeNext, interval);
  }

  return function (this: unknown, ...args: Parameters<T>) {
    const callFn = () => fn.apply(this, args);
    queue.push(callFn);

    if (!isRunning) {
      isRunning = true;
      setTimeout(executeNext, interval);
    }
  };
}
