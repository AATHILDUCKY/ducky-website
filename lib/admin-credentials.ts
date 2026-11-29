import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
type Credentials = { ADMIN_USERNAME?: string; ADMIN_PASSWORD?: string; SESSION_SECRET?: string };
const runtimeCredentials = (): Credentials => ({
  ADMIN_USERNAME: process.env.ADMIN_USERNAME,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  SESSION_SECRET: process.env.SESSION_SECRET,
});
export function secureEqual(a: string, b: string) {
  return timingSafeEqual(
    createHash('sha256').update(a).digest(),
    createHash('sha256').update(b).digest(),
  );
}
/** The website and desktop API share the exact same runtime admin credentials. */
export function adminCredentialsMatch(
  username: string,
  password: string,
  config: Credentials = runtimeCredentials(),
) {
  if (
    !config.ADMIN_USERNAME ||
    !config.ADMIN_PASSWORD ||
    username.length > 200 ||
    password.length > 500
  )
    return false;
  const userMatches = secureEqual(username, config.ADMIN_USERNAME);
  const passwordMatches = secureEqual(password, config.ADMIN_PASSWORD);
  return userMatches && passwordMatches;
}
export function adminCredentialVersion(config: Credentials = runtimeCredentials()) {
  return createHmac('sha256', config.SESSION_SECRET || '')
    .update(`${config.ADMIN_USERNAME}:${config.ADMIN_PASSWORD}`)
    .digest('hex');
}
