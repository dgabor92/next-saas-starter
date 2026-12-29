import { isIPv4, isIPv6 } from 'node:net'

const UNKNOWN_IP = 'unknown'

let warnedUnknown = false

/**
 * Client IP from X-Forwarded-For. Each trusted proxy appends one entry, so the client is the
 * N-th entry from the right (N = TRUSTED_PROXY_COUNT, default 1). Everything left of it is
 * client-supplied and ignored.
 *
 * Without a proxy that sets the header, the value can be spoofed: Next.js only fills it with
 * the socket address when the client did not send one.
 */
export function getClientIp(headers: Headers): string {
  const configured = Number(process.env.TRUSTED_PROXY_COUNT)
  const hops = Number.isInteger(configured) && configured > 0 ? configured : 1

  const entries = headers.get('x-forwarded-for')?.split(',') ?? []
  const candidate = entries[entries.length - hops]?.trim()

  const ip = candidate ? normalizeIp(candidate) : UNKNOWN_IP

  // Once per process: enough to surface a proxy misconfiguration without flooding the log
  if (ip === UNKNOWN_IP && !warnedUnknown) {
    warnedUnknown = true
    console.warn(
      'Rate limit: client IP unknown, such requests share one limit. ' +
        'Check the reverse proxy and TRUSTED_PROXY_COUNT.',
    )
  }

  return ip
}

function normalizeIp(value: string): string {
  // Some proxies append the source port: "1.2.3.4:5678" or "[::1]:5678"
  const address = value.replace(/^\[(.+)\](:\d+)?$/, '$1').replace(/^([\d.]+):\d+$/, '$1')

  if (isIPv4(address)) return address
  if (!isIPv6(address)) return UNKNOWN_IP

  // The URL parser yields the canonical hex form, including for "::ffff:1.2.3.4"
  const canonical = new URL(`http://[${address.split('%')[0]}]`).hostname.slice(1, -1)
  const [head, tail] = canonical.split('::')
  const headGroups = head ? head.split(':') : []
  const tailGroups = tail ? tail.split(':') : []
  const zeros = Array<string>(8 - headGroups.length - tailGroups.length).fill('0')
  const groups = [...headGroups, ...zeros, ...tailGroups]

  if (groups.slice(0, 5).every((group) => group === '0') && groups[5] === 'ffff') {
    return groups
      .slice(6)
      .flatMap((group) => {
        const n = parseInt(group, 16)
        return [n >> 8, n & 0xff]
      })
      .join('.')
  }

  // One subscriber usually controls a whole /64, so limit by prefix
  return `${groups.slice(0, 4).join(':')}::/64`
}
