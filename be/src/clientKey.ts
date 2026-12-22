import type { IncomingMessage } from 'node:http';
import { isIPv6 } from 'node:net';

/**
 * What the limits count by. An IPv4 address as it is; an IPv6 address by its /64, because one
 * subscriber normally has a whole /64 and could otherwise use a new address for every request.
 */
export function addressKey(address: string): string {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  if (mapped?.[1]) return mapped[1];
  if (!isIPv6(address)) return address;

  const [head = '', tail] = (address.split('%')[0] ?? '').toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const zeros = tail === undefined ? 0 : 8 - left.length - right.length;
  const groups = [...left, ...Array<string>(Math.max(zeros, 0)).fill('0'), ...right];
  const network = groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16));
  return `${network.join(':')}::/64`;
}

export function clientKey(request: IncomingMessage, trustProxy: boolean): string {
  const forwarded = request.headers['x-forwarded-for'];
  if (trustProxy && typeof forwarded === 'string') {
    // The proxy appends the address it saw: the last entry is the one it vouches for.
    const last = forwarded.split(',').pop()?.trim();
    if (last) return addressKey(last);
  }
  return addressKey(request.socket.remoteAddress ?? 'unknown');
}
