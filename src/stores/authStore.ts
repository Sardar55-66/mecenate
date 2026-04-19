import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeAutoObservable, runInAction } from 'mobx';

const STORAGE_KEY = 'mecenate_user_id';

function randomUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

class AuthStore {
  token: string | null = null;
  ready = false;

  constructor() {
    makeAutoObservable(this);
  }

  async init(): Promise<string> {
    let stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (!stored) {
      stored = randomUuid();
      await AsyncStorage.setItem(STORAGE_KEY, stored);
    }
    runInAction(() => {
      this.token = stored;
      this.ready = true;
    });
    return stored;
  }

  requireToken(): string {
    if (!this.token) {
      throw new Error('Auth is not ready');
    }
    return this.token;
  }
}

export const authStore = new AuthStore();
