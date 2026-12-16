import { describe, expect, it } from "vitest";
import { fretboard, positionsOf } from "./fretboard";

describe("fretboard", () => {
	it("has six strings with open string through the last fret", () => {
		const neck = fretboard(undefined, 12);
		expect(neck).toHaveLength(6);
		expect(neck[0]).toHaveLength(13);
		expect(neck[0][0]).toMatchObject({ midi: 40, chroma: 4 }); // E2
		expect(neck[5][12]).toMatchObject({ midi: 76, chroma: 4 }); // E5
	});

	it("follows a custom tuning", () => {
		const dropD = fretboard(["D2", "A2", "D3", "G3", "B3", "E4"], 5);
		expect(dropD[0][2].chroma).toBe(4);
	});
});

describe("positionsOf", () => {
	it("finds a note on every string within 12 frets", () => {
		const fSharp = positionsOf("F#", undefined, 11);
		expect(fSharp).toHaveLength(6);
		expect(fSharp.map((p) => p.fret)).toEqual([2, 9, 4, 11, 7, 2]);
	});

	it("treats enharmonic spellings alike", () => {
		expect(positionsOf("Gb")).toEqual(positionsOf("F#"));
	});
});
