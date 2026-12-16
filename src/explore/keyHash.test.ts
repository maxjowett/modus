import { describe, expect, it } from "vitest";
import { fromHash, toHash } from "./keyHash";

describe("toHash", () => {
	it("spells keys as words", () => {
		expect(toHash({ tonic: "D", mode: "dorian" })).toBe("#d-dorian");
		expect(toHash({ tonic: "Bb", mode: "ionian" })).toBe("#b-flat-major");
		expect(toHash({ tonic: "F#", mode: "aeolian" })).toBe("#f-sharp-minor");
		expect(toHash({ tonic: "F##", mode: "locrian" })).toBe(
			"#f-sharp-sharp-locrian",
		);
	});
});

describe("fromHash", () => {
	it("reads what toHash writes", () => {
		for (const ref of [
			{ tonic: "D", mode: "dorian" },
			{ tonic: "Bb", mode: "ionian" },
			{ tonic: "Cb", mode: "lydian" },
			{ tonic: "E#", mode: "locrian" },
		] as const) {
			expect(fromHash(toHash(ref))).toEqual(ref);
		}
	});

	it("accepts mode names for major and minor", () => {
		expect(fromHash("#c-ionian")).toEqual({ tonic: "C", mode: "ionian" });
		expect(fromHash("#A-Aeolian")).toEqual({ tonic: "A", mode: "aeolian" });
	});

	it("rejects anything else", () => {
		for (const hash of [
			"",
			"#",
			"#d",
			"#h-major",
			"#c-blues",
			"#c-sharp-flat-major",
			"#c-sharp-sharp-sharp-major",
			"#c-natural-major",
		]) {
			expect(fromHash(hash)).toBeNull();
		}
	});
});
