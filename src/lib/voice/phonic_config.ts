import { PUZZLE_TOOL_DESCRIPTION } from '$lib/types/puzzle';

export type CoachTool = { name: string; description: string; parameters: Record<string, unknown> };

// the coach's hands on the board, run in the browser over the websocket
export const COACH_TOOLS: CoachTool[] = [
	{
		name: 'find_puzzles',
		description: PUZZLE_TOOL_DESCRIPTION,
		parameters: {
			type: 'object',
			properties: {
				t: { type: 'array', items: { type: 'string' }, description: 'Tags that must all be present, e.g. ["fork", "endgame"]' },
				any: { type: 'array', items: { type: 'string' }, description: 'Tags where at least one must be present, e.g. ["pin", "skewer"]' },
				r_min: { type: 'number', description: 'Minimum puzzle rating' },
				r_max: { type: 'number', description: 'Maximum puzzle rating' },
				n: { type: 'integer', description: 'How many puzzles to return, 1-30. Default 5.' }
			},
			required: []
		}
	},
	{
		name: 'set_state',
		description: 'Set the board to any position using a FEN string. Use this when the user asks you to set up a specific position, puzzle, or famous game position. Only use this tool when the user explicitly asks you to, or when you suggest showing a position and they agree.',
		parameters: {
			type: 'object',
			properties: { fen: { type: 'string', description: 'The FEN string of the position to load.' } },
			required: ['fen']
		}
	},
	{
		name: 'undo_move',
		description: 'Take back the last move the player made, plus the computer reply to it if it has played. Use this for any request to undo or take back a move, instead of set_state.',
		parameters: { type: 'object', properties: {}, required: [] }
	}
];

export function phonic_tools(tools: readonly CoachTool[]) {
	return tools.map((t) => ({
		type: 'custom_websocket' as const,
		tool_schema: {
			type: 'function' as const,
			function: { name: t.name, description: t.description, parameters: { ...t.parameters, additionalProperties: false }, strict: true }
		},
		execution_mode: 'sync' as const,
		tool_call_output_timeout_ms: 60000
	}));
}

export type PhonicConfig = {
	system_prompt: string;
	voice_id?: string;
	welcome_message?: string;
	tools?: readonly CoachTool[];
};

export function phonic_config(o: PhonicConfig) {
	return {
		type: 'config',
		model: 'phonic-1',
		voice_id: o.voice_id ?? 'sabrina',
		system_prompt: o.system_prompt,
		...(o.welcome_message ? { welcome_message: o.welcome_message } : {}),
		input_format: 'pcm_16000',
		output_format: 'pcm_24000',
		// the default 60 s idle close lands mid-answer too often; the socket is reconnected on demand anyway
		websocket_timeout_sec: 300,
		tools: phonic_tools(o.tools ?? COACH_TOOLS)
	};
}
