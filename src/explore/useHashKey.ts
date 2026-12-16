import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { KeyRef } from "../music/key";
import { DEFAULT_KEY, fromHash, toHash } from "./keyHash";

function subscribe(onChange: () => void) {
	window.addEventListener("hashchange", onChange);
	return () => window.removeEventListener("hashchange", onChange);
}

const getHash = () => window.location.hash;

/**
 * The key named in the URL hash, falling back to C major. Setting it adds a
 * history entry, so Back returns to the previous key.
 */
export function useHashKey(): [KeyRef, (key: KeyRef) => void] {
	const hash = useSyncExternalStore(subscribe, getHash);
	const key = useMemo(() => fromHash(hash) ?? DEFAULT_KEY, [hash]);
	const setKey = useCallback((next: KeyRef) => {
		window.location.hash = toHash(next);
	}, []);
	return [key, setKey];
}
