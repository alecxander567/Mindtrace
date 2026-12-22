# Mindtrace Mobile

Expo React Native application (TypeScript), scaffolded in Phase 2 with Expo SDK 58.

```bash
npm install
npm start          # or: npx expo start
npm run typecheck
```

- API address: set `EXPO_PUBLIC_API_BASE_URL` (see `.env.example`). On a physical
  device use the computer's LAN IP, not `localhost`.
- Theme tokens live in `src/theme` (Lavender Lilt, see `../docs/DESIGN_SYSTEM.md`).
- The logo source is `assets/mindtrace-logo.svg`; it is rendered by
  `src/components/Logo.tsx` and used to generate the launcher icon PNGs.
