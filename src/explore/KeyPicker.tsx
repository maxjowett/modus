import { type ReactNode, useId } from "react";
import { formatNote } from "../music/format";
import { type KeyRef, MODES, modeLabel, TONICS } from "../music/key";
import { Spelled } from "../ui/Spelled";

interface Props {
	value: KeyRef;
	onChange: (key: KeyRef) => void;
}

export function KeyPicker({ value, onChange }: Props) {
	return (
		<div className="key-picker">
			<PickerRow label="Tonic" variant="tonics">
				{TONICS.map((tonic) => (
					<button
						key={tonic}
						type="button"
						aria-pressed={tonic === value.tonic}
						onClick={() => onChange({ ...value, tonic })}
					>
						<Spelled text={formatNote(tonic)} />
					</button>
				))}
			</PickerRow>
			<PickerRow label="Mode" variant="modes">
				{MODES.map((mode) => (
					<button
						key={mode}
						type="button"
						aria-pressed={mode === value.mode}
						onClick={() => onChange({ ...value, mode })}
					>
						{modeLabel(mode)}
					</button>
				))}
			</PickerRow>
		</div>
	);
}

/**
 * A labelled group of cells. A div with role="group" rather than a fieldset:
 * Safari won't lay out a fieldset's legend as a grid item, which squeezed
 * the cells into the label's column.
 */
function PickerRow({
	label,
	variant,
	children,
}: {
	label: string;
	variant: "tonics" | "modes";
	children: ReactNode;
}) {
	const id = useId();
	return (
		// biome-ignore lint/a11y/useSemanticElements: a fieldset's legend breaks this grid in Safari; role="group" is equivalent.
		<div className="picker-row" role="group" aria-labelledby={id}>
			<span id={id} className="picker-label">
				{label}
			</span>
			<div className={`picker-cells ${variant}`}>{children}</div>
		</div>
	);
}
