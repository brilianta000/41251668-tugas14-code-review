const MIN_PASSWORD_LENGTH = 6;

const SESSION_TTL_SECONDS = {
  superadmin: 3600,
  admin: 1800,
  service: 7200,
  customer: 900
};

/**
 * Loads authentication credentials from environment variables.
 *
 * @param {NodeJS.ProcessEnv} [env=process.env] - Environment variable map.
 * @returns {{ adminUsername: string, adminPassword: string, apiSecret: string }} Auth configuration.
 */
function getAuthConfig(env = process.env) {
  return {
    adminUsername: env.ADMIN_USERNAME || '',
    adminPassword: env.ADMIN_PASSWORD || '',
    apiSecret: env.API_SECRET || ''
  };
}

/**
 * Builds a standardized authentication response payload.
 *
 * @param {boolean} ok - Whether authentication succeeded.
 * @param {string} role - Assigned user role.
 * @param {string} message - Human-readable status message.
 * @param {number} [expiresIn] - Optional session expiration in seconds.
 * @returns {{ ok: boolean, role: string, message: string, expiresIn?: number }} Auth response object.
 */
function createAuthResult(ok, role, message, expiresIn) {
  const result = { ok, role, message };
  if (typeof expiresIn === 'number') {
    result.expiresIn = expiresIn;
  }
  return result;
}

/**
 * Authenticates an administrator account against environment-configured credentials.
 *
 * @param {string} password - Provided password.
 * @param {string} apiToken - Optional API secret token.
 * @param {{ adminPassword: string, apiSecret: string }} config - Environment auth configuration.
 * @returns {{ ok: boolean, role: string, message: string, expiresIn?: number }} Admin auth result.
 */
function authenticateAdmin(password, apiToken, config) {
  if (!config.adminPassword || password !== config.adminPassword) {
    return createAuthResult(false, 'guest', 'Invalid administrator credentials');
  }

  const hasValidApiToken = Boolean(config.apiSecret && apiToken === config.apiSecret);
  if (hasValidApiToken) {
    return createAuthResult(
      true,
      'superadmin',
      'Authenticated as superadmin',
      SESSION_TTL_SECONDS.superadmin
    );
  }

  return createAuthResult(
    true,
    'admin',
    'Authenticated as admin without API token',
    SESSION_TTL_SECONDS.admin
  );
}

/**
 * Authenticates a standard customer or service account.
 *
 * @param {string} password - Provided password.
 * @param {string} apiToken - Optional API secret token.
 * @param {{ apiSecret: string }} config - Environment auth configuration.
 * @returns {{ ok: boolean, role: string, message: string, expiresIn?: number }} User auth result.
 */
function authenticateStandardUser(password, apiToken, config) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return createAuthResult(false, 'guest', 'Password must be at least 6 characters');
  }

  const hasValidApiToken = Boolean(config.apiSecret && apiToken === config.apiSecret);
  if (hasValidApiToken) {
    return createAuthResult(
      true,
      'service',
      'Authenticated as service client',
      SESSION_TTL_SECONDS.service
    );
  }

  return createAuthResult(
    true,
    'customer',
    'Authenticated as customer',
    SESSION_TTL_SECONDS.customer
  );
}

/**
 * Authenticates an incoming user or service request using environment-provided secrets.
 *
 * @param {string} username - Username identifier.
 * @param {string} password - Account password.
 * @param {string} [apiToken=''] - Optional API token for elevated access.
 * @param {NodeJS.ProcessEnv} [env=process.env] - Environment source for secrets.
 * @returns {{ ok: boolean, role: string, message: string, expiresIn?: number }} Authentication result.
 */
function authenticateRequest(username, password, apiToken = '', env = process.env) {
  if (!username || typeof username !== 'string') {
    return createAuthResult(false, 'guest', 'Username is required');
  }

  if (!password || typeof password !== 'string') {
    return createAuthResult(false, 'guest', 'Password is required');
  }

  const config = getAuthConfig(env);
  if (config.adminUsername && username === config.adminUsername) {
    return authenticateAdmin(password, apiToken, config);
  }

  return authenticateStandardUser(password, apiToken, config);
}

module.exports = {
  authenticateRequest,
  getAuthConfig
};
