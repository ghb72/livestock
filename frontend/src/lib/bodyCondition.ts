/**
 * Body condition score (condición corporal) on the 1-9 beef cattle scale:
 * 1 is emaciated, 9 obese. Recorded per animal on each patrol. The labels are
 * the ranch's own wording, not a translation of the NRC descriptors.
 */

export const BCS_MIN = 1;
export const BCS_MAX = 9;
/** Where the picker starts when an animal is first assessed. */
export const BCS_DEFAULT = 5;

export const BCS_SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const BCS_LABELS: Record<number, string> = {
	1: 'Flaquísima',
	2: 'Flaquísima',
	3: 'Flaca',
	4: 'Fuerte',
	5: 'Buena',
	6: 'Gorda',
	7: 'Muy gorda',
	8: 'Obesa',
	9: 'Obesa'
};

export function clampBcs(score: number): number {
	return Math.min(BCS_MAX, Math.max(BCS_MIN, Math.round(score)));
}

export function bcsLabel(score: number | null | undefined): string {
	return score == null ? 'Sin evaluar' : `${score} · ${BCS_LABELS[score] ?? ''}`;
}

// ── Reference drawing ────────────────────────────────────
//
// `static/condicion_corporal_lista.jpg` (1024×198) holds six drawings, BCS 2
// to 7, above their score labels. The picker crops one drawing at a time with
// CSS background positioning, leaving the printed labels (which also carry a
// 1-5 equivalence that would only confuse) out of frame.

export const BCS_SPRITE_URL = '/condicion_corporal_lista.jpg';
export const BCS_SPRITE_WIDTH = 1024;
/**
 * Crop window around one drawing, in source pixels. Drawings span y 24-146 and
 * sit about 4px apart, so a 156px window holds one without its neighbours.
 */
export const BCS_FRAME = { width: 156, height: 128, top: 22 } as const;
/** Horizontal centre of each drawing in the source, BCS 2 → 7. */
const DRAWING_CENTERS = [133.5, 288.5, 445, 602, 761, 928];
const FIRST_DRAWN = 2;
const LAST_DRAWN = 7;

/**
 * Source crop for a score. 1, 8 and 9 have no drawing of their own, so they
 * borrow the nearest one and report `approximate` for the picker to dim.
 */
export function bcsDrawing(score: number): { centerX: number; approximate: boolean } {
	const drawn = Math.min(LAST_DRAWN, Math.max(FIRST_DRAWN, score));
	return {
		centerX: DRAWING_CENTERS[drawn - FIRST_DRAWN],
		approximate: drawn !== score
	};
}

/** Inline style that shows the drawing for `score` in a box `width` px wide. */
export function bcsDrawingStyle(score: number, width: number): string {
	const scale = width / BCS_FRAME.width;
	const { centerX } = bcsDrawing(score);
	const x = -(centerX - BCS_FRAME.width / 2) * scale;
	const y = -BCS_FRAME.top * scale;
	return [
		`width: ${width}px`,
		`height: ${Math.round(BCS_FRAME.height * scale)}px`,
		`background-image: url('${BCS_SPRITE_URL}')`,
		`background-size: ${BCS_SPRITE_WIDTH * scale}px auto`,
		`background-position: ${x}px ${y}px`,
		'background-repeat: no-repeat'
	].join('; ');
}
