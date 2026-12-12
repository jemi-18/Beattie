// Stand-in for React Native when the app's logic runs in Node (see scripts/run-ts.mjs).
export const Platform = { OS: 'node', select: <T>(o: { default?: T }) => o.default };
export const DevSettings = { reload() {} };
