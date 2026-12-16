/**
 * Tonal writes accidentals in ASCII ("Bb", "F##", "Cm7b5"). These turn them
 * into the symbols shown on screen.
 */

const ACCIDENTAL: Record<string, string> = {
	"##": "𝄪",
	bb: "𝄫",
	"#": "♯",
	b: "♭",
};

function symbols(accidentals: string): string {
	// Pairs first, so "###" reads as 𝄪♯ rather than ♯♯♯.
	return accidentals.replace(/##|bb|#|b/g, (a) => ACCIDENTAL[a]);
}

/** A note or pitch class: "Bb" → "B♭", "F##4" → "F𝄪4". */
export function formatNote(note: string): string {
	const match = /^([A-Ga-g])([#b]*)(.*)$/.exec(note);
	if (!match) return note;
	const [, letter, accidentals, rest] = match;
	return letter.toUpperCase() + symbols(accidentals) + rest;
}

/** A chord symbol: "Bbmaj7" → "B♭maj7", "F#m7b5" → "F♯m7♭5", "FMaj7" → "Fmaj7". */
export function formatChord(chord: string): string {
	const match = /^([A-G][#b]*)(.*)$/.exec(chord);
	if (!match) return chord;
	const [, root, quality] = match;
	return (
		formatNote(root) +
		quality
			.replace(/^Maj/, "maj")
			.replace(/([#b]+)(\d)/g, (_, a: string, n: string) => symbols(a) + n)
	);
}
