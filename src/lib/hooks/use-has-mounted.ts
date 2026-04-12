import { useSyncExternalStore } from 'react';

/**
 * SSR-safe hook that returns `true` after the component has mounted on the client.
 * Uses `useSyncExternalStore` instead of `useState` + `useEffect` to avoid
 * the react-hooks/set-state-in-effect lint error.
 */

const emptySubscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function useHasMounted(): boolean {
  return useSyncExternalStore(emptySubscribe, getSnapshot, getServerSnapshot);
}
