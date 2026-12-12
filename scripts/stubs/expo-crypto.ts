// Stand-in for expo-crypto in Node, backed by Node's own crypto module.
import { randomBytes, randomUUID as nodeUUID } from 'node:crypto';
export const randomUUID = () => nodeUUID();
export const getRandomBytes = (n: number) => new Uint8Array(randomBytes(n));
