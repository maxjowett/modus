import { useMemo, useState } from "react";
import { Explorer } from "./explore/Explorer";
import { KeyPicker } from "./explore/KeyPicker";
import { toHash } from "./explore/keyHash";
import { useHashKey } from "./explore/useHashKey";
import type { LabelMode } from "./fretboard/Fretboard";
import { getKey } from "./music/key";
import { Spelled } from "./ui/Spelled";

type View = "explore" | "train";

export default function App() {
	const [keyRef, setKeyRef] = useHashKey();
	const keyInfo = useMemo(() => getKey(keyRef), [keyRef]);
	const [view, setView] = useState<View>("explore");
	const [labels, setLabels] = useState<LabelMode>("note");

	return (
		<main>
			<header className="app-header">
				<span className="wordmark">modus</span>
				<nav aria-label="View" className="segmented">
					{(["explore", "train"] as const).map((v) => (
						<button
							key={v}
							type="button"
							aria-pressed={view === v}
							onClick={() => setView(v)}
						>
							{v === "explore" ? "Explore" : "Train"}
						</button>
					))}
				</nav>
			</header>

			<KeyPicker value={keyRef} onChange={setKeyRef} />

			{view === "explore" ? (
				<Explorer
					key={toHash(keyRef)}
					keyInfo={keyInfo}
					labels={labels}
					onLabelsChange={setLabels}
				/>
			) : (
				<p className="muted">
					Training in <Spelled text={keyInfo.name} /> is on its way.
				</p>
			)}
		</main>
	);
}
