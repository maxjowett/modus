const ACCIDENTAL = /([♭♮♯𝄪𝄫])/u;

interface Props {
	/** Display text with accidental symbols, as format.ts produces it. */
	text: string;
	/** Inside an SVG <text>: wraps accidentals in <tspan> rather than <span>. */
	svg?: boolean;
}

/**
 * Text with each accidental wrapped (class "acc") so it can be sized and
 * raised to sit with the letters around it. No text face has these
 * symbols, and the music font draws them for a staff, sitting low.
 */
export function Spelled({ text, svg = false }: Props) {
	const parts = text.split(ACCIDENTAL);
	if (parts.length === 1) return text;
	return parts.map((part, i) => {
		if (!ACCIDENTAL.test(part)) return part;
		const key = `${i}-${part}`;
		return svg ? (
			<tspan key={key} className="acc" baselineShift="22%">
				{part}
			</tspan>
		) : (
			<span key={key} className="acc">
				{part}
			</span>
		);
	});
}
