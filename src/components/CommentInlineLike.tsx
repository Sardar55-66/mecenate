import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, typography } from '../theme/tokens';

const HEART_SIZE = 16;

/**
 * Лайк комментария только на клиенте (в OpenAPI нет эндпоинта лайка комментария).
 * Начальное число лайков — стабильный демо-сид от id, дальше только локальный state.
 */
function seedLikes(commentId: string) {
  let h = 0;
  for (let i = 0; i < commentId.length; i++) {
    h = (h + commentId.charCodeAt(i) * (i + 1)) % 251;
  }
  return h % 6;
}

type Props = {
  commentId: string;
};

export function CommentInlineLike({ commentId }: Props) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(() => seedLikes(commentId));

  const toggle = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLiked((prev) => {
      const next = !prev;
      setCount((c) => (next ? c + 1 : Math.max(0, c - 1)));
      return next;
    });
  };

  return (
    <Pressable onPress={toggle} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.heartWrap}>
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={HEART_SIZE}
          color={liked ? colors.heartActive : colors.textSecondary}
        />
      </View>
      <Text style={styles.count}>{count}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
    paddingLeft: 4,
    minWidth: 44,
    justifyContent: 'flex-end',
  },
  pressed: {
    opacity: 0.85,
  },
  heartWrap: {
    width: HEART_SIZE,
    height: HEART_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    ...typography.captionBold,
    color: colors.textSecondary,
    minWidth: 10,
  },
});
