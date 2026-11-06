// Lets TypeScript understand image imports like `import logo from '…/logo.png'`.
declare module '*.png' {
  import type { ImageSourcePropType } from 'react-native';
  const source: ImageSourcePropType;
  export default source;
}

// Audio imports, e.g. `require('…/soft-piano.m4a')` gives an asset id for expo-audio.
declare module '*.m4a' {
  const asset: number;
  export default asset;
}
