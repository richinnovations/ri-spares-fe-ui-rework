// Internal parametric gear used by the loader family — not exported from the barrel.
// Draws teeth + ring around (cx, cy) in currentColor so callers control colour via CSS.

import classes from './Loader.module.scss';

export interface GearGlyphProps {
  cx: number;
  cy: number;
  /** Pitch radius; the tooth tips reach ~1.14r. */
  r: number;
  teeth?: number;
  className?: string;
}

export function GearGlyph({ cx, cy, r, teeth = 8, className }: GearGlyphProps) {
  const toothW = r * 0.36;
  const toothH = r * 0.46;
  const angles = Array.from({ length: teeth }, (_, i) => (360 / teeth) * i);

  return (
    <g className={className}>
      {angles.map((angle) => (
        <rect
          key={angle}
          x={cx - toothW / 2}
          y={cy - (r + toothH * 0.3)}
          width={toothW}
          height={toothH}
          rx={toothW * 0.3}
          transform={`rotate(${angle} ${cx} ${cy})`}
          fill="currentColor"
        />
      ))}
      <circle
        cx={cx}
        cy={cy}
        r={r * 0.78}
        fill="none"
        stroke="currentColor"
        strokeWidth={r * 0.5}
      />
    </g>
  );
}

/**
 * The meshing-gears artwork (viewBox 0 0 48 44) shared by GearLoader and the
 * Mantine Loader adapter, so both spin the exact same mechanism.
 */
export function GearMesh() {
  return (
    <>
      <GearGlyph cx={19} cy={25} r={12} teeth={10} className={classes.gearDrive} />
      <GearGlyph cx={35.5} cy={13.5} r={8} teeth={8} className={classes.gearIdler} />
    </>
  );
}
