import * as Keychain from 'react-native-keychain';

const SERVICE_ACCESS = 'com.techguild.auth.access';
const SERVICE_REFRESH = 'com.techguild.auth.refresh';

export interface StoredTokens {
  accessToken: string | null;
  refreshToken: string | null;
}

export const keychainStorage = {
  async saveTokens(accessToken: string | null, refreshToken?: string | null): Promise<void> {
    if (accessToken) {
      await Keychain.setGenericPassword('access_token', accessToken, {
        service: SERVICE_ACCESS,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    } else {
      await Keychain.resetGenericPassword({ service: SERVICE_ACCESS });
    }

    if (refreshToken !== undefined) {
      if (refreshToken) {
        await Keychain.setGenericPassword('refresh_token', refreshToken, {
          service: SERVICE_REFRESH,
          accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        });
      } else {
        await Keychain.resetGenericPassword({ service: SERVICE_REFRESH });
      }
    }
  },

  async saveAccessToken(accessToken: string): Promise<void> {
    await Keychain.setGenericPassword('access_token', accessToken, {
      service: SERVICE_ACCESS,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },

  async getAccessToken(): Promise<string | null> {
    try {
      const creds = await Keychain.getGenericPassword({ service: SERVICE_ACCESS });
      if (creds && creds.password && creds.password !== 'mock-jwt-token') {
        return creds.password;
      }
      return null;
    } catch {
      return null;
    }
  },

  async getRefreshToken(): Promise<string | null> {
    try {
      const creds = await Keychain.getGenericPassword({ service: SERVICE_REFRESH });
      if (creds && creds.password) {
        return creds.password;
      }
      return null;
    } catch {
      return null;
    }
  },

  async getTokens(): Promise<StoredTokens> {
    const [accessToken, refreshToken] = await Promise.all([
      this.getAccessToken(),
      this.getRefreshToken(),
    ]);
    return { accessToken, refreshToken };
  },

  async clearTokens(): Promise<void> {
    await Promise.all([
      Keychain.resetGenericPassword({ service: SERVICE_ACCESS }).catch(() => false),
      Keychain.resetGenericPassword({ service: SERVICE_REFRESH }).catch(() => false),
    ]);
  },
};

export default keychainStorage;
