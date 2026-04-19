import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { observer } from 'mobx-react-lite';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchPostsPage, toggleLike } from '../api/postsApi';
import { FilterTabs } from '../components/FilterTabs';
import { PostCard } from '../components/PostCard';
import type { RootStackParamList } from '../navigation/types';
import { authStore } from '../stores/authStore';
import { feedStore } from '../stores/feedStore';
import { colors, radii, space, typography } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Feed'>;

export const FeedScreen = observer(function FeedScreen({ navigation }: Props) {
  const queryClient = useQueryClient();
  const tierParam = feedStore.tier === 'all' ? undefined : feedStore.tier;

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      const token = authStore.requireToken();
      return toggleLike(token, postId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts', feedStore.tier] });
    },
  });

  const query = useInfiniteQuery({
    queryKey: ['posts', feedStore.tier],
    enabled: authStore.ready,
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const token = authStore.requireToken();
      return fetchPostsPage(token, { cursor: pageParam, tier: tierParam });
    },
    getNextPageParam: (last) => (last.hasMore && last.nextCursor ? last.nextCursor : undefined),
  });

  const posts = query.data?.pages.flatMap((p) => p.posts) ?? [];
  const initialLoading = query.isLoading && !query.data;
  const fatalError = query.isError && !query.data;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <FilterTabs />
      {initialLoading && (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      )}
      {fatalError && (
        <View style={styles.center}>
          <Text style={styles.error}>Не удалось загрузить публикации.</Text>
          <Pressable
            onPress={() => void query.refetch()}
            style={({ pressed }) => [styles.retryBtn, pressed && styles.retryBtnPressed]}
          >
            <Text style={styles.retryLabel}>Повторить</Text>
          </Pressable>
        </View>
      )}
      {!initialLoading && !fatalError && (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
              onToggleLike={() => likeMutation.mutate(item.id)}
              likeBusy={likeMutation.isPending && likeMutation.variables === item.id}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={query.isFetching && !query.isFetchingNextPage}
              onRefresh={() => void query.refetch()}
              tintColor={colors.accent}
            />
          }
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) {
              void query.fetchNextPage();
            }
          }}
          ListFooterComponent={
            query.isFetchingNextPage ? (
              <View style={styles.footer}>
                <ActivityIndicator color={colors.accent} />
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  listContent: {
    paddingTop: space.lg,
    paddingBottom: space.xxl,
  },
  center: {
    padding: space.lg,
  },
  error: {
    ...typography.body,
    color: colors.danger,
    textAlign: 'center',
    marginBottom: space.md,
  },
  retryBtn: {
    marginTop: space.xs,
    paddingVertical: space.sm,
    paddingHorizontal: space.xl,
    borderRadius: radii.xl,
    backgroundColor: colors.accent,
  },
  retryBtnPressed: {
    opacity: 0.9,
  },
  retryLabel: {
    ...typography.bodySemi,
    color: colors.surface,
  },
  footer: {
    paddingVertical: space.lg,
  },
});
