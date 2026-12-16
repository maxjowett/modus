import { formatNote } from "../music/format";
import { type KeyRef, MODES, modeLabel, TONICS } from "../music/key";

interface Props {
	value: KeyRef;
	onChange: (key: KeyRef) => void;
}

export function KeyPicker({ value, onChange }: Props) {
	return (
		<div className="key-picker">
			<fieldset>
				<legend>Tonic</legend>
				{TONICS.map((tonic) => (
					<button
						key={tonic}
						type="button"
						aria-pressed={tonic === value.tonic}
						onClick={() => onChange({ ...value, tonic })}
					>
						{formatNote(tonic)}
					</button>
				))}
			</fieldset>
			<fieldset>
				<legend>Mode</legend>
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
			</fieldset>
		</div>
	);
}
