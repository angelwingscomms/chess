import { describe, expect, it } from 'vitest';
import { parse_fen } from './fen';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('parse_fen', () => {
	it('keeps a valid position', () => {
		expect(parse_fen(START)).toBe(START);
	});

	it('tidies extra whitespace', () => {
		expect(parse_fen(`  ${START.replaceAll(' ', '   ')}  `)).toBe(START);
	});

	it('fills in what a short fen leaves out', () => {
		expect(parse_fen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w')).toBe('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1');
	});

	it('rejects a position that cannot be', () => {
		expect(parse_fen('not a chess position')).toBeNull();
	});

	it('rejects an empty string', () => {
		expect(parse_fen('')).toBeNull();
		expect(parse_fen('   ')).toBeNull();
	});
});
