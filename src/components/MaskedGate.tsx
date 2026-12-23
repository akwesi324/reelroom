'use client';
// Masked Group sign-in screen for React web apps. Talks to /api/auth (masked-auth.mjs).
// © Masked Group 2026. All rights reserved.
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';

export type MaskedUser = { id: string; username: string };
type Props = {
  app: string;                 // shown as the heading
  line?: string;               // one sentence under it
  accent: string; onAccent?: string;
  open?: { label: string; href: string }[]; // links that stay open without an account, e.g. crisis help
  children: (user: MaskedUser, signOut: () => Promise<void>) => ReactNode;
};

async function call(name: string, body: object = {}) {
  const r = await fetch(`/api/auth?call=${name}`, { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'That did not work. Try again.');
  return j;
}
/** Other parts of the page (a header, the starting guide) listen for this to learn the user signed in or out. */
const changed = () => dispatchEvent(new Event('masked-auth'));
export const maskedSignOut = () => call('signout').then(changed);
export const maskedMe = (): Promise<MaskedUser | null> => call('me').then(j => j.user ?? null, () => null);

const CSS = `
.mg-gate{min-height:100dvh;display:grid;place-items:center;padding:24px 16px;background:linear-gradient(180deg,#faf9f7,#f1eee9);color:#1b1722;font-family:inherit}
.mg-gate-card{width:min(420px,100%);padding:28px 24px;border-radius:22px;background:#fff;box-shadow:0 20px 60px rgba(20,16,30,.12)}
.mg-gate h1{margin:0 0 6px;font-size:30px;line-height:1.1;letter-spacing:-.02em}.mg-gate .mg-line{margin:0 0 20px;color:#5b5466}
.mg-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:#f1eef4;margin-bottom:18px}
.mg-tabs button{min-height:44px;border:0;border-radius:11px;background:none;font:600 15px/1 inherit;color:#5b5466;cursor:pointer}.mg-tabs [aria-pressed=true]{background:#fff;color:#1b1722;box-shadow:0 1px 4px rgba(0,0,0,.08)}
.mg-gate form{display:grid;gap:14px}.mg-gate label{display:grid;gap:6px;font-weight:600;font-size:15px}.mg-gate small{font-weight:400;color:#6d6677}
.mg-gate input{min-height:48px;padding:10px 14px;border:1.5px solid #cfc8d6;border-radius:12px;font:inherit;font-size:16px;background:#fff;color:#1b1722}.mg-gate input:focus{outline:3px solid var(--mg-accent);outline-offset:1px;border-color:var(--mg-accent)}
.mg-go{min-height:50px;border:0;border-radius:14px;background:var(--mg-accent);color:var(--mg-on);font:700 16px/1 inherit;cursor:pointer}.mg-go:disabled{opacity:.6;cursor:default}
.mg-err{margin:0;padding:10px 14px;border-radius:12px;background:#fde8e4;color:#8a1a08;font-weight:600}
.mg-open{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:18px;padding-top:16px;border-top:1px solid #ece8ef}.mg-open a{color:inherit;font-weight:600;min-height:44px;display:inline-flex;align-items:center}
.mg-foot{margin:16px 0 0;text-align:center;font-size:13px;color:#7a7385}.mg-wait{color:#6d6677}
@media (prefers-color-scheme:dark){.mg-gate{background:linear-gradient(180deg,#16131b,#0f0d13);color:#f2eff6}.mg-gate-card{background:#1e1b24;box-shadow:none}.mg-gate .mg-line,.mg-tabs button{color:#b9b1c4}.mg-tabs{background:#2a2631}.mg-tabs [aria-pressed=true]{background:#3a3543;color:#fff}.mg-gate input{background:#16131b;color:#f2eff6;border-color:#4a4453}.mg-open{border-color:#2f2a36}.mg-err{background:#4a1a10;color:#ffd9cf}.mg-gate small,.mg-foot,.mg-wait{color:#a9a1b4}}
`;

export function MaskedGate({ app, line, accent, onAccent = '#fff', open = [], children }: Props) {
  const [user, setUser] = useState<MaskedUser | null | undefined>(undefined);
  const [mode, setMode] = useState<'signin' | 'join'>('signin');
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { call('me').then(j => setUser(j.user ?? null), () => setUser(null)); }, []);
  useEffect(() => { if (!document.getElementById('mg-gate-css')) { const s = document.createElement('style'); s.id = 'mg-gate-css'; s.textContent = CSS; document.head.append(s); } }, []);
  const signOut = async () => { await maskedSignOut().catch(() => {}); setUser(null); };
  useEffect(() => { const f = () => maskedMe().then(setUser); addEventListener('masked-auth', f); return () => removeEventListener('masked-auth', f); }, []);

  if (user) return <>{children(user, signOut)}</>;
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const f = new FormData(e.currentTarget), body = Object.fromEntries(f.entries());
    try { setUser((await call(mode, body)).user); changed(); } catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  };
  return <main className="mg-gate" style={{ ['--mg-accent' as any]: accent, ['--mg-on' as any]: onAccent }}>
    <div className="mg-gate-card">
      <h1>{app}</h1>{line && <p className="mg-line">{line}</p>}
      {user === undefined ? <p className="mg-wait" role="status">Checking your sign-in…</p> : <>
        <div className="mg-tabs" role="group" aria-label="Sign in or join">
          <button type="button" aria-pressed={mode === 'signin'} onClick={() => { setMode('signin'); setErr(''); }}>Sign in</button>
          <button type="button" aria-pressed={mode === 'join'} onClick={() => { setMode('join'); setErr(''); }}>I have an invite</button>
        </div>
        <form onSubmit={submit} key={mode}>
          {mode === 'join' && <label>Invite code<input name="code" required autoComplete="off" spellCheck={false} /></label>}
          <label>Name<input name="username" required autoComplete="username" minLength={3} maxLength={32} spellCheck={false} />{mode === 'join' && <small>3 to 32 letters, numbers, dots, dashes or underscores. It doesn't need to be your real name.</small>}</label>
          <label>Password<input name="password" type="password" required minLength={mode === 'join' ? 10 : 1} maxLength={200} autoComplete={mode === 'join' ? 'new-password' : 'current-password'} />{mode === 'join' && <small>At least 10 characters. A few random words work well.</small>}</label>
          {err && <p className="mg-err" role="alert">{err}</p>}
          <button className="mg-go" disabled={busy}>{busy ? 'One moment…' : mode === 'join' ? 'Create my account' : 'Sign in'}</button>
        </form>
      </>}
      {open.length > 0 && <nav className="mg-open" aria-label="Open to everyone">{open.map(l => <a key={l.href} href={l.href}>{l.label}</a>)}</nav>}
      <p className="mg-foot">© Masked Group 2026. All rights reserved.</p>
    </div>
  </main>;
}
