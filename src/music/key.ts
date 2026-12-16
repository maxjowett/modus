import { Chord, Interval, Key, Mode, Note } from "tonal";
import { formatNote } from "./format";

/** The seven modes of the major scale, in order. */
export const MODES = [
	"ionian",
	"dorian",
	"phrygian",
	"lydian",
	"mixolydian",
	"aeolian",
	"locrian",
] as const;

export type ModeName = (typeof MODES)[number];

/** Tonics offered in the picker: each black key under both of its names. */
export const TONICS = [
	"C",
	"C#",
	"Db",
	"D",
	"D#",
	"Eb",
	"E",
	"F",
	"F#",
	"Gb",
	"G",
	"G#",
	"Ab",
	"A",
	"A#",
	"Bb",
	"B",
] as const;

const MODE_LABEL: Record<ModeName, string> = {
	ionian: "major",
	dorian: "Dorian",
	phrygian: "Phrygian",
	lydian: "Lydian",
	mixolydian: "Mixolydian",
	aeolian: "minor",
	locrian: "Locrian",
};

/** The other name for modes usually called something else: major is Ionian. */
const MODE_ALT_LABEL: Partial<Record<ModeName, string>> = {
	ionian: "Ionian",
	aeolian: "Aeolian",
};

export function modeLabel(mode: ModeName): string {
	return MODE_LABEL[mode];
}

export function modeAltLabel(mode: ModeName): string | undefined {
	return MODE_ALT_LABEL[mode];
}

/** A tonic and mode, enough to name and look up a key. */
export interface KeyRef {
	tonic: string;
	mode: ModeName;
}

export interface DiatonicChord {
	/** Scale degree, 1–7. */
	degree: number;
	/** Roman numeral cased by quality, relative to major: "i", "♭III", "vi°". */
	numeral: string;
	/** Tonal's chord symbols, e.g. "Dm" and "Dm7". */
	triad: string;
	seventh: string;
	/** Notes of the seventh chord, root first. */
	notes: string[];
}

/** What the fretboard needs to draw a scale. */
export interface ScaleView {
	/** For display: "D Dorian", "A harmonic minor". */
	name: string;
	notes: string[];
	/** Degree labels for the notes: "1", "♭3", "♯7". */
	degrees: string[];
}

export interface ScaleForm extends ScaleView {
	/** Seventh chords on each degree, as tonal names them. */
	chords: string[];
}

export interface KeyInfo extends KeyRef {
	/** For display: "D Dorian", "B♭ major". */
	name: string;
	/** Pitch classes in scale order, spelled for the key: Bb, not A#. */
	notes: string[];
	/** Interval of each note above the tonic: "1P", "3m". */
	intervals: string[];
	/** Degree labels relative to major: "1", "2", "♭3". */
	degrees: string[];
	/** The key signature of the parent major key. */
	signature: KeySignature;
	/** The major key that shares this mode's notes. */
	parent: string;
	chords: DiatonicChord[];
	/** All seven modes of the parent scale: the keys with the same notes. */
	relatives: KeyRef[];
	/** The other six modes on the same tonic. */
	parallels: KeyRef[];
	/** For minor keys only: natural, harmonic and melodic minor. */
	minorForms?: ScaleForm[];
}

export function keyName({ tonic, mode }: KeyRef): string {
	return `${tonic} ${modeLabel(mode)}`;
}

/** keyName with accidental symbols, for display: "B♭ major". */
export function formatKey(ref: KeyRef): string {
	return `${formatNote(ref.tonic)} ${modeLabel(ref.mode)}`;
}

export function sameKey(a: KeyRef, b: KeyRef): boolean {
	return a.tonic === b.tonic && a.mode === b.mode;
}

const ORDINAL = [
	"first",
	"second",
	"third",
	"fourth",
	"fifth",
	"sixth",
	"seventh",
];

/** "second" for Dorian: its position among the modes of the major scale. */
export function modeOrdinal(mode: ModeName): string {
	return ORDINAL[MODES.indexOf(mode)];
}

/** Letters in the order sharps are added to a key signature; flats go the other way. */
const SHARP_ORDER = "FCGDAEB";

export interface KeySignature {
	accidental: "sharp" | "flat" | null;
	/** Altered notes in signature order: F#, C#… or Bb, Eb… */
	notes: string[];
}

/** The key signature of a major key's tonic, as altered notes. */
export function keySignature(major: string): KeySignature {
	const notes = Key.majorKey(major).scale.filter((n) => Note.get(n).alt !== 0);
	if (notes.length === 0) return { accidental: null, notes };
	const accidental = Note.get(notes[0]).alt > 0 ? "sharp" : "flat";
	const order = (n: string) => SHARP_ORDER.indexOf(Note.get(n).letter);
	notes.sort((a, b) =>
		accidental === "sharp" ? order(a) - order(b) : order(b) - order(a),
	);
	return { accidental, notes };
}

/** "no sharps or flats", "1 flat", "3 sharps". */
export function describeSignature({ accidental, notes }: KeySignature): string {
	if (!accidental) return "no sharps or flats";
	return `${notes.length} ${accidental}${notes.length === 1 ? "" : "s"}`;
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];

/** "3m" → "♭3", "4A" → "♯4", "5P" → "5". Relative to the major scale. */
export function degreeLabel(interval: string): string {
	// Tonal's alt already counts from major (majorable) or perfect intervals.
	const { num, alt } = Interval.get(interval);
	return accidentalPrefix(alt) + num;
}

function accidentalPrefix(shift: number): string {
	if (shift === 0) return "";
	const one = shift < 0 ? "♭" : "♯";
	return one.repeat(Math.abs(shift));
}

/** Uppercase for major and augmented triads, lowercase for minor and diminished. */
function numeralFor(degree: string, triad: string): string {
	const { quality } = Chord.get(triad);
	const step = Number(degree.replace(/[♭♯]/g, ""));
	const accidental = degree.replace(/\d/g, "");
	const roman = ROMAN[step - 1];
	switch (quality) {
		case "Minor":
			return accidental + roman.toLowerCase();
		case "Diminished":
			return `${accidental + roman.toLowerCase()}°`;
		case "Augmented":
			return `${accidental + roman}+`;
		case "Major":
			return accidental + roman;
		default:
			throw new Error(`Unknown triad ${triad}`);
	}
}

function modesOn(tonic: string): KeyRef[] {
	return MODES.map((mode) => ({ tonic, mode }));
}

/** The seven modes that share the notes of `major` (a major key's tonic). */
function modesOfMajor(major: string): KeyRef[] {
	return MODES.map((mode) => ({
		tonic: Mode.relativeTonic(mode, "ionian", major),
		mode,
	}));
}

function minorForms(tonic: string): ScaleForm[] {
	const minor = Key.minorKey(tonic);
	const forms = [
		["natural minor", minor.natural],
		["harmonic minor", minor.harmonic],
		["melodic minor", minor.melodic],
	] as const;
	return forms.map(([name, form]) => ({
		name: `${formatNote(tonic)} ${name}`,
		notes: [...form.scale],
		degrees: form.intervals.map(degreeLabel),
		chords: [...form.chords],
	}));
}

/**
 * Everything the explorer shows for a key. Throws for a tonic tonal can't
 * read, so callers should only pass values from TONICS or a KeyRef.
 */
export function getKey(ref: KeyRef): KeyInfo {
	const { tonic, mode } = ref;
	if (!Note.get(tonic).name || Note.get(tonic).oct !== undefined) {
		throw new Error(`Not a pitch class: ${tonic}`);
	}
	const { intervals } = Mode.get(mode);
	const notes = Mode.notes(mode, tonic);
	const degrees = intervals.map(degreeLabel);
	const parent = Mode.relativeTonic("ionian", mode, tonic);
	const triads = Mode.triads(mode, tonic);
	const sevenths = Mode.seventhChords(mode, tonic);

	return {
		tonic,
		mode,
		name: formatKey(ref),
		notes,
		intervals: [...intervals],
		degrees,
		signature: keySignature(parent),
		parent,
		chords: sevenths.map((seventh, i) => ({
			degree: i + 1,
			numeral: numeralFor(degrees[i], triads[i]),
			triad: triads[i],
			seventh,
			notes: Chord.get(seventh).notes,
		})),
		relatives: modesOfMajor(parent),
		parallels: modesOn(tonic).filter((k) => k.mode !== mode),
		minorForms: mode === "aeolian" ? minorForms(tonic) : undefined,
	};
}

/**
 * The key's name for a pitch class, and its degree, or null if the note is
 * outside the key. Lets the fretboard spell notes as the key does.
 */
export function noteInKey(
	key: Pick<ScaleView, "notes" | "degrees">,
	chroma: number,
): { note: string; degree: string } | null {
	const i = key.notes.findIndex((n) => Note.chroma(n) === chroma);
	return i === -1 ? null : { note: key.notes[i], degree: key.degrees[i] };
}
