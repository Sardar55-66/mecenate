import { makeAutoObservable } from 'mobx';

export type FeedTierFilter = 'all' | 'free' | 'paid';

class FeedStore {
  tier: FeedTierFilter = 'all';

  constructor() {
    makeAutoObservable(this);
  }

  setTier(next: FeedTierFilter) {
    this.tier = next;
  }
}

export const feedStore = new FeedStore();
