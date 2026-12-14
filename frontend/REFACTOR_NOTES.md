# Architecture foundation

The app uses Expo Router. Keep route files in `app/` as route entry points and move reusable implementation into `src/` modules.

New shared architecture:
- `src/components/common`: glass card, buttons, inputs, headers, app logo
- `src/theme`: shared color, typography, spacing, radius, shadow and glass tokens
- `src/services/api`: API client and endpoint modules
- `src/services/mock`: mock service data
- `src/hooks`: shared data hooks
- `src/context`: app-wide context (existing shopping contexts remain in their feature folder during incremental migration)
- `src/navigation`: reserved for navigation helpers; Expo Router routes are still authoritative in `app/`
- `src/utils`, `src/types`, `src/assets`: shared helpers, types and assets (expand during screen migration)

`expo-blur` is already installed in this project. `GlassCard` uses it with a translucent surface and border. Set `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_USE_MOCKS=false` to use the station REST endpoint.

Incremental migration is intentional: the current route/screens are retained to avoid breaking app functionality. Shared components and services are now available to progressively migrate existing screens.
