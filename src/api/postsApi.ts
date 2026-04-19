import { apiGet, apiPostJson } from './client';
import type { Comment, CommentsPage, Post, PostsPage } from './types';

export async function fetchPostsPage(
  token: string,
  params: { cursor?: string; tier?: 'free' | 'paid' },
): Promise<PostsPage> {
  const search = new URLSearchParams();
  search.set('limit', '15');
  if (params.cursor) search.set('cursor', params.cursor);
  if (params.tier) search.set('tier', params.tier);
  const qs = search.toString();
  return apiGet<PostsPage>(`/posts?${qs}`, token);
}

export async function fetchPost(token: string, id: string): Promise<Post> {
  const data = await apiGet<{ post: Post }>(`/posts/${encodeURIComponent(id)}`, token);
  return data.post;
}

export async function toggleLike(
  token: string,
  postId: string,
): Promise<{ isLiked: boolean; likesCount: number }> {
  return apiPostJson<{ isLiked: boolean; likesCount: number }>(
    `/posts/${encodeURIComponent(postId)}/like`,
    token,
    {},
  );
}

export async function fetchCommentsPage(
  token: string,
  postId: string,
  params: { cursor?: string },
): Promise<CommentsPage> {
  const search = new URLSearchParams();
  search.set('limit', '20');
  if (params.cursor) search.set('cursor', params.cursor);
  return apiGet<CommentsPage>(
    `/posts/${encodeURIComponent(postId)}/comments?${search.toString()}`,
    token,
  );
}

export async function createComment(token: string, postId: string, text: string): Promise<Comment> {
  const data = await apiPostJson<{ comment: Comment }>(
    `/posts/${encodeURIComponent(postId)}/comments`,
    token,
    { text },
  );
  return data.comment;
}
