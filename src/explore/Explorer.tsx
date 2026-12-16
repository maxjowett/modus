import { useMemo, useState } from "react";
import { Note } from "tonal";
import { Fretboard, type LabelMode } from "../fretboard/Fretboard";
import { formatChord, formatNote } from "../music/format";
import {
	type DiatonicChord,
	describeSignature,
	formatKey,
	type KeyInfo,
	type KeyRef,
	modeAltLabel,
	modeOrdinal,
	type ScaleForm,
	type ScaleView,
	sameKey,
} from "../music/key";
import { toHash } from "./keyHash";

/** What's drawn over the key on the fretboard, if anything. */
type Selection = { chord: number } | { form: number } | null;

interface Props {
	keyInfo: KeyInfo;
	labels: LabelMode;
	onLabelsChange: (labels: LabelMode) => void;
}

/** Everything about one key. Remount it (key={…}) to clear the selection when the key changes. */
export function Explorer({ keyInfo, labels, onLabelsChange }: Props) {
	const [selection, setSelection] = useState<Selection>(null);
	const chord =
		selection && "chord" in selection ? keyInfo.chords[selection.chord] : null;
	const form =
		selection && "form" in selection
			? keyInfo.minorForms?.[selection.form]
			: undefined;

	const scale: ScaleView = form ?? keyInfo;
	const emphasis = useMemo(
		() => chord && new Set(chord.notes.map((n) => Note.chroma(n))),
		[chord],
	);

	const toggle = (next: NonNullable<Selection>) =>
		setSelection((prev) =>
			JSON.stringify(prev) === JSON.stringify(next) ? null : next,
		);

	return (
		<article className="explorer">
			<KeyHeading keyInfo={keyInfo} />
			<ScaleNotes scale={scale} />

			<section className="neck-section" aria-label="Fretboard">
				<div className="neck-caption">
					<p>
						{chord
							? `${formatChord(chord.seventh)} in ${keyInfo.name}`
							: scale.name}
					</p>
					<LabelToggle value={labels} onChange={onLabelsChange} />
				</div>
				<div className="neck-scroll">
					<Fretboard
						scale={scale}
						labels={labels}
						emphasis={emphasis ?? undefined}
					/>
				</div>
			</section>

			<section>
				<h2>Chords</h2>
				<ChordList
					chords={keyInfo.chords}
					selected={chord}
					onSelect={(i) => toggle({ chord: i })}
				/>
			</section>

			{keyInfo.minorForms && (
				<section>
					<h2>Three minors</h2>
					<MinorForms
						forms={keyInfo.minorForms}
						selected={form}
						onSelect={(i) => toggle({ form: i })}
					/>
				</section>
			)}

			<div className="related">
				<section>
					<h2>Same notes</h2>
					<KeyLinks keys={keyInfo.relatives} current={keyInfo} />
				</section>
				<section>
					<h2>Same tonic</h2>
					<KeyLinks keys={keyInfo.parallels} current={keyInfo} />
				</section>
			</div>
		</article>
	);
}

function KeyHeading({ keyInfo }: { keyInfo: KeyInfo }) {
	const { mode, parent, signature } = keyInfo;
	const alt = modeAltLabel(mode);
	const origin =
		mode === "ionian"
			? null
			: `${capitalise(modeOrdinal(mode))} mode of ${formatNote(parent)} major`;
	const sig = describeSignature(signature);
	const sigNotes = signature.notes.map(formatNote).join(" ");

	return (
		<header className="key-heading">
			<h1>{keyInfo.name}</h1>
			<p>
				{[alt, origin].filter(Boolean).join(" · ")}
				{(alt || origin) && <br />}
				{sig}
				{sigNotes && `: ${sigNotes}`}
			</p>
		</header>
	);
}

function ScaleNotes({ scale }: { scale: ScaleView }) {
	return (
		<ol className="scale-notes" aria-label={`Notes of ${scale.name}`}>
			{scale.notes.map((note, i) => (
				<li key={note}>
					<span className="note-name">{formatNote(note)}</span>
					<span className="note-degree">{scale.degrees[i]}</span>
				</li>
			))}
		</ol>
	);
}

function LabelToggle({
	value,
	onChange,
}: {
	value: LabelMode;
	onChange: (labels: LabelMode) => void;
}) {
	const options: [LabelMode, string][] = [
		["note", "Notes"],
		["degree", "Degrees"],
	];
	return (
		<fieldset className="label-toggle">
			<legend className="visually-hidden">Fretboard labels</legend>
			{options.map(([mode, label]) => (
				<button
					key={mode}
					type="button"
					aria-pressed={value === mode}
					onClick={() => onChange(mode)}
				>
					{label}
				</button>
			))}
		</fieldset>
	);
}

function ChordList({
	chords,
	selected,
	onSelect,
}: {
	chords: DiatonicChord[];
	selected: DiatonicChord | null;
	onSelect: (index: number) => void;
}) {
	return (
		<ol className="chord-list">
			{chords.map((chord, i) => (
				<li key={chord.seventh}>
					<button
						type="button"
						aria-pressed={chord === selected}
						onClick={() => onSelect(i)}
					>
						<span className="numeral">{chord.numeral}</span>
						<span className="chord-name">{formatChord(chord.seventh)}</span>
						<span className="chord-notes">
							{chord.notes.map(formatNote).join(" ")}
						</span>
					</button>
				</li>
			))}
		</ol>
	);
}

function MinorForms({
	forms,
	selected,
	onSelect,
}: {
	forms: ScaleForm[];
	selected: ScaleForm | undefined;
	onSelect: (index: number) => void;
}) {
	return (
		<ol className="minor-forms">
			{forms.map((form, i) => (
				<li key={form.name}>
					<button
						type="button"
						aria-pressed={form === selected}
						onClick={() => onSelect(i)}
					>
						<span className="form-name">{form.name}</span>
						<span className="form-notes">
							{form.notes.map((note, j) => (
								<span
									key={note}
									// Mark the notes that differ from natural minor.
									className={
										form.degrees[j] !== forms[0].degrees[j]
											? "altered"
											: undefined
									}
								>
									{formatNote(note)}
								</span>
							))}
						</span>
					</button>
				</li>
			))}
		</ol>
	);
}

function KeyLinks({ keys, current }: { keys: KeyRef[]; current: KeyRef }) {
	return (
		<ul className="key-links">
			{keys.map((ref) => (
				<li key={toHash(ref)}>
					<a
						href={toHash(ref)}
						aria-current={sameKey(ref, current) ? "page" : undefined}
					>
						{formatKey(ref)}
					</a>
				</li>
			))}
		</ul>
	);
}

function capitalise(text: string): string {
	return text.charAt(0).toUpperCase() + text.slice(1);
}
