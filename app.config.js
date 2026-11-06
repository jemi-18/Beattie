// Extends app.json with the Google and Facebook sign-in settings.
// The keys come from .env.local (see .env.example), so nobody has to edit
// them in two places. Expo loads .env files before reading this config.
//
// These plugins only change the native (Android/iOS) project, so they are only
// added when a native build is being made: on EAS Build, or with
// `npx expo prebuild` / `npx expo run:android|ios`. Plain `npx expo start`
// (Expo Go, web preview, or an already-installed development build) skips them.
const path = require('path');

const env = (name) => process.env[name] || '';

const isNativeBuild =
  process.env.EAS_BUILD === 'true' ||
  process.argv.some((arg) => arg === 'prebuild' || arg.startsWith('run:'));

// Point at each plugin file directly, so it's found the same way on every computer.
const pluginFile = (...parts) => path.join(__dirname, 'node_modules', ...parts, 'app.plugin.js');

// "123-abc.apps.googleusercontent.com" -> "com.googleusercontent.apps.123-abc"
function googleIosUrlScheme(iosClientId) {
  if (!iosClientId) return 'com.googleusercontent.apps.REPLACE_ME';
  return iosClientId.split('.').reverse().join('.');
}

module.exports = ({ config }) => {
  if (!isNativeBuild) return config;

  const facebookAppId = env('EXPO_PUBLIC_FACEBOOK_APP_ID');

  return {
    ...config,
    plugins: [
      ...(config.plugins ?? []),
      // Calm sounds only play audio: no microphone, no background playback.
      [
        pluginFile('expo-audio'),
        { microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false },
      ],
      [
        pluginFile('@react-native-google-signin', 'google-signin'),
        { iosUrlScheme: googleIosUrlScheme(env('EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID')) },
      ],
      [
        pluginFile('react-native-fbsdk-next'),
        {
          appID: facebookAppId || '0',
          clientToken: env('FACEBOOK_CLIENT_TOKEN') || 'REPLACE_ME',
          displayName: 'Beattie',
          scheme: `fb${facebookAppId || '0'}`,
          // Beattie doesn't track people: keep Facebook's ad and analytics features off.
          advertiserIDCollectionEnabled: false,
          autoLogAppEventsEnabled: false,
          isAutoInitEnabled: true,
          iosUserTrackingPermission: false,
        },
      ],
    ],
  };
};
