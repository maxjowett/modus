import { useMemo, useState } from "react";
import { Explorer } from "./explore/Explorer";
import { KeyPicker } from "./explore/KeyPicker";
import { toHash } from "./explore/keyHash";
import { useHashKey } from "./explore/useHashKey";
import type { LabelMode } from "./fretboard/Fretboard";
import { getKey } from "./music/key";

export default function App() {
	const [keyRef, setKeyRef] = useHashKey();
	const keyInfo = useMemo(() => getKey(keyRef), [keyRef]);
	const [labels, setLabels] = useState<LabelMode>("note");

	return (
		<main>
			<header className="app-header">
				<span className="wordmark">modus</span>
				<span className="tagline">Keys, modes and chords on the fretboard</span>
			</header>

			<KeyPicker value={keyRef} onChange={setKeyRef} />

			<Explorer
				key={toHash(keyRef)}
				keyInfo={keyInfo}
				labels={labels}
				onLabelsChange={setLabels}
			/>
		</main>
	);
}
