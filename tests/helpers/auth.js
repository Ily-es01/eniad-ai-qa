import { getCredentialsForRole } from '../../src/config/env.js';
import { loginWithKeycloak, logoutFromApp } from '../../src/runner/auth.js';

export async function authenticateOrSkip(testInfo, page, role) {
  const creds = getCredentialsForRole(role);
  if (!creds) {
    testInfo.skip(
      true,
      `BLOCKED: Missing synthetic credentials in .env for role ${role} (TEST_${role}_USERNAME / TEST_${role}_PASSWORD).`,
    );
    return false;
  }
  await loginWithKeycloak(page, role);
  return true;
}

export { logoutFromApp };
