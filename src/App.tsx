import { formatChord, formatNote } from "./music/format";
import { getKey, modeLabel } from "./music/key";

// Placeholder until the key explorer lands (PLAN.md step 3).
export default function App() {
	const key = getKey({ tonic: "D", mode: "dorian" });
	return (
		<main>
			<h1>
				{formatNote(key.tonic)} {modeLabel(key.mode)}
			</h1>
			<p>{key.notes.map(formatNote).join(" ")}</p>
			<p>
				{key.chords
					.map((c) => `${c.numeral} ${formatChord(c.seventh)}`)
					.join(" · ")}
			</p>
		</main>
	);
}
