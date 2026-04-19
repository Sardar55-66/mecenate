import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Post } from '../api/types';
import { colors, radii, shadows, space, typography } from '../theme/tokens';
import { Avatar } from './Avatar';
import { CommentGlyphIcon } from './CommentGlyphIcon';
import { LikeButton } from './LikeButton';
import { PaidCoverBlur } from './PaidCoverBlur';
import { PaidDonateIcon } from './PaidDonateIcon';

type Props = {
  post: Post;
  onPress: () => void;
  onToggleLike: () => void;
  likeBusy?: boolean;
};

function isPaidLocked(post: Post) {
  return post.tier === 'paid' && !post.body?.trim();
}

/** Порог длины превью: при большем тексте показываем «Показать еще», как в макете. */
function shouldOfferReadMore(preview: string) {
  return preview.trim().length > 96;
}

export function PostCard({ post, onPress, onToggleLike, likeBusy }: Props) {
  const locked = isPaidLocked(post);
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const showReadMore = !locked && shouldOfferReadMore(post.preview);

  return (
    <View style={styles.cardWrap}>
      <View style={styles.card}>
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [styles.tapArea, pressed && styles.tapPressed]}
        >
          <View style={styles.cardInner}>
            <View style={styles.authorRow}>
              <Avatar uri={post.author.avatarUrl} label={post.author.displayName} size={40} />
              <Text style={styles.authorName} numberOfLines={1}>
                {post.author.displayName}
              </Text>
            </View>

            {locked ? (
              <>
                <View style={styles.mediaWrap}>
                  <Image source={{ uri: post.coverUrl }} style={styles.cover} contentFit="cover" />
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
                </View>
                <View style={styles.skeletonBlock}>
                  <View style={styles.skeletonTitle} />
                  <View style={styles.skeletonBody} />
                </View>
              </>
            ) : (
              <View style={styles.mediaColumn}>
                <View style={styles.mediaWrap}>
                  <Image source={{ uri: post.coverUrl }} style={styles.cover} contentFit="cover" />
                </View>
                <Text style={styles.title} numberOfLines={2}>
                  {post.title}
                </Text>
                <View style={styles.previewShell}>
                  <Text style={styles.preview} numberOfLines={previewExpanded ? undefined : 2}>
                    {post.preview}
                  </Text>
                  {showReadMore && !previewExpanded && (
                    <View style={styles.readMoreBar} pointerEvents="box-none">
                      <View style={styles.readMoreStrip}>
                        <LinearGradient
                          colors={['rgba(255,255,255,0)', colors.surface]}
                          locations={[0, 1]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={styles.readMoreFade}
                        />
                        <Pressable
                          onPress={() => setPreviewExpanded(true)}
                          hitSlop={8}
                          style={({ pressed }) => [
                            styles.readMorePressable,
                            pressed && styles.readMorePressablePressed,
                          ]}
                        >
                          <Text style={styles.readMoreText}>Показать еще</Text>
                        </Pressable>
                      </View>
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>
        </Pressable>

        {!locked && (
          <View style={styles.actions}>
            <LikeButton
              likesCount={post.likesCount}
              liked={post.isLiked}
              busy={likeBusy}
              onPress={onToggleLike}
            />
            <View style={styles.commentPill}>
              <View style={styles.commentIconWrap}>
                <CommentGlyphIcon size={15} />
              </View>
              <Text style={styles.commentCount}>{post.commentsCount}</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrap: {
    marginHorizontal: space.lg,
    marginBottom: space.lg,
  },
  card: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  tapArea: {
    borderRadius: radii.lg,
  },
  tapPressed: {
    opacity: 0.97,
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
  authorName: {
    ...typography.author,
    color: colors.textPrimary,
    flex: 1,
  },
  mediaColumn: {
    gap: space.sm,
    alignSelf: 'stretch',
  },
  mediaWrap: {
    borderRadius: radii.sm,
    overflow: 'hidden',
    position: 'relative',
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
  previewShell: {
    minHeight: 40,
    position: 'relative',
    alignSelf: 'stretch',
  },
  preview: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  readMoreBar: {
    position: 'absolute',
    top: 9,
    left: 170,
    bottom: 0,
    paddingBottom: space.xs,
    flexDirection: 'row',
    alignItems: 'flex-end',
    width: 240,
    height: 50,
  },
  readMoreStrip: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopLeftRadius: radii.sm,
    overflow: 'hidden',
    maxWidth: '78%',
  },
  readMoreFade: {
    width: 60,
    height: 26,
    marginRight: -1,
  },
  readMorePressable: {
    justifyContent: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: space.xs,
    paddingVertical: 2,
    borderBottomRightRadius: radii.sm,
  },
  readMorePressablePressed: {
    opacity: 0.88,
  },
  readMoreText: {
    ...typography.link,
    color: colors.link,
    paddingBottom: 10,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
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
});
