import AsyncStorage from '@react-native-async-storage/async-storage';

export const asyncStorage = {
  async getItem(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // Non-critical cache failure
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // Ignore removal errors
    }
  },

  async getJson<T>(key: string): Promise<T | null> {
    const raw = await this.getItem(key);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  async setJson<T>(key: string, value: T): Promise<void> {
    try {
      await this.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore serialization errors
    }
  },

  async multiRemove(keys: string[]): Promise<void> {
    try {
      await Promise.all(keys.map((k) => AsyncStorage.removeItem(k)));
    } catch {
      // Ignore removal errors
    }
  },
};

export default asyncStorage;
