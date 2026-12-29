// @vitest-environment node
import { describe, it, expect, afterEach, vi } from 'vitest'
import { getClientIp } from '@/lib/client-ip'

const ip = (xff?: string) =>
  getClientIp(new Headers(xff === undefined ? {} : { 'x-forwarded-for': xff }))

describe('getClientIp', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('takes the entry appended by the proxy, ignoring client-supplied ones', () => {
    expect(ip('6.6.6.6, 203.0.113.7')).toBe('203.0.113.7')
  })

  it('counts TRUSTED_PROXY_COUNT entries from the right', () => {
    vi.stubEnv('TRUSTED_PROXY_COUNT', '2')
    expect(ip('6.6.6.6, 203.0.113.7, 10.0.0.1')).toBe('203.0.113.7')
    expect(ip('10.0.0.1')).toBe('unknown')
  })

  it.each(['0', '-1', 'abc'])('falls back to one proxy for TRUSTED_PROXY_COUNT=%s', (value) => {
    vi.stubEnv('TRUSTED_PROXY_COUNT', value)
    expect(ip('6.6.6.6, 203.0.113.7')).toBe('203.0.113.7')
  })

  it('returns unknown for a missing or malformed value', () => {
    expect(ip()).toBe('unknown')
    expect(ip('')).toBe('unknown')
    expect(ip('not-an-ip')).toBe('unknown')
  })

  it('warns once when the address cannot be determined', async () => {
    vi.resetModules()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const fresh = await import('@/lib/client-ip')

    fresh.getClientIp(new Headers({ 'x-forwarded-for': '203.0.113.7' }))
    expect(warn).not.toHaveBeenCalled()

    fresh.getClientIp(new Headers())
    fresh.getClientIp(new Headers())
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })

  it('strips source ports', () => {
    expect(ip('203.0.113.7:51234')).toBe('203.0.113.7')
    expect(ip('[2001:db8::1]:443')).toBe('2001:db8:0:0::/64')
  })

  it('groups IPv6 addresses by /64', () => {
    expect(ip('2001:db8:1:2:aaaa::1')).toBe(ip('2001:0DB8:0001:0002:ffff:ffff:ffff:ffff'))
    expect(ip('2001:db8:1:2::1')).not.toBe(ip('2001:db8:1:3::1'))
    expect(ip('::1')).toBe('0:0:0:0::/64')
  })

  it('unwraps IPv4-mapped addresses instead of merging them into one bucket', () => {
    expect(ip('::ffff:203.0.113.7')).toBe('203.0.113.7')
    expect(ip('::ffff:cb00:7107')).toBe('203.0.113.7')
  })
})
