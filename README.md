# Beattie

Beattie is an Expo and React Native app for supportive food and mood journaling.

## Run locally

```sh
npm install
npx expo start
```

Use the Expo CLI to open the app on a device or simulator. To run on web:

```sh
npx expo start --web
```

The web build uses SQLite WebAssembly. A deployed web app must serve the
`Cross-Origin-Embedder-Policy: credentialless` and
`Cross-Origin-Opener-Policy: same-origin` response headers so SQLite can use
`SharedArrayBuffer`.
