import { describe, expect, it } from 'vitest';
import { from_b64, mic_b64, pcm16, play_f32, to_b64 } from './pcm';

describe('pcm', () => {
	it('keeps the rate when it already matches', () => {
		expect(Array.from(pcm16(new Float32Array([0, 0.5, -0.5, 1]), 16000))).toEqual([0, 16384, -16384, 32767]);
	});

	it('resamples 48 kHz to 16 kHz', () => {
		const out = pcm16(new Float32Array(480), 48000);
		expect(out.length).toBe(160);
	});

	it('clips loud samples instead of wrapping', () => {
		expect(Array.from(pcm16(new Float32Array([2, -2]), 16000))).toEqual([32767, -32768]);
	});

	it('round-trips base64 bytes', () => {
		const bytes = new Uint8Array([0, 1, 127, 128, 255]);
		expect(Array.from(from_b64(to_b64(bytes)))).toEqual(Array.from(bytes));
	});

	it('round-trips mic audio through base64', () => {
		const frames = new Float32Array([0, 0.25, -0.25]);
		const back = play_f32(mic_b64(frames, 16000));
		expect(back.length).toBe(3);
		expect(back[1]).toBeCloseTo(0.25, 3);
		expect(back[2]).toBeCloseTo(-0.25, 3);
	});
});
