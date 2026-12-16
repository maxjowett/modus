import { memo, useMemo } from "react";
import { formatNote } from "../music/format";
import {
	DEFAULT_FRETS,
	type FretPosition,
	fretboard,
	STANDARD_TUNING,
	type Tuning,
} from "../music/fretboard";
import { noteInKey, type ScaleView } from "../music/key";
import { Spelled } from "../ui/Spelled";
import { fretWires, INLAY_FRETS, isDoubleInlay, noteCentres } from "./geometry";

export type LabelMode = "note" | "degree";

interface Props {
	scale: ScaleView;
	labels: LabelMode;
	/** Pitch classes (0–11) to bring forward, such as a chord's tones; the rest of the key recedes. */
	emphasis?: ReadonlySet<number>;
	tuning?: Tuning;
	frets?: number;
	/** Makes every position tappable, in the key or not. */
	onTap?: (position: FretPosition) => void;
}

// viewBox units. The neck is drawn high string at the top, as you look down at it.
const NECK_WIDTH = 1000;
const STRING_GAP = 30;
const OPEN_GAP = 48;
const MARGIN = 22;
const NUMBER_GAP = 26;
const DOT_RADIUS = 10.5;

export const Fretboard = memo(function Fretboard({
	scale,
	labels,
	emphasis,
	tuning = STANDARD_TUNING,
	frets = DEFAULT_FRETS,
	onTap,
}: Props) {
	const neck = useMemo(() => fretboard(tuning, frets), [tuning, frets]);
	const wires = useMemo(() => fretWires(frets, NECK_WIDTH), [frets]);
	const centres = useMemo(() => noteCentres(wires, OPEN_GAP), [wires]);

	const strings = tuning.length;
	const neckHeight = (strings - 1) * STRING_GAP;
	const yOf = (string: number) => (strings - 1 - string) * STRING_GAP;
	const midY = neckHeight / 2;

	const left = -OPEN_GAP - MARGIN;
	const top = -MARGIN;
	const width = NECK_WIDTH + OPEN_GAP + MARGIN * 2;
	const height = neckHeight + MARGIN + NUMBER_GAP + 8;

	return (
		<svg
			className="fretboard"
			viewBox={`${left} ${top} ${width} ${height}`}
			role={onTap ? "group" : "img"}
			aria-label={`Fretboard showing ${scale.name}`}
		>
			{/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: nothing in here is focusable; it's drawing only. */}
			<g className="neck" aria-hidden="true">
				<g className="inlays">
					{INLAY_FRETS.filter((f) => f <= frets).map((f) => {
						const x = centres[f];
						return isDoubleInlay(f) ? (
							<g key={f}>
								<circle cx={x} cy={yOf(1) + STRING_GAP / 2} r={3} />
								<circle cx={x} cy={yOf(strings - 2) - STRING_GAP / 2} r={3} />
							</g>
						) : (
							<circle key={f} cx={x} cy={midY} r={3} />
						);
					})}
				</g>

				<g className="frets">
					{wires.map((x, f) => (
						<line
							key={x}
							className={f === 0 ? "nut" : undefined}
							x1={x}
							x2={x}
							y1={0}
							y2={neckHeight}
						/>
					))}
				</g>

				<g className="strings">
					{tuning.map((open, s) => (
						<line
							// biome-ignore lint/suspicious/noArrayIndexKey: a string is its position; tunings can repeat notes.
							key={`${s}-${open}`}
							x1={-OPEN_GAP}
							x2={NECK_WIDTH}
							y1={yOf(s)}
							y2={yOf(s)}
							// Low strings drawn heavier than high ones.
							strokeWidth={1.8 - (s / Math.max(1, strings - 1)) * 1}
						/>
					))}
				</g>

				<g className="fret-numbers">
					{INLAY_FRETS.filter((f) => f <= frets).map((f) => (
						<text key={f} x={centres[f]} y={neckHeight + NUMBER_GAP}>
							{f}
						</text>
					))}
				</g>
			</g>

			<g className="notes">
				{neck.flat().map((p) => {
					const inKey = noteInKey(scale, p.chroma);
					if (!inKey && !onTap) return null;
					const x = centres[p.fret];
					const y = yOf(p.string);
					const label = inKey
						? labels === "note"
							? formatNote(inKey.note)
							: inKey.degree
						: "";
					const className = [
						"note",
						inKey ? "in-key" : "out-of-key",
						inKey?.degree === "1" && "tonic",
						emphasis && (emphasis.has(p.chroma) ? "emphasis" : "recede"),
					]
						.filter(Boolean)
						.join(" ");

					const dot = (
						<>
							<circle cx={x} cy={y} r={DOT_RADIUS} />
							{label && (
								<text x={x} y={y}>
									<Spelled text={label} svg />
								</text>
							)}
						</>
					);

					if (!onTap) {
						return (
							<g key={`${p.string}-${p.fret}`} className={className}>
								{dot}
							</g>
						);
					}

					const name = `String ${strings - p.string}, ${
						p.fret === 0 ? "open" : `fret ${p.fret}`
					}${inKey ? `, ${formatNote(inKey.note)}` : ""}`;
					return (
						// biome-ignore lint/a11y/useSemanticElements: SVG has no <button>; this is its accessible equivalent.
						<g
							key={`${p.string}-${p.fret}`}
							className={`${className} tappable`}
							role="button"
							tabIndex={0}
							aria-label={name}
							onClick={() => onTap(p)}
							onKeyDown={(event) => {
								if (event.key === "Enter" || event.key === " ") {
									event.preventDefault();
									onTap(p);
								}
							}}
						>
							{dot}
						</g>
					);
				})}
			</g>
		</svg>
	);
});
