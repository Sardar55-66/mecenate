import type { InfiniteData } from '@tanstack/react-query';
import { makeAutoObservable, runInAction } from 'mobx';

import type { Comment, Post, PostsPage, WsMessage } from '../api/types';
import { buildWsUrl } from '../config/env';
import { queryClient } from '../lib/queryClient';

type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting';

class RealtimeStore {
  status: ConnectionStatus = 'idle';
  private ws: WebSocket | null = null;
  private reconnectAttempt = 0;
  private shouldConnect = false;

  constructor() {
    makeAutoObservable(this);
  }

  start(token: string) {
    this.shouldConnect = true;
    this.openSocket(token);
  }

  stop() {
    this.shouldConnect = false;
    this.reconnectAttempt = 0;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    runInAction(() => {
      this.status = 'idle';
    });
  }

  private openSocket(token: string) {
    if (!this.shouldConnect) return;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    runInAction(() => {
      this.status = this.reconnectAttempt > 0 ? 'reconnecting' : 'connecting';
    });

    const url = buildWsUrl(token);
    const socket = new WebSocket(url);
    this.ws = socket;

    socket.onopen = () => {
      runInAction(() => {
        this.status = 'connected';
        this.reconnectAttempt = 0;
      });
    };

    socket.onmessage = (event) => {
      if (typeof event.data !== 'string') return;
      try {
        const msg = JSON.parse(event.data) as WsMessage;
        this.handleMessage(msg);
      } catch {
        // ignore malformed frames
      }
    };

    socket.onclose = () => {
      this.ws = null;
      if (!this.shouldConnect) {
        runInAction(() => {
          this.status = 'idle';
        });
        return;
      }
      runInAction(() => {
        this.status = 'reconnecting';
      });
      const delay = Math.min(30_000, 800 * 2 ** this.reconnectAttempt);
      this.reconnectAttempt += 1;
      setTimeout(() => {
        if (this.shouldConnect) {
          this.openSocket(token);
        }
      }, delay);
    };

    socket.onerror = () => {
      // onclose will schedule reconnect
    };
  }

  private handleMessage(msg: WsMessage) {
    if (!msg || typeof msg !== 'object' || !('type' in msg)) return;
    if (msg.type === 'ping') return;

    if (msg.type === 'like_updated') {
      const { postId, likesCount } = msg as {
        type: 'like_updated';
        postId: string;
        likesCount: number;
      };
      queryClient.setQueryData<Post>(['post', postId], (prev) =>
        prev ? { ...prev, likesCount } : prev,
      );
      queryClient.setQueriesData({ predicate: (q) => q.queryKey[0] === 'posts' }, (old) => {
        if (!old || typeof old !== 'object' || !('pages' in old)) return old;
        const data = old as InfiniteData<PostsPage>;
        return {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            posts: page.posts.map((p) => (p.id === postId ? { ...p, likesCount } : p)),
          })),
        };
      });
    }

    if (msg.type === 'comment_added') {
      const { postId, comment } = msg as {
        type: 'comment_added';
        postId: string;
        comment: Comment;
      };

      const commentsKey = ['comments', postId] as const;
      const existing =
        queryClient.getQueryData<
          InfiniteData<{ comments: Comment[]; nextCursor: string | null; hasMore: boolean }>
        >(commentsKey);
      const duplicate =
        !!existing && existing.pages.some((p) => p.comments.some((c) => c.id === comment.id));
      if (duplicate) {
        return;
      }

      queryClient.setQueryData<Post>(['post', postId], (prev) =>
        prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : prev,
      );

      queryClient.setQueriesData({ predicate: (q) => q.queryKey[0] === 'posts' }, (old) => {
        if (!old || typeof old !== 'object' || !('pages' in old)) return old;
        const data = old as InfiniteData<PostsPage>;
        return {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            posts: page.posts.map((p) =>
              p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p,
            ),
          })),
        };
      });

      queryClient.setQueryData<
        InfiniteData<{ comments: Comment[]; nextCursor: string | null; hasMore: boolean }>
      >(commentsKey, (prev) => {
        if (!prev || prev.pages.length === 0) return prev;
        const pages = prev.pages.map((page, idx) =>
          idx === prev.pages.length - 1 ? { ...page, comments: [...page.comments, comment] } : page,
        );
        return { ...prev, pages };
      });
    }
  }
}

export const realtimeStore = new RealtimeStore();
