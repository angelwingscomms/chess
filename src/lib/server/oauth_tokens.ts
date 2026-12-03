import { env } from '$env/dynamic/private';

// signed, stateless oauth values: a short-lived authorization code and a bearer token.
// hmac with the same SECRET as the session cookie, so nothing new has to be deployed.
// payload keys: k kind (ac code, at access token), u user id, n name, m email, p picture,
// s scopes, ru redirect uri, cc pkce challenge, cid client id, e expiry (ms).

const enc = new TextEncoder();
const b64 = (s: string) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ub64 = (s: string) => atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
const key = () => crypto.subtle.importKey('raw', enc.encode(env.SECRET).slice(0, 32), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

export type OauthClaims = { k: 'ac' | 'at'; u: string; n: string; m?: string; p?: string; s: string; ru?: string; cc?: string; cid?: string; e: number };

export async function sign_claims(c: OauthClaims): Promise<string> {
	const raw = b64(JSON.stringify(c));
	const sig = await crypto.subtle.sign('HMAC', await key(), enc.encode(raw));
	return raw + '.' + b64(String.fromCharCode(...new Uint8Array(sig)));
}

export async function read_claims(token: string | null | undefined): Promise<OauthClaims | null> {
	const [raw, sig] = token?.split('.') ?? [];
	if (!raw || !sig) return null;
	try {
		const ok = await crypto.subtle.verify('HMAC', await key(), Uint8Array.from(ub64(sig), (x) => x.charCodeAt(0)), enc.encode(raw));
		const c = ok && JSON.parse(ub64(raw));
		return c && c.e > Date.now() ? c : null;
	} catch {
		return null;
	}
}

// pkce S256: base64url(sha256(verifier))
export async function pkce_challenge(verifier: string): Promise<string> {
	const d = await crypto.subtle.digest('SHA-256', enc.encode(verifier));
	return b64(String.fromCharCode(...new Uint8Array(d)));
}

export const SCOPES = ['profile', 'puzzles:read'] as const;
export const is_scope = (s: string) => s.split(' ').filter(Boolean).every((x) => (SCOPES as readonly string[]).includes(x));

// a native app may use any port on the loopback interface (RFC 8252 section 7.3)
export function loopback_ok(uri: string): boolean {
	try {
		const u = new URL(uri);
		return u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === '[::1]' || u.hostname === '::1') && u.pathname === '/callback';
	} catch {
		return false;
	}
}

export const CLIENTS: Record<string, { name: string; redirect: (u: string) => boolean }> = {
	'e4-cli': { name: 'e4 command line', redirect: loopback_ok }
};
