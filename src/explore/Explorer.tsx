import { type ReactNode, useMemo, useState } from "react";
import { Note } from "tonal";
import { Fretboard, type LabelMode } from "../fretboard/Fretboard";
import { formatChord, formatNote } from "../music/format";
import {
	type DiatonicChord,
	describeSignature,
	formatKey,
	type KeyInfo,
	type KeyRef,
	MODES,
	modeAltLabel,
	modeLabel,
	type ScaleForm,
	type ScaleView,
	sameKey,
} from "../music/key";
import { Spelled } from "../ui/Spelled";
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

	// Sections are numbered in order; the minor forms only appear for minor keys.
	let n = 0;
	const next = () => String(++n).padStart(2, "0");

	return (
		<article className="explorer">
			<KeyHeading keyInfo={keyInfo} />

			<Section number={next()} title="Scale">
				<ScaleNotes scale={scale} />
			</Section>

			<Section
				number={next()}
				title="Neck"
				aside={
					<div className="neck-tools">
						<p className="neck-caption">
							<Spelled
								text={
									chord
										? `${formatChord(chord.seventh)} in ${keyInfo.name}`
										: scale.name
								}
							/>
						</p>
						<LabelToggle value={labels} onChange={onLabelsChange} />
					</div>
				}
			>
				<div className="neck-scroll">
					<Fretboard
						scale={scale}
						labels={labels}
						emphasis={emphasis ?? undefined}
					/>
				</div>
			</Section>

			<Section number={next()} title="Chords">
				<ChordStrip
					chords={keyInfo.chords}
					selected={chord}
					onSelect={(i) => toggle({ chord: i })}
				/>
			</Section>

			{keyInfo.minorForms && (
				<Section number={next()} title="Three minors">
					<MinorForms
						forms={keyInfo.minorForms}
						selected={form}
						onSelect={(i) => toggle({ form: i })}
					/>
				</Section>
			)}

			<Section number={next()} title="Relations">
				<div className="relations">
					<div>
						<h3>Same notes</h3>
						<KeyLinks keys={keyInfo.relatives} current={keyInfo} />
					</div>
					<div>
						<h3>Same tonic</h3>
						<KeyLinks keys={keyInfo.parallels} current={keyInfo} />
					</div>
				</div>
			</Section>
		</article>
	);
}

function Section({
	number,
	title,
	aside,
	children,
}: {
	number: string;
	title: string;
	aside?: ReactNode;
	children: ReactNode;
}) {
	return (
		<section className="section">
			<header className="section-head">
				<h2>
					<span className="section-number">{number}</span>
					{title}
				</h2>
				{aside}
			</header>
			{children}
		</section>
	);
}

function KeyHeading({ keyInfo }: { keyInfo: KeyInfo }) {
	const { tonic, mode, parent, signature } = keyInfo;
	const alt = modeAltLabel(mode);
	const sigNotes = signature.notes.map(formatNote).join(" ");
	const facts: [string, string][] = [
		["Mode", `${MODES.indexOf(mode) + 1} of 7${alt ? ` · ${alt}` : ""}`],
		["Parent", `${formatNote(parent)} major`],
		[
			"Signature",
			sigNotes
				? `${describeSignature(signature)}: ${sigNotes}`
				: describeSignature(signature),
		],
	];

	return (
		<header className="key-heading">
			<h1>
				<span className="key-tonic">
					<Spelled text={formatNote(tonic)} />
				</span>{" "}
				{modeLabel(mode)}
			</h1>
			<dl className="key-facts">
				{facts.map(([label, value]) => (
					<div key={label}>
						<dt>{label}</dt>
						<dd>
							<Spelled text={value} />
						</dd>
					</div>
				))}
			</dl>
		</header>
	);
}

function ScaleNotes({ scale }: { scale: ScaleView }) {
	return (
		<ol className="scale-notes" aria-label={`Notes of ${scale.name}`}>
			{scale.notes.map((note, i) => (
				<li key={note} className={i === 0 ? "tonic" : undefined}>
					<span className="note-degree">
						<Spelled text={scale.degrees[i]} />
					</span>
					<span className="note-name">
						<Spelled text={formatNote(note)} />
					</span>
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
		// biome-ignore lint/a11y/useSemanticElements: fieldsets lay out unreliably in Safari; role="group" is equivalent.
		<div className="segmented" role="group" aria-label="Fretboard labels">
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
		</div>
	);
}

function ChordStrip({
	chords,
	selected,
	onSelect,
}: {
	chords: DiatonicChord[];
	selected: DiatonicChord | null;
	onSelect: (index: number) => void;
}) {
	return (
		<ol className="chord-strip">
			{chords.map((chord, i) => (
				<li key={chord.seventh}>
					<button
						type="button"
						aria-pressed={chord === selected}
						onClick={() => onSelect(i)}
					>
						<span className="numeral">
							<Spelled text={chord.numeral} />
						</span>
						<span className="chord-name">
							<Spelled text={formatChord(chord.seventh)} />
						</span>
						<span className="chord-notes">
							<Spelled text={chord.notes.map(formatNote).join(" ")} />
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
						<span className="form-name">
							<Spelled text={form.name} />
						</span>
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
									<Spelled text={formatNote(note)} />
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
						<Spelled text={formatKey(ref)} />
					</a>
				</li>
			))}
		</ul>
	);
}
