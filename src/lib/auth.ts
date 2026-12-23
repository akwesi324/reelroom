// ReelRoom accounts: invite-only, stored in ReelRoom's own Neon database. © Masked Group 2026. All rights reserved.
import { neon } from '@neondatabase/serverless';
import { makeAuth } from './masked-auth.mjs';

let auth: ReturnType<typeof makeAuth> | null = null;
export const getAuth = () => {
  if (!auth) { const sql = neon(process.env.DATABASE_URL!); auth = makeAuth({ q: (t: string, p: unknown[] = []) => sql.query(t, p), signupCode: process.env.SIGNUP_CODE, app: 'reelroom' }); }
  return auth;
};
