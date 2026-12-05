import { Chess } from 'chess.js';

export function parse_fen(raw: string): string | null {
	const fen = raw.trim().split(/\s+/).join(' ');
	if (!fen) return null;
	try {
		return new Chess(fen).fen();
	} catch {
		return null;
	}
}
