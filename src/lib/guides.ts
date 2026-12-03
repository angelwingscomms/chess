// long-form pages that answer the questions people ask before they ever play.
// they are plain data so the index, the article route, the sitemap and the feed
// all read the same words. keep the copy lowercase and free of jargon.

export type guide = {
	slug: string;
	t: string;
	d: string;
	date: string;
	updated: string;
	lede: string;
	// [heading, paragraphs]
	s: [string, string[]][];
	faq?: [q: string, a: string][];
};

export const guides: guide[] = [
	{
		slug: 'how-to-play-chess',
		t: 'how to play chess: the rules in plain words',
		d: 'learn how chess works from zero: the board, the pieces, the goal of checkmate, castling, en passant and draws, explained simply.',
		date: '2026-12-03',
		updated: '2026-12-03',
		lede: 'chess looks complicated because good players talk about it as if it is. the rules are small. once you know what the pieces do and how a game ends, you can play a full game today.',
		s: [
			[
				'the board',
				[
					'chess is played on an 8 by 8 board, 64 squares alternating light and dark. each player starts with 16 pieces: eight pawns, two knights, two bishops, two rooks, one queen and one king. the player with the white pieces moves first, and then you take turns.',
					'each square has a name: a letter for the file (column) and a number for the rank (row), from a1 at white’s bottom left to h8 at black’s top right. that is why openings have names like e4: white’s pawn moves to the e file, fourth rank.'
				]
			],
			[
				'how each piece moves',
				[
					'pawns move one square forward (two on their first move) and capture one square diagonally forward. a pawn that reaches the far side becomes a queen, rook, bishop or knight.',
					'knights move in an L: two squares one way and one square across, and they jump over anything in between. bishops move diagonally any distance; each one stays on its own colour. rooks move in straight lines. the queen combines both. the king moves one square in any direction.'
				]
			],
			[
				'check, checkmate and the end',
				[
					'you win a game of chess by checkmate: the enemy king is attacked (in check) and has no legal way to escape. the game also ends when a player resigns, runs out of time, or when neither side can possibly mate (a draw), or by stalemate: the player to move has no legal move but is not in check.',
					'there is one rule many beginners miss: you may never make a move that leaves your own king in check. castling is the special king move that slides the king two squares toward a rook and puts the rook on the other side, and only when neither piece has moved, the squares between them are empty, and the king is not in, passing through, or landing in check.'
				]
			],
			[
				'what to do next',
				[
					'the fastest way to learn is to play with someone explaining as you go. that is exactly what e4 is: play a friendly computer on any device, then ask why a move works, by typing or out loud. no account is needed and nothing downloads.',
					'try the lessons first if you are brand new, then play one full game. mistakes are the lesson, not the failure.'
				]
			]
		],
		faq: [
			['can i play chess without an account?', 'yes. e4 lets you play, take lessons and talk to the coach as a guest. an account only adds saving your games across devices.'],
			['how long does a chess game take?', 'a casual game on e4 is untimed and takes as long as you like, usually 10 to 30 minutes. tournament games are timed.'],
			['what is the best first move?', 'e4 (pawn to e4) is the classic: it opens the queen and bishop and starts a fight for the centre. d4 is just as good. any legal move is fine for your first game.']
		]
	},
	{
		slug: 'how-chess-pieces-move',
		t: 'how chess pieces move: every piece with pictures in words',
		d: 'a clear, beginner-friendly guide to how the king, queen, rook, bishop, knight and pawn move, including the special moves and common mistakes.',
		date: '2026-12-03',
		updated: '2026-12-03',
		lede: 'there are only six kinds of piece, and five of them move in a straight line or a diagonal. learn these once and the board opens up.',
		s: [
			[
				'pawn: one step forward',
				[
					'pawns move straight ahead, one square at a time, and two squares from their starting rank. they capture diagonally, one square forward-left or forward-right, and never backwards. when a pawn reaches the last rank it promotes, usually to a queen.',
					'because pawns block each other, the pawn structure quietly decides where the whole game goes.'
				]
			],
			[
				'knight, bishop, rook',
				[
					'the knight is the only piece that jumps: two squares in one direction, then one square perpendicular. the bishop moves diagonally and stays on one colour forever. the rook moves in straight lines, horizontally or vertically, as far as the path is clear.',
					'knights are strongest in the middle where they reach eight squares, and weakest on the edge. bishops need open diagonals, so early on you develop them before locking the pawns.'
				]
			],
			[
				'queen and king',
				[
					'the queen is the most powerful piece: rook plus bishop, any distance in eight directions. do not bring her out too early, or the opponent develops pieces by attacking her.',
					'the king moves one square in any direction, and may castle once per game. he is slow on purpose: in the opening you castle to safety, and in the endgame he becomes a real fighting piece.'
				]
			],
			[
				'practise by touching the board',
				[
					'on e4, tap any piece and the squares it can reach light up. that is the quickest way to learn, better than any diagram. when you are not sure why a piece can go somewhere, ask the coach in the chat.'
				]
			]
		]
	},
	{
		slug: 'chess-openings-for-beginners',
		t: 'chess openings for beginners: principles before memorisation',
		d: 'what an opening is, the handful of ideas every good opening follows, and the few first moves worth knowing, without memorising theory.',
		date: '2026-12-03',
		updated: '2026-12-03',
		lede: 'an opening is just the first ten or so moves. you do not need to memorise them. you need a small checklist that works against anything.',
		s: [
			[
				'the four ideas',
				[
					'1) control the centre with a pawn. 2) develop your knights and bishops. 3) castle early. 4) connect your rooks before you start a fight.',
					'almost every opening mistake a beginner makes is one of these: too many pawn moves, moving the same piece twice, bringing the queen out early, or leaving the king in the middle.'
				]
			],
			[
				'first moves worth knowing',
				[
					'as white, e4 and d4 are both excellent. after e4, black often replies e5 or c5; after d4, black often plays d5 or leaves the centre alone with a knight move. as black, answer the centre: if white plays e4, e5 or c5 are solid; if white plays d4, d5 or a knight move are fine.',
					'you do not need more than one set of replies for each side as a beginner. depth beats breadth.'
				]
			],
			[
				'what to do when you leave the book',
				[
					'you will leave the book on move four, and that is normal. check the checklist instead: is my king safe, are my pieces out, what is the opponent threatening? ask the coach about the position and it will explain the plan in plain words.',
					'on e4 you can ask about any position, so use your real games as the textbook.'
				]
			]
		]
	},
	{
		slug: 'chess-tactics',
		t: 'chess tactics: forks, pins, skewers and the mates to know',
		d: 'the tactical patterns that win most beginner games, what each one looks like, and how to train them with puzzles.',
		date: '2026-12-03',
		updated: '2026-12-03',
		lede: 'most games below club level are decided by one tactic, not by a long plan. learn to see these patterns and you will win more than you lose.',
		s: [
			[
				'the fork',
				[
					'a fork is one piece attacking two targets at once. knights fork best because their attack is awkward to see, but pawns and queens fork constantly too. before every move, ask: after mine, how many of their pieces does this one attack?'
				]
			],
			[
				'the pin and the skewer',
				[
					'a pin freezes a piece because moving it would expose something more valuable behind it. a skewer is the reverse: the valuable piece is in front and must move, leaving the piece behind it loose.',
					'bishops and rooks do both along lines; queens do both on lines and diagonals. look for them whenever two enemy pieces share a line with your long-range piece.'
				]
			],
			[
				'back-rank mate and other easy mates',
				[
					'a king castled behind its own pawns can be mated by a rook or queen on the back rank if no escape square exists. giving your king an escape square, or the opponent a check, avoids a lot of losses.',
					'the ladder mate with two rooks and the queen-and-king mate are worth practising: they finish games that would otherwise fizzle into a draw.'
				]
			],
			[
				'train with puzzles, not just games',
				[
					'e4 pulls puzzles from about a million real games and matches them to your level. ask for puzzles around a theme, like fork or back rank, and the board loads the position. solve it, then ask the coach why the best move works.'
				]
			]
		]
	},
	{
		slug: 'how-to-improve-at-chess',
		t: 'how to get better at chess: a routine that actually works',
		d: 'a simple weekly routine for improving at chess: play slowly, review every game, train one tactic at a time, and study fewer things more deeply.',
		date: '2026-12-03',
		updated: '2026-12-03',
		lede: 'improvement is not about playing more games. it is about squeezing one lesson out of each game you already play.',
		s: [
			[
				'play slowly',
				[
					'one untimed game where you think before every move teaches more than ten blitz games. before moving, check: is anything of mine attacked, can this piece be captured, what does their last move threaten?'
				]
			],
			[
				'review every game',
				[
					'after each game, ask the coach where it turned. find the first real mistake, not the last one, and name it: a loose piece, a knight on the rim, a king left in the centre. write one sentence about it and move on.',
					'this is why e4 keeps your chats with the games: the lesson is in the conversation, not in a score.'
				]
			],
			[
				'train one theme at a time',
				[
					'do ten fork puzzles, then ten pin puzzles, then ten mate-in-one puzzles, rather than random ones. the pattern sticks when you see it three times in a row. e4’s puzzle search takes a theme and a difficulty, so a theme is one request away.'
				]
			],
			[
				'study less, deeper',
				[
					'pick one opening for white and one for black, and one endgame (king and queen mate is enough at first). that is your whole study list for a month. depth beats a long list every time.'
				]
			]
		]
	},
	{
		slug: 'chess-for-kids',
		t: 'chess for kids: how to start, what to expect, and why it helps',
		d: 'a parent-friendly guide to teaching a child chess: when to start, what to teach first, how long to play, and how to keep it fun.',
		date: '2026-12-03',
		updated: '2026-12-03',
		lede: 'children learn chess the way they learn most things: by playing, with someone patient beside them. the rules can wait until they come up.',
		s: [
			[
				'when to start',
				[
					'most children can start around four or five with just the board and the pieces, and can play a full game by six or seven. there is no rush. the goal at first is not a correct game, it is the feeling that the board is a place to explore.',
					'start with a few pieces, not all of them: a king, a few pawns and a rook. add pieces as they ask.'
				]
			],
			[
				'what to teach first',
				[
					'1) how each piece moves, one at a time. 2) what check means. 3) how to win: checkmate. everything else, castling, en passant, draws, can wait weeks.',
					'use short sessions, ten to twenty minutes. stop while it is still fun, not when they are tired.'
				]
			],
			[
				'keep it fun',
				[
					'let them take moves back, set up funny positions, and play with a friendly computer that never sighs. praise the thinking, not the winning: "you noticed your knight could jump" beats "good job".',
					'puzzles are perfect for kids because they are short and have a clear win. e4 matches puzzles to a level and explains the answer in plain words, out loud if they prefer.'
				]
			],
			[
				'a safe place to play online',
				[ 'e4 has no ads, no ratings and no chat with strangers, and the coach talks only about chess. a child can play and learn as a guest, and an account that keeps games needs a grown-up to say yes first.' ]
			]
		],
		faq: [
			['at what age can a child play chess?', 'around five for the pieces and around seven for a full game. younger children enjoy moving the pieces and solving easy puzzles long before they can play a complete game.'],
			['does chess make kids smarter?', 'studies show small gains in problem solving and patience, but the honest answer is that chess is a good habit of thinking: plan, check, try again. the fun has to come first or none of that happens.'],
			['can kids play on e4 without an account?', 'yes. a guest can play, take lessons and talk to the coach. an account only saves games across devices, and e4 asks a grown-up before one is made.']
		]
	},
	{
		slug: 'how-to-solve-chess-puzzles',
		t: 'how to solve chess puzzles (and why they make you better)',
		d: 'a simple method for solving chess puzzles: read the position, look for checks, captures and threats, then check your candidate move before you play it.',
		date: '2026-12-03',
		updated: '2026-12-03',
		lede: 'a puzzle is a game in miniature with one best move. the habit you build solving it is the same habit that finds tactics in real games.',
		s: [
			[
				'read before you look for a move',
				[
					'count the material, find the kings, and ask whose turn it is. puzzles are usually the mover’s turn, and the answer is often a forcing move. noticing that black’s king has no escape squares is half the solution.'
				]
			],
			[
				'look in a fixed order',
				[
					'checks, captures, threats, in that order. for each one, calculate the reply. if the opponent has an obvious refutation, the move is not the answer, however pretty it looks.',
					'this order is not a personality trait of strong players; it is a checklist that stops you from missing the boring move that wins.'
				]
			],
			[
				'calculate one move deeper',
				[
					'for your best-looking move, ask: what is the opponent’s best answer, and then what? many puzzle misses are second moves, not first ones. the line is usually two or three moves long, no more.'
				]
			],
			[
				'train by theme',
				[
					'random puzzles build general pattern recognition, but themed sets build a named pattern faster. on e4 you can ask for fork, pin, back rank or mate puzzles at your level, and then ask the coach why the solution works.',
					'the rating of a puzzle is a difficulty, not a measure of you. if you miss one, the explanation is the training.'
				]
			]
		],
		faq: [
			['why do i miss easy puzzles?', 'usually because you moved before naming the opponent’s threat. force yourself to say what their last move attacked before you choose yours.'],
			['should i look at the answer when i am stuck?', 'after a real attempt, yes. read the explanation, then reset and solve it yourself. the second solve is what makes it stick.'],
			['are puzzles better than playing?', 'they teach different things. puzzles sharpen tactics; games teach plans, patience and the consequences of your own moves. do both, and review your games.']
		]
	}
];

export const guide_by_slug = (slug: string) => guides.find((g) => g.slug === slug);
