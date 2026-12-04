import { describe, expect, it } from 'vitest';
import { COACH_TOOLS, phonic_config, phonic_tools } from './phonic_config';

describe('phonic config', () => {
	it('declares websocket tools the browser runs itself', () => {
		const tools = phonic_tools(COACH_TOOLS);
		expect(tools.map((t) => t.tool_schema.function.name)).toEqual(['find_puzzles', 'set_state', 'undo_move']);
		for (const t of tools) {
			expect(t.type).toBe('custom_websocket');
			expect(t.execution_mode).toBe('sync');
			expect(t.tool_schema.function.parameters.additionalProperties).toBe(false);
		}
	});

	it('builds the sts config phonic expects', () => {
		const c = phonic_config({ system_prompt: 'coach' });
		expect(c).toMatchObject({ type: 'config', model: 'phonic-1', system_prompt: 'coach', input_format: 'pcm_16000', output_format: 'pcm_24000' });
		expect(c.tools).toHaveLength(3);
	});

	it('only sends a welcome message when there is one', () => {
		expect(phonic_config({ system_prompt: 'x' })).not.toHaveProperty('welcome_message');
		expect(phonic_config({ system_prompt: 'x', welcome_message: 'hi' }).welcome_message).toBe('hi');
	});
});
