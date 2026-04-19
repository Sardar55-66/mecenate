# Mecenate — тестовое мобильное приложение

React Native (Expo) клиент для тестового задания: лента постов, детальная публикация, лайки с анимацией (`Animated` + haptics), комментарии с ленивой подгрузкой, real-time обновления через WebSocket.

## Стек

- TypeScript, Expo SDK 54, React Navigation
- **React Query** — REST и пагинация
- **MobX** — фильтр ленты и состояние WebSocket
- **React Native `Animated`** — анимация лайка (без Reanimated, чтобы стабильно работать в **Expo Go**)
- **expo-haptics** — тактильный отклик на лайк
- **Дизайн-токены** — `src/theme/tokens.ts`

## Переменные окружения

По умолчанию используется публичный тестовый backend. При необходимости создайте `.env` (см. `.env.example`):

| Переменная                 | Назначение                                                                                      |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_API_BASE_URL` | Базовый URL REST API (без завершающего `/`)                                                     |
| `EXPO_PUBLIC_WS_BASE_URL`  | Базовый URL для WebSocket (схема `wss://`, без завершающего `/`; путь `/ws` добавляется в коде) |

## Запуск

```bash
npm install
npx expo start
```

Дальше отсканируйте QR в **Expo Go** (iOS/Android) или нажмите `i` / `a` для симулятора.

## Проверки

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint (конфиг Expo + Prettier)
npm run format      # Prettier — перезапись файлов
```

## Полезные ссылки из задания

- [OpenAPI](https://k8s.mectest.ru/test-app/openapi.json)
- [Документация API + WebSocket](https://k8s.mectest.ru/test-app/docs)
- [Figma — общий файл](https://www.figma.com/design/bAxXrk7TaPN13TZ60yf7uD/Test-Assignment?node-id=1-3265)
- [Figma — бесплатные посты (нода `1:3974`)](https://www.figma.com/design/bAxXrk7TaPN13TZ60yf7uD/Test-Assignment?node-id=1-3974)
- [Figma — платные посты (нода `1:4300`)](https://www.figma.com/design/bAxXrk7TaPN13TZ60yf7uD/Test-Assignment?node-id=1-4300)
- [Figma — детальный пост (нода `1:4108`)](https://www.figma.com/design/bAxXrk7TaPN13TZ60yf7uD/Test-Assignment?node-id=1-4108)

## Структура

- `src/api` — HTTP-клиент и методы к `/posts`, лайкам и комментариям
- `src/stores` — `authStore` (UUID в `AsyncStorage`), `feedStore` (табы фильтра), `realtimeStore` (WS + синхронизация с кэшем React Query)
- `src/screens` — лента и детальный экран
- `src/components` — карточка поста, табы, лайк, аватар
- `src/theme/tokens.ts` — цвета, отступы, типографика
