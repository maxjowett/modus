/** Frets that carry an inlay dot; 12 and 24 get two. */
export const INLAY_FRETS = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];

export function isDoubleInlay(fret: number): boolean {
	return fret % 12 === 0;
}

/**
 * x of each fret wire, from the nut (index 0, x = 0) to the last fret
 * (x = width), spaced as on a real neck: each fret is 2^(-1/12) the width
 * of the one before.
 */
export function fretWires(frets: number, width: number): number[] {
	const end = 1 - 2 ** (-frets / 12);
	return Array.from(
		{ length: frets + 1 },
		(_, f) => ((1 - 2 ** (-f / 12)) / end) * width,
	);
}

/** Centre of each fret space, where a note is drawn. Fret 0 sits left of the nut. */
export function noteCentres(
	wires: readonly number[],
	openGap: number,
): number[] {
	return wires.map((x, f) => (f === 0 ? -openGap / 2 : (wires[f - 1] + x) / 2));
}
