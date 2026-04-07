import store from './store';

const PROTOCOLS_KEY = 'instanceProtocols';

function getProtocolMap(): Record<string, string> {
  return store.local.getJSON(PROTOCOLS_KEY) || {};
}

function saveProtocolMap(map: Record<string, string>): void {
  store.local.setJSON(PROTOCOLS_KEY, map);
}

/**
 * Save the protocol (http: or https:) for a given instance hostname.
 */
export function saveInstanceProtocol(instance: string, protocol: string): void {
  if (!instance) return;
  const key = instance.toLowerCase().replace(/^https?:\/\//, '');
  const map = getProtocolMap();
  map[key] = protocol === 'http:' ? 'http:' : 'https:';
  saveProtocolMap(map);
}

/**
 * Get the stored protocol for a given instance hostname.
 * Returns 'https:' by default if not stored.
 */
export function getInstanceProtocol(instance: string): string {
  if (!instance) return 'https:';
  const key = instance.toLowerCase().replace(/^https?:\/\//, '');
  const map = getProtocolMap();
  return map[key] || 'https:';
}

/**
 * Build a full URL with the correct protocol for the instance.
 * E.g. getInstanceURL('mastodon.social') => 'https://mastodon.social'
 */
export function getInstanceURL(instance: string, path = ''): string {
  const protocol = getInstanceProtocol(instance);
  const host = instance.replace(/^https?:\/\//, '');
  return `${protocol}//${host}${path}`;
}

/**
 * Try to detect the protocol for an instance by probing both http and https.
 * Returns the working protocol string ('http:' or 'https:').
 */
export async function detectInstanceProtocol(instance: string): Promise<string> {
  const host = instance.replace(/^https?:\/\//, '');
  // Try https first
  try {
    await fetch(`https://${host}/.well-known/host-meta`, {
      method: 'HEAD',
      mode: 'no-cors',
      signal: AbortSignal.timeout(5000),
    });
    saveInstanceProtocol(host, 'https:');
    return 'https:';
  } catch (e) {
    // https failed, try http
  }
  try {
    await fetch(`http://${host}/.well-known/host-meta`, {
      method: 'HEAD',
      mode: 'no-cors',
      signal: AbortSignal.timeout(5000),
    });
    saveInstanceProtocol(host, 'http:');
    return 'http:';
  } catch (e) {
    // Both failed, default to https
  }
  return 'https:';
}
