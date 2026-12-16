import { describe, expect, it } from "vitest";
import { formatChord, formatNote } from "./format";

describe("formatNote", () => {
	it("uses accidental symbols", () => {
		expect(formatNote("Bb")).toBe("B♭");
		expect(formatNote("F#")).toBe("F♯");
		expect(formatNote("F##")).toBe("F𝄪");
		expect(formatNote("Gbb")).toBe("G𝄫");
		expect(formatNote("C")).toBe("C");
	});

	it("keeps the octave", () => {
		expect(formatNote("Eb4")).toBe("E♭4");
	});
});

describe("formatChord", () => {
	it("formats the root and altered extensions", () => {
		expect(formatChord("Bbmaj7")).toBe("B♭maj7");
		expect(formatChord("F#m7b5")).toBe("F♯m7♭5");
		expect(formatChord("Bbdim")).toBe("B♭dim");
	});

	it("evens out tonal's two spellings of maj7", () => {
		expect(formatChord("FMaj7")).toBe("Fmaj7");
	});
});
