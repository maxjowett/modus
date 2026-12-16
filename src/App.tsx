import { useMemo, useState } from "react";
import { Note } from "tonal";
import { Fretboard, type LabelMode } from "./fretboard/Fretboard";
import { formatChord, formatNote } from "./music/format";
import { getKey, modeLabel } from "./music/key";

// Placeholder until the key explorer lands (PLAN.md step 3).
export default function App() {
	const key = useMemo(() => getKey({ tonic: "D", mode: "dorian" }), []);
	const [labels, setLabels] = useState<LabelMode>("note");
	const [chord, setChord] = useState<number | null>(null);

	const emphasis = useMemo(
		() =>
			chord === null
				? undefined
				: new Set(key.chords[chord].notes.map((n) => Note.chroma(n))),
		[key, chord],
	);

	return (
		<main>
			<h1>
				{formatNote(key.tonic)} {modeLabel(key.mode)}
			</h1>
			<p>{key.notes.map(formatNote).join(" ")}</p>
			<p className="chords">
				{key.chords.map((c, i) => (
					<button
						key={c.seventh}
						type="button"
						aria-pressed={chord === i}
						onClick={() => setChord(chord === i ? null : i)}
					>
						{c.numeral} {formatChord(c.seventh)}
					</button>
				))}
			</p>
			<p>
				<button
					type="button"
					onClick={() => setLabels(labels === "note" ? "degree" : "note")}
				>
					Show {labels === "note" ? "degrees" : "note names"}
				</button>
			</p>
			<Fretboard keyInfo={key} labels={labels} emphasis={emphasis} />
		</main>
	);
}
