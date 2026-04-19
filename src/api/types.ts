export type Tier = 'free' | 'paid';

export interface Author {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  bio?: string;
  subscribersCount?: number;
  isVerified?: boolean;
}

export interface Post {
  id: string;
  author: Author;
  title: string;
  body: string;
  preview: string;
  coverUrl: string;
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  tier: Tier;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  author: Author;
  text: string;
  createdAt: string;
}

export interface ApiError {
  ok: false;
  error: { code: string; message: string };
}

export interface PostsPage {
  posts: Post[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface CommentsPage {
  comments: Comment[];
  nextCursor: string | null;
  hasMore: boolean;
}

export type WsPing = { type: 'ping' };

export type WsLikeUpdated = {
  type: 'like_updated';
  postId: string;
  likesCount: number;
};

export type WsCommentAdded = {
  type: 'comment_added';
  postId: string;
  comment: Comment;
};

export type WsMessage = WsPing | WsLikeUpdated | WsCommentAdded | Record<string, unknown>;
