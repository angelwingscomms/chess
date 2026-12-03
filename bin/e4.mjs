#!/usr/bin/env node
// e4 cli: a small client for the public e4 api (no dependencies, node 18+).
// puzzles need no account. login uses oauth 2.0 with pkce against e4 itself.

import { createServer } from 'node:http';
import { exec } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

const BASE = process.env.E4_API ?? 'https://e4.apexlinks.org';
const REDIRECT = 'http://127.0.0.1:8765/callback';
const TOKEN = join(process.env.XDG_CONFIG_HOME ?? join(homedir(), '.config'), 'e4', 'token');

const HELP = `e4 - chess puzzles from the command line

usage
  e4 puzzles [--theme t] [--any t1,t2] [--min r] [--max r] [--n 1-30] [--json]
  e4 info
  e4 login          sign in with oauth (pkce) and save a token
  e4 me             who the saved token belongs to
  e4 logout         delete the saved token
  e4 --help

examples
  e4 puzzles --theme fork --min 800 --max 1200 --n 3
  e4 puzzles --any pin,skewer --n 5 --json

environment
  E4_API    base url (default ${BASE})
  E4_TOKEN  an access token, instead of the saved one
`;

const flag = (args, name, fallback) => {
	const i = args.indexOf(`--${name}`);
	return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};

async function puzzles(args) {
	const body = {};
	const theme = flag(args, 'theme');
	const any = flag(args, 'any');
	const min = flag(args, 'min');
	const max = flag(args, 'max');
	const n = flag(args, 'n');
	if (theme) body.t = [theme];
	if (any) body.any = String(any).split(',').map((s) => s.trim()).filter(Boolean);
	if (min !== undefined) body.r_min = Number(min);
	if (max !== undefined) body.r_max = Number(max);
	if (n !== undefined) body.n = Number(n);
	const r = await fetch(`${BASE}/api/v1/puzzles`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
	const data = await r.json().catch(() => ({}));
	if (!r.ok) {
		console.error(`e4: ${r.status} ${data.message ?? data.error ?? 'request failed'}`);
		if (data.hint) console.error(`     ${data.hint}`);
		process.exit(1);
	}
	if (args.includes('--json')) return console.log(JSON.stringify(data, null, 2));
	if (!data.puzzles?.length) return console.log('no puzzles matched - try fewer tags or a wider rating range');
	for (const p of data.puzzles) {
		console.log(p.f);
		console.log(`  moves ${p.m}`);
		console.log(`  rating ${p.r}`);
		console.log(`  play it: ${BASE}/i`);
	}
}

const info = () =>
	console.log(`e4 - free chess coach
  play:  ${BASE}/i
  api:   ${BASE}/api/v1/puzzles
  docs:  ${BASE}/developers
  spec:  ${BASE}/openapi.json
  agent: ${BASE}/llms.txt`);

async function login() {
	const verifier = randomBytes(32).toString('base64url');
	const challenge = createHash('sha256').update(verifier).digest('base64url');
	const state = randomBytes(8).toString('hex');
	const url = new URL(`${BASE}/oauth/authorize`);
	for (const [k, v] of Object.entries({ client_id: 'e4-cli', redirect_uri: REDIRECT, response_type: 'code', code_challenge: challenge, code_challenge_method: 'S256', scope: 'profile puzzles:read', state })) url.searchParams.set(k, v);
	console.log(`open this to sign in:\n\n  ${url}\n`);
	exec(`xdg-open '${url}' 2>/dev/null || open '${url}' 2>/dev/null || true`);
	const code = await new Promise((resolve, reject) => {
		const srv = createServer((req, res) => {
			const u = new URL(req.url ?? '/', 'http://127.0.0.1');
			if (u.pathname !== '/callback') return void res.writeHead(404).end();
			res.writeHead(200, { 'content-type': 'text/html' }).end('<p>done - you can close this tab.</p>');
			srv.close();
			const err = u.searchParams.get('error');
			const c = u.searchParams.get('code');
			state === u.searchParams.get('state') && !err && c ? resolve(c) : reject(new Error(err ?? 'state mismatch'));
		});
		srv.listen(8765, '127.0.0.1');
		setTimeout(() => {
			srv.close();
			reject(new Error('gave up after five minutes'));
		}, 300_000).unref();
	});
	const r = await fetch(`${BASE}/oauth/token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'authorization_code', code, code_verifier: verifier, client_id: 'e4-cli', redirect_uri: REDIRECT }) });
	const t = await r.json();
	if (!t.access_token) throw new Error(t.error_description ?? 'no token');
	await mkdir(dirname(TOKEN), { recursive: true });
	await writeFile(TOKEN, t.access_token, { mode: 0o600 });
	console.log(`signed in. token saved to ${TOKEN}`);
}

async function me() {
	const token = process.env.E4_TOKEN ?? (await readFile(TOKEN, 'utf8').catch(() => null));
	if (!token) {
		console.error('e4: not signed in. run: e4 login');
		process.exit(1);
	}
	const r = await fetch(`${BASE}/api/v1/me`, { headers: { authorization: `Bearer ${token.trim()}` } });
	console.log(JSON.stringify(await r.json().catch(() => ({})), null, 2));
	if (!r.ok) process.exit(1);
}

const logout = async () => {
	await rm(TOKEN, { force: true });
	console.log('signed out.');
};

const [cmd, ...args] = process.argv.slice(2);
try {
	if (!cmd || cmd === '--help' || cmd === '-h' || cmd === 'help') console.log(HELP);
	else if (cmd === 'puzzles') await puzzles(args);
	else if (cmd === 'info') await info();
	else if (cmd === 'login') await login();
	else if (cmd === 'me') await me();
	else if (cmd === 'logout') await logout();
	else {
		console.error(`e4: unknown command "${cmd}"\n`);
		console.log(HELP);
		process.exit(1);
	}
} catch (e) {
	console.error(`e4: ${e instanceof Error ? e.message : e}`);
	process.exit(1);
}
