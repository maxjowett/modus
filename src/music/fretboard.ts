import { Note } from "tonal";

/** Open strings from low to high. */
export type Tuning = readonly string[];

export const STANDARD_TUNING: Tuning = ["E2", "A2", "D3", "G3", "B3", "E4"];

export const DEFAULT_FRETS = 15;

export interface FretPosition {
	/** 0 is the lowest string. */
	string: number;
	/** 0 is the open string. */
	fret: number;
	midi: number;
	/** 0–11, C = 0. */
	chroma: number;
}

/** Every position on the neck, string by string, open string first. */
export function fretboard(
	tuning: Tuning = STANDARD_TUNING,
	frets: number = DEFAULT_FRETS,
): FretPosition[][] {
	return tuning.map((open, string) => {
		const base = Note.midi(open);
		if (base === null) throw new Error(`Not a note with an octave: ${open}`);
		return Array.from({ length: frets + 1 }, (_, fret) => ({
			string,
			fret,
			midi: base + fret,
			chroma: (base + fret) % 12,
		}));
	});
}

/** Positions of one pitch class (any spelling: "F#" or "Gb") on the neck. */
export function positionsOf(
	pitchClass: string,
	tuning: Tuning = STANDARD_TUNING,
	frets: number = DEFAULT_FRETS,
): FretPosition[] {
	const chroma = Note.chroma(pitchClass);
	if (chroma === undefined) throw new Error(`Not a note: ${pitchClass}`);
	return fretboard(tuning, frets)
		.flat()
		.filter((p) => p.chroma === chroma);
}
