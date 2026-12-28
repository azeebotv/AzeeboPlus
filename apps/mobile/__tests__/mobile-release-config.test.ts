/**
 * MOBILE-1: no localhost:3013 hardcoded in release/network-security config.
 * Endpoints must come from EXPO_PUBLIC_* env vars; defaults must be HTTPS.
 * In this jest suite __DEV__ is false, so localhost gating must strip it.
 */
import { getEnvironmentConfig } from '../src/lib/release-config';
import {
  DEFAULT_NETWORK_SECURITY,
  generateIOSNetworkSecurity,
} from '../src/lib/network-security';

const TOUCHED_KEYS = [
  'EXPO_PUBLIC_API_BASE_URL',
  'EXPO_PUBLIC_API_GATEWAY_URL',
  'EXPO_PUBLIC_ANALYTICS_URL',
  'EXPO_PUBLIC_RELEASE_CHANNEL',
] as const;

describe('MOBILE-1: release configuration has no localhost defaults', () => {
  let saved: Record<string, string | undefined>;

  beforeEach(() => {
    saved = {} as Record<string, string | undefined>;
    for (const key of TOUCHED_KEYS) {
      saved[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of TOUCHED_KEYS) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  });

  it('development build falls back to an HTTPS endpoint, not localhost', () => {
    const config = getEnvironmentConfig();
    expect(config.apiUrl.startsWith('https://')).toBe(true);
    expect(config.analyticsUrl.startsWith('https://')).toBe(true);
  });

  it('honors EXPO_PUBLIC_API_BASE_URL when explicitly provided', () => {
    process.env.EXPO_PUBLIC_API_BASE_URL = 'http://localhost:3013';
    const config = getEnvironmentConfig();
    expect(config.apiUrl).toBe('http://localhost:3013');

    delete process.env.EXPO_PUBLIC_API_BASE_URL;
    expect(getEnvironmentConfig().apiUrl.startsWith('https://')).toBe(true);
  });

  it('preview and production builds resolve to HTTPS endpoints', () => {
    process.env.EXPO_PUBLIC_RELEASE_CHANNEL = 'preview';
    expect(getEnvironmentConfig().apiUrl.startsWith('https://')).toBe(true);

    process.env.EXPO_PUBLIC_RELEASE_CHANNEL = 'production';
    const prod = getEnvironmentConfig();
    expect(prod.apiUrl.startsWith('https://')).toBe(true);
    expect(prod.analyticsUrl.startsWith('https://')).toBe(true);
  });

  it('non-dev network security config excludes localhost trust entries', () => {
    const domains = DEFAULT_NETWORK_SECURITY.domainConfigs.map((d) => d.domain);
    expect(domains).not.toContain('localhost');
    expect(DEFAULT_NETWORK_SECURITY.baseConfig.trustUserCerts).toBe(false);
  });

  it('iOS network security omits localhost exceptions and arbitrary loads in release', () => {
    const ios = generateIOSNetworkSecurity() as {
      NSAppTransportSecurity: Record<string, unknown>;
    };
    expect(ios.NSAppTransportSecurity.NSAllowsArbitraryLoads).not.toBe(true);
    const exceptions = (ios.NSAppTransportSecurity.NSExceptionDomains ??
      {}) as Record<string, unknown>;
    expect(Object.keys(exceptions)).not.toContain('localhost');
  });
});
