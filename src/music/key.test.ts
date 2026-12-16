import { describe, expect, it } from "vitest";
import {
	degreeLabel,
	describeSignature,
	formatKey,
	getKey,
	keyName,
	keySignature,
	MODES,
	modeOrdinal,
	noteInKey,
	TONICS,
} from "./key";

describe("degreeLabel", () => {
	it("labels intervals against the major scale", () => {
		expect(degreeLabel("1P")).toBe("1");
		expect(degreeLabel("3m")).toBe("♭3");
		expect(degreeLabel("3M")).toBe("3");
		expect(degreeLabel("4A")).toBe("♯4");
		expect(degreeLabel("5d")).toBe("♭5");
		expect(degreeLabel("7d")).toBe("♭♭7");
	});
});

describe("getKey", () => {
	it("spells a major key with its own letters", () => {
		const f = getKey({ tonic: "F", mode: "ionian" });
		expect(f.name).toBe("F major");
		expect(f.notes).toEqual(["F", "G", "A", "Bb", "C", "D", "E"]);
		expect(f.signature).toEqual({ accidental: "flat", notes: ["Bb"] });
		expect(f.parent).toBe("F");
	});

	it("uses theoretical spellings where the key needs them", () => {
		expect(getKey({ tonic: "F#", mode: "ionian" }).notes).toContain("E#");
	});

	it("labels a mode's degrees and finds its parent", () => {
		const d = getKey({ tonic: "D", mode: "dorian" });
		expect(d.name).toBe("D Dorian");
		expect(d.notes).toEqual(["D", "E", "F", "G", "A", "B", "C"]);
		expect(d.degrees).toEqual(["1", "2", "♭3", "4", "5", "6", "♭7"]);
		expect(d.parent).toBe("C");
		expect(d.signature).toEqual({ accidental: null, notes: [] });
	});

	it("gives diatonic chords with quality-cased numerals", () => {
		const c = getKey({ tonic: "C", mode: "ionian" });
		expect(c.chords.map((ch) => ch.numeral)).toEqual([
			"I",
			"ii",
			"iii",
			"IV",
			"V",
			"vi",
			"vii°",
		]);
		expect(c.chords[4]).toMatchObject({
			triad: "G",
			seventh: "G7",
			notes: ["G", "B", "D", "F"],
		});

		const a = getKey({ tonic: "A", mode: "aeolian" });
		expect(a.chords.map((ch) => ch.numeral)).toEqual([
			"i",
			"ii°",
			"♭III",
			"iv",
			"v",
			"♭VI",
			"♭VII",
		]);
	});

	it("lists the modes that share the key's notes", () => {
		const g = getKey({ tonic: "G", mode: "mixolydian" });
		expect(g.relatives.map(keyName)).toEqual([
			"C major",
			"D Dorian",
			"E Phrygian",
			"F Lydian",
			"G Mixolydian",
			"A minor",
			"B Locrian",
		]);
	});

	it("lists the other modes on the same tonic", () => {
		const e = getKey({ tonic: "E", mode: "phrygian" });
		expect(e.parallels).toHaveLength(6);
		expect(e.parallels.every((k) => k.tonic === "E")).toBe(true);
		expect(e.parallels.some((k) => k.mode === "phrygian")).toBe(false);
	});

	it("shows the three minor forms for minor keys only", () => {
		const a = getKey({ tonic: "A", mode: "aeolian" });
		expect(a.minorForms?.map((f) => f.name)).toEqual([
			"A natural minor",
			"A harmonic minor",
			"A melodic minor",
		]);
		expect(a.minorForms?.[1].notes).toContain("G#");
		expect(a.minorForms?.[1].degrees.at(-1)).toBe("7");
		expect(getKey({ tonic: "C", mode: "ionian" }).minorForms).toBeUndefined();
	});

	it("rejects anything that isn't a pitch class", () => {
		expect(() => getKey({ tonic: "H", mode: "ionian" })).toThrow();
		expect(() => getKey({ tonic: "C4", mode: "ionian" })).toThrow();
	});

	it("builds every key a related-key link can lead to", () => {
		for (const tonic of TONICS) {
			for (const mode of MODES) {
				const key = getKey({ tonic, mode });
				for (const ref of [...key.relatives, ...key.parallels]) {
					expect(getKey(ref).notes).toHaveLength(7);
				}
			}
		}
	});

	it("builds every tonic and mode in the picker", () => {
		for (const tonic of TONICS) {
			for (const mode of MODES) {
				const key = getKey({ tonic, mode });
				expect(key.notes).toHaveLength(7);
				expect(key.chords).toHaveLength(7);
			}
		}
	});
});

describe("noteInKey", () => {
	const bb = getKey({ tonic: "Bb", mode: "ionian" });

	it("spells a pitch class as the key does", () => {
		expect(noteInKey(bb, 3)).toEqual({ note: "Eb", degree: "4" });
	});

	it("returns null outside the key", () => {
		expect(noteInKey(bb, 4)).toBeNull();
	});
});

describe("keySignature", () => {
	it("orders sharps and flats as a signature does", () => {
		expect(keySignature("E").notes).toEqual(["F#", "C#", "G#", "D#"]);
		expect(keySignature("Ab").notes).toEqual(["Bb", "Eb", "Ab", "Db"]);
	});

	it("describes the count", () => {
		expect(describeSignature(keySignature("C"))).toBe("no sharps or flats");
		expect(describeSignature(keySignature("F"))).toBe("1 flat");
		expect(describeSignature(keySignature("D"))).toBe("2 sharps");
	});
});

describe("display helpers", () => {
	it("formats a key with symbols", () => {
		expect(formatKey({ tonic: "Bb", mode: "ionian" })).toBe("B♭ major");
	});

	it("names a mode's position", () => {
		expect(modeOrdinal("dorian")).toBe("second");
		expect(modeOrdinal("locrian")).toBe("seventh");
	});
});
