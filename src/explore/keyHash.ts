import { Note } from "tonal";
import { type KeyRef, MODES, type ModeName } from "../music/key";

/**
 * The selected key lives in the URL hash, readable and shareable:
 * #d-dorian, #b-flat-major, #f-sharp-minor.
 */

export const DEFAULT_KEY: KeyRef = { tonic: "C", mode: "ionian" };

const MODE_SLUG: Partial<Record<ModeName, string>> = {
	ionian: "major",
	aeolian: "minor",
};

const ACCIDENTAL_SLUG: Record<string, string> = { "#": "sharp", b: "flat" };

export function toHash({ tonic, mode }: KeyRef): string {
	const { letter, acc } = Note.get(tonic);
	const accidentals = [...acc].map((a) => ACCIDENTAL_SLUG[a]);
	const parts = [letter.toLowerCase(), ...accidentals, MODE_SLUG[mode] ?? mode];
	return `#${parts.join("-")}`;
}

/** The key a hash names, or null if it names none. */
export function fromHash(hash: string): KeyRef | null {
	const parts = hash.replace(/^#/, "").toLowerCase().split("-");
	if (parts.length < 2) return null;
	const [letter, ...rest] = parts;
	const modeSlug = rest.pop() as string;
	const mode = MODES.find((m) => m === modeSlug || MODE_SLUG[m] === modeSlug);
	if (!mode || !/^[a-g]$/.test(letter)) return null;

	let acc = "";
	for (const part of rest) {
		if (part === "sharp") acc += "#";
		else if (part === "flat") acc += "b";
		else return null;
	}
	// Mixed or more than double accidentals aren't keys anyone writes.
	if (acc.length > 2 || (acc.includes("#") && acc.includes("b"))) return null;
	return { tonic: letter.toUpperCase() + acc, mode };
}
