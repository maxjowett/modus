import { describe, expect, it } from "vitest";
import { fretWires, isDoubleInlay, noteCentres } from "./geometry";

describe("fretWires", () => {
	it("runs from the nut to the full width", () => {
		const wires = fretWires(12, 1000);
		expect(wires).toHaveLength(13);
		expect(wires[0]).toBe(0);
		expect(wires[12]).toBeCloseTo(1000);
	});

	it("narrows each fret by a semitone ratio", () => {
		const wires = fretWires(15, 1000);
		const first = wires[1] - wires[0];
		const second = wires[2] - wires[1];
		expect(second / first).toBeCloseTo(2 ** (-1 / 12));
	});
});

describe("noteCentres", () => {
	it("puts open notes left of the nut and others mid-fret", () => {
		const centres = noteCentres([0, 100, 190], 40);
		expect(centres).toEqual([-20, 50, 145]);
	});
});

describe("isDoubleInlay", () => {
	it("doubles the octave frets", () => {
		expect(isDoubleInlay(12)).toBe(true);
		expect(isDoubleInlay(7)).toBe(false);
	});
});
