# Project architecture decisions

- Mirra Studio Noir "warm editorial" is the sole visual system: dark chocolate surfaces, cream actions and text, warm taupe accents, DM Serif Display + Fira Sans, and floating pill dock navigation.
- The app ships dark-first without requiring a `.dark` class; the chocolate-and-cream palette is the default theme.
- Hairstyle previews use the current Lovable image-edit endpoint and save generated PNGs to the authenticated user's storage path, because generated base64 output must become a durable app URL.
- The web app runs on TanStack Start with file routes in `src/routes/`; page components stay in `src/pages/` and navigate through `src/lib/router-compat.tsx`, because pages render on the server first and a phone app can only be added beside this stack.
- Backend functions stay in `supabase/functions/` rather than moving into the web app, because the native iOS app calls the same functions by name.
- The native iOS app lives in `ios-native/` (SwiftUI, XcodeGen project.yml) and shares the same backend tables and server functions as the web app, so both clients stay in sync.
- The App Store and Google Play app is the Expo app in `expo/` (Expo Router, NativeWind), dark in both appearances with the same Studio Noir palette and fonts; it reads and writes shared data only through operations under `src/routes/api/public/`, because installed builds keep calling the routes they shipped with.
- Phone card payments open the hosted Stripe page from the existing `create-payment` function (`returnTo: "app"`) and are confirmed by `confirm-payment` when the person returns, because visits are real-world services and the native Stripe module would need its own native setup.
