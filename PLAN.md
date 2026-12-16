# modus v2: plan

**What it is:** pick a key and explore it on the fretboard.

## Stack

- React + TypeScript + Vite + Biome + Vitest, as before.
- **`tonal`** for all the music logic. It replaces the old `notes.ts`, `scales.ts` and `spelling.ts`.
- **`pitchy`** for microphone pitch detection. The old `usePitchDetector` comes across, naming notes with `Note.fromFreq`.
- Input is the microphone plus tapping the fretboard.

## 1. Key explorer

- **Key picker:** a tonic (C to B, each black key offered as both its sharp and its flat name) and a mode. Tonal handles the spelling (B♭, not A♯, in F major).
- **What a key shows:**
  - its notes and key signature (`Key.majorKey` or `Key.minorKey`)
  - its diatonic chords with Roman numerals and chord scales (`chords`, `grades`, `chordScales`)
  - the relative and parallel keys, each a link to that key
  - the seven modes of the parent scale (`Mode.names`, `Mode.notes`)
  - for minor keys, the natural, harmonic and melodic forms side by side
- **Fretboard:** highlights the key's notes, labelled by note name or by degree (1, ♭3, 5…). Selecting a chord highlights its tones. Optional positions narrow it to a 4–5 fret window.

## 2. Training (paused)

Paused to focus on the explorer. The tap drills (find the note, name the degree, play the scale, intervals) and their engine are kept in `git stash` as "Training drills (step 5, paused)"; `git stash pop` brings them back.

## 3. Look: Swiss grid

A deliberate break from v1's warm paper, serif and rust.

- Cool white and near-black, with one cobalt accent for the tonic and anything altered. Dark mode uses the same variables.
- One family, Bricolage Grotesque: a heavy, condensed key name at poster size, down to small uppercase labels.
- Structure from rules and numbers: numbered sections under heavy rules, hairline grids, and controls as cells where the chosen one is solid ink.
- The fretboard is hairlines with solid ink notes; the tonic is cobalt.
- Accidentals come from Noto Music, each wrapped so it can be sized, raised and thickened to match the text around it (`src/ui/Spelled.tsx`).

## 4. Structure

```
src/
  music/      thin wrappers over tonal (key.ts, fretboard.ts) + tests
  audio/      usePitchDetector.ts (brought across)
  explore/    KeyPicker, KeySummary, ChordRow, ModeList
  train/      (paused; see section 2)
  fretboard/  Fretboard.tsx (SVG), positions
  App.tsx, styles.css
```

## 5. Order of work

1. Set up the project and add `tonal`, then the tonal wrappers with tests.
2. Build the fretboard component (SVG, standard tuning, note or degree labels).
3. Build the key explorer, end to end.
4. Pin down the typography and theme once real content is on screen.
5. ~~Training drills~~ (paused, see section 2).
6. Polish the explorer.

## Open questions

- **Tunings:** standard only, or drop-D, DADGAD and so on?
- **Sound:** should the app play notes back (Web Audio or Tone.js), for example to hear a chord or to train intervals by ear?
- **MIDI:** leave it out for now?
