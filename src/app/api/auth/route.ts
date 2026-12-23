// Sign in, join with an invite, sign out, who am I. © Masked Group 2026. All rights reserved.
import { getAuth } from '@/lib/auth';
import { webHandler } from '@/lib/masked-auth.mjs';

export const POST = (request: Request) => webHandler(getAuth(), request);
