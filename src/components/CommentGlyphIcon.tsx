import Ionicons from '@expo/vector-icons/Ionicons';

import { colors } from '../theme/tokens';

type Props = {
  size?: number;
  color?: string;
};

/** Заполненный «пузырь» комментария как в макете (Ionicons `chatbubble`). */
export function CommentGlyphIcon({ size = 15, color = colors.textSecondary }: Props) {
  return <Ionicons name="chatbubble" size={size} color={color} />;
}
