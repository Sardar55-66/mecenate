import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { InfiniteData } from '@tanstack/react-query';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';

import { createComment, fetchCommentsPage, fetchPost, toggleLike } from '../api/postsApi';
import type { Comment, Post, PostsPage } from '../api/types';
import { Avatar } from '../components/Avatar';
import { CommentGlyphIcon } from '../components/CommentGlyphIcon';
import { CommentInlineLike } from '../components/CommentInlineLike';
import { LikeButton } from '../components/LikeButton';
import { PaidCoverBlur } from '../components/PaidCoverBlur';
import { PaidDonateIcon } from '../components/PaidDonateIcon';
import type { RootStackParamList } from '../navigation/types';
import { authStore } from '../stores/authStore';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PostDetail'>;

function mergePostIntoFeeds(queryClient: ReturnType<typeof useQueryClient>, post: Post) {
  queryClient.setQueriesData({ predicate: (q) => q.queryKey[0] === 'posts' }, (old) => {
    if (!old || typeof old !== 'object' || !('pages' in old)) return old;
    const data = old as InfiniteData<PostsPage>;
    return {
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        posts: page.posts.map((p) => (p.id === post.id ? { ...p, ...post } : p)),
      })),
    };
  });
}

function paidLocked(post: Post) {
  return post.tier === 'paid' && !post.body?.trim();
}

function commentWord(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m100 >= 11 && m100 <= 14) return 'комментариев';
  if (m10 === 1) return 'комментарий';
  if (m10 >= 2 && m10 <= 4) return 'комментария';
  return 'комментариев';
}

export const PostDetailScreen = observer(function PostDetailScreen({ route, navigation }: Props) {
  const postId = route.params?.postId ?? '';
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState('');

  const postQuery = useQuery({
    queryKey: ['post', postId],
    enabled: authStore.ready && Boolean(postId),
    queryFn: async () => {
      const token = authStore.requireToken();
      return fetchPost(token, postId);
    },
  });

  const commentsQuery = useInfiniteQuery({
    queryKey: ['comments', postId],
    enabled: authStore.ready && Boolean(postId),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const token = authStore.requireToken();
      return fetchCommentsPage(token, postId, { cursor: pageParam });
    },
    getNextPageParam: (last) => (last.hasMore && last.nextCursor ? last.nextCursor : undefined),
  });

  const comments = useMemo(
    () => commentsQuery.data?.pages.flatMap((p) => p.comments) ?? [],
    [commentsQuery.data],
  );

  const likeMutation = useMutation({
    mutationFn: async () => {
      const token = authStore.requireToken();
      return toggleLike(token, postId);
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['post', postId] });
      const previous = queryClient.getQueryData<Post>(['post', postId]);
      if (!previous) return { previous };
      const nextLiked = !previous.isLiked;
      const nextCount = nextLiked ? previous.likesCount + 1 : Math.max(0, previous.likesCount - 1);
      const optimistic: Post = { ...previous, isLiked: nextLiked, likesCount: nextCount };
      queryClient.setQueryData(['post', postId], optimistic);
      mergePostIntoFeeds(queryClient, optimistic);
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(['post', postId], ctx.previous);
        mergePostIntoFeeds(queryClient, ctx.previous);
      }
    },
    onSuccess: (data) => {
      const current = queryClient.getQueryData<Post>(['post', postId]);
      if (!current) return;
      const merged: Post = { ...current, isLiked: data.isLiked, likesCount: data.likesCount };
      queryClient.setQueryData(['post', postId], merged);
      mergePostIntoFeeds(queryClient, merged);
    },
  });

  const commentMutation = useMutation({
    mutationFn: async (text: string) => {
      const token = authStore.requireToken();
      return createComment(token, postId, text);
    },
    onSuccess: (comment) => {
      setDraft('');

      const existingComments = queryClient.getQueryData<
        InfiniteData<{ comments: Comment[]; nextCursor: string | null; hasMore: boolean }>
      >(['comments', postId]);
      const duplicateInCache =
        !!existingComments &&
        existingComments.pages.some((p) => p.comments.some((c) => c.id === comment.id));

      if (!duplicateInCache) {
        queryClient.setQueryData<Post>(['post', postId], (prev) =>
          prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : prev,
        );
        const updatedPost = queryClient.getQueryData<Post>(['post', postId]);
        if (updatedPost) mergePostIntoFeeds(queryClient, updatedPost);
      }

      queryClient.setQueryData<
        InfiniteData<{ comments: Comment[]; nextCursor: string | null; hasMore: boolean }>
      >(['comments', postId], (prev) => {
        if (!prev || prev.pages.length === 0) return prev;
        const duplicate = prev.pages.some((p) => p.comments.some((c) => c.id === comment.id));
        if (duplicate) return prev;
        const pages = prev.pages.map((page, idx) =>
          idx === prev.pages.length - 1 ? { ...page, comments: [...page.comments, comment] } : page,
        );
        return { ...prev, pages };
      });
    },
  });

  const post = postQuery.data;
  const hasComments = comments.length > 0;

  const header = useMemo(() => {
    if (!post) {
      return (
        <View style={styles.headerLoading}>
          <ActivityIndicator color={colors.accent} />
        </View>
      );
    }

    const cardBottomRadius = !hasComments ? radii.lg : 0;
    const locked = paidLocked(post);

    return (
      <View style={styles.headerWrap}>
        <View
          style={[
            styles.card,
            { borderBottomLeftRadius: cardBottomRadius, borderBottomRightRadius: cardBottomRadius },
          ]}
        >
          <View style={styles.cardInner}>
            <View style={styles.authorRow}>
              <Avatar uri={post.author.avatarUrl} label={post.author.displayName} size={40} />
              <Text style={styles.author} numberOfLines={1}>
                {post.author.displayName}
              </Text>
            </View>

            <View style={styles.mediaWrap}>
              <Image source={{ uri: post.coverUrl }} style={styles.cover} contentFit="cover" />
              {locked && (
                <>
                  <PaidCoverBlur />
                  <View style={styles.overlay}>
                    <View style={styles.overlayInner}>
                      <PaidDonateIcon />
                      <Text style={styles.overlayTitle}>
                        Контент скрыт пользователем.{'\n'}Доступ откроется после доната
                      </Text>
                      <Pressable style={styles.donateBtn} onPress={() => {}}>
                        <Text style={styles.donateBtnText}>Отправить донат</Text>
                      </Pressable>
                    </View>
                  </View>
                </>
              )}
            </View>

            {locked ? (
              <View style={styles.skeletonBlock}>
                <View style={styles.skeletonTitle} />
                <View style={styles.skeletonBody} />
              </View>
            ) : (
              <>
                <Text style={styles.title}>{post.title}</Text>
                <Text style={styles.body}>{post.body}</Text>
              </>
            )}

            <View style={styles.likeRow}>
              <LikeButton
                likesCount={post.likesCount}
                liked={post.isLiked}
                busy={likeMutation.isPending}
                onPress={() => likeMutation.mutate()}
              />
              <View style={styles.commentPill}>
                <View style={styles.commentIconWrap}>
                  <CommentGlyphIcon size={15} />
                </View>
                <Text style={styles.commentCount}>{post.commentsCount}</Text>
              </View>
            </View>

            <View style={styles.commentsHeading}>
              <Text style={styles.commentsHeadingLeft}>
                {post.commentsCount} {commentWord(post.commentsCount)}
              </Text>
              <Pressable>
                <Text style={styles.commentsHeadingLink}>Сначала новые</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    );
  }, [hasComments, likeMutation, post]);

  if (!postId) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.headerLoading}>
          <Text style={styles.error}>Не удалось открыть публикацию.</Text>
          <Pressable onPress={() => navigation.replace('Feed')} style={styles.backToFeed}>
            <Text style={styles.linkText}>К ленте</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (postQuery.isError) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.headerLoading}>
          <Text style={styles.error}>Не удалось загрузить публикацию.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      >
        <FlatList
          data={comments}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={header}
          renderItem={({ item, index }) => (
            <CommentRow
              comment={item}
              isLast={index === comments.length - 1 && !commentsQuery.isFetchingNextPage}
            />
          )}
          contentContainerStyle={styles.list}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (commentsQuery.hasNextPage && !commentsQuery.isFetchingNextPage) {
              void commentsQuery.fetchNextPage();
            }
          }}
          ListEmptyComponent={
            !commentsQuery.isLoading ? (
              <View style={[styles.emptyComments, hasComments ? null : styles.emptyAttached]}>
                <Text style={styles.empty}>Пока нет комментариев — будьте первым.</Text>
              </View>
            ) : null
          }
          ListFooterComponent={
            commentsQuery.isFetchingNextPage ? (
              <View style={styles.footerSpinner}>
                <ActivityIndicator color={colors.accent} />
              </View>
            ) : null
          }
        />
        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Ваш комментарий"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            multiline
            maxLength={500}
          />
          <Pressable
            onPress={() => {
              const text = draft.trim();
              if (!text || commentMutation.isPending) return;
              commentMutation.mutate(text);
            }}
            style={({ pressed }) => [
              styles.sendBtn,
              (!draft.trim() || commentMutation.isPending) && styles.sendBtnDisabled,
              pressed && draft.trim() && styles.sendBtnPressed,
            ]}
          >
            <Text style={styles.sendGlyph}>➤</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
});

function CommentRow({ comment, isLast }: { comment: Comment; isLast: boolean }) {
  return (
    <View style={[styles.commentRow, isLast && styles.commentRowLast]}>
      <Avatar uri={comment.author.avatarUrl} label={comment.author.displayName} size={40} />
      <View style={styles.commentBody}>
        <Text style={styles.commentAuthor}>{comment.author.displayName}</Text>
        <Text style={styles.commentText}>{comment.text}</Text>
      </View>
      <CommentInlineLike commentId={comment.id} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  list: {
    paddingBottom: space.xl,
  },
  headerLoading: {
    paddingVertical: space.xxxl,
    alignItems: 'center',
  },
  error: {
    ...typography.body,
    color: colors.danger,
    textAlign: 'center',
    paddingHorizontal: space.lg,
  },
  backToFeed: {
    marginTop: space.md,
    paddingVertical: space.sm,
    paddingHorizontal: space.lg,
  },
  linkText: {
    ...typography.bodySemi,
    color: colors.link,
    textAlign: 'center',
  },
  headerWrap: {
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    overflow: 'hidden',
  },
  cardInner: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.md,
    gap: space.lg,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  author: {
    ...typography.author,
    color: colors.textPrimary,
    flex: 1,
  },
  mediaWrap: {
    borderRadius: radii.sm,
    overflow: 'hidden',
    width: '100%',
    aspectRatio: 1,
    backgroundColor: colors.surfaceElevated,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  overlayInner: {
    alignItems: 'center',
    gap: space.sm,
    maxWidth: 280,
  },
  overlayTitle: {
    ...typography.bodySemi,
    color: colors.surface,
    textAlign: 'center',
  },
  donateBtn: {
    marginTop: space.xs,
    minHeight: 42,
    paddingHorizontal: space.xxl,
    paddingVertical: space.sm,
    borderRadius: radii.xl,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donateBtnText: {
    ...typography.bodySemi,
    color: colors.surface,
  },
  skeletonBlock: {
    gap: space.sm,
    paddingTop: space.sm,
  },
  skeletonTitle: {
    height: 26,
    width: 164,
    borderRadius: radii.tabPill,
    backgroundColor: colors.skeleton,
  },
  skeletonBody: {
    height: 40,
    width: '100%',
    borderRadius: radii.tabPill,
    backgroundColor: colors.skeleton,
  },
  title: {
    ...typography.postTitle,
    color: colors.textPrimary,
  },
  body: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  likeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  commentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingLeft: 6,
    paddingRight: space.md,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.chipBg,
  },
  commentIconWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentCount: {
    ...typography.captionBold,
    color: colors.textSecondary,
  },
  commentsHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: space.sm,
  },
  commentsHeadingLeft: {
    ...typography.bodySemi,
    color: colors.textMeta,
  },
  commentsHeadingLink: {
    ...typography.bodyMedium,
    color: colors.link,
  },
  commentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginHorizontal: space.lg,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  commentRowLast: {
    borderBottomLeftRadius: radii.lg,
    borderBottomRightRadius: radii.lg,
    marginBottom: space.md,
  },
  commentBody: {
    flex: 1,
    gap: 2,
  },
  commentAuthor: {
    ...typography.author,
    color: colors.textPrimary,
  },
  commentText: {
    ...typography.commentBody,
    color: colors.textPrimary,
  },
  emptyComments: {
    marginHorizontal: space.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: space.lg,
    paddingBottom: space.lg,
    borderBottomLeftRadius: radii.lg,
    borderBottomRightRadius: radii.lg,
  },
  emptyAttached: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  empty: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  footerSpinner: {
    paddingVertical: space.md,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: 13,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderRadius: radii.input,
    borderWidth: 2,
    borderColor: colors.inputBorder,
    paddingHorizontal: space.lg,
    paddingVertical: 10,
    ...typography.bodyMedium,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.35,
  },
  sendBtnPressed: {
    opacity: 0.75,
  },
  sendGlyph: {
    ...typography.captionBold,
    fontSize: 18,
    color: colors.accent,
  },
});
