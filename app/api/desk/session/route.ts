import { z } from 'zod';
import { adminCredentialsMatch } from '@/lib/admin-credentials';
import { pool } from '@/lib/db';
import {
  apiRun,
  apiJson,
  readJson,
  takeRate,
  requireDesk,
  newToken,
  hashToken,
  credentialVersion,
  ApiError,
  requireOrigin,
} from '@/lib/client-api';
export async function POST(request: Request) {
  return apiRun(async () => {
    if (request.headers.has('origin')) requireOrigin(request);
    const data = z
      .object({ username: z.string().min(1).max(200), password: z.string().min(1).max(500) })
      .safeParse(await readJson(request, 4096));
    if (!data.success) throw new ApiError(400, 'Enter your username and password.');
    await takeRate(pool, 'desk-login', 10, 900);
    if (
      !process.env.SESSION_SECRET ||
      process.env.SESSION_SECRET.length < 32 ||
      !adminCredentialsMatch(data.data.username, data.data.password)
    )
      throw new ApiError(401, 'Use the same username and password as this website’s /admin page.');
    const token = newToken();
    await pool.query('DELETE FROM desk_sessions WHERE expires_at<now()');
    await pool.query(
      "INSERT INTO desk_sessions(token_hash,credential_version,expires_at) VALUES($1,$2,now()+interval '12 hours')",
      [hashToken(token), credentialVersion()],
    );
    await pool.query("DELETE FROM client_rate_limits WHERE key='desk-login'");
    return apiJson({ token, expiresIn: 43200, username: process.env.ADMIN_USERNAME });
  });
}
export async function DELETE(request: Request) {
  return apiRun(async () => {
    const hash = await requireDesk(request);
    await pool.query('DELETE FROM desk_sessions WHERE token_hash=$1', [hash]);
    return apiJson({ success: true });
  });
}

export async function GET() {
  return apiJson({ application: 'ducky-desk', apiVersion: 1, authentication: 'website-admin' });
}
