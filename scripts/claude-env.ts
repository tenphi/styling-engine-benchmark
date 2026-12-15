/**
 * What every headless Claude Code process of the benchmark shares: the model,
 * and an environment with only what it needs to reach the API. The agent
 * (`scripts/run-agent.ts`) and the judge (`scripts/judge.ts`) both use it.
 */
import { join } from 'node:path';

export const MODEL = 'claude-opus-5-5';

/**
 * The environment for a Claude Code process with a fresh `home`: no user
 * instructions, memory, settings or plugins.
 */
export function claudeEnv(home: string): NodeJS.ProcessEnv {
  const pass = [
    'PATH',
    'LANG',
    'ANTHROPIC_BASE_URL',
    'HTTPS_PROXY',
    'https_proxy',
    'HTTP_PROXY',
    'http_proxy',
    'NO_PROXY',
    'no_proxy',
    'NODE_EXTRA_CA_CERTS',
    'SSL_CERT_FILE',
    'REQUESTS_CA_BUNDLE',
    'GIT_SSL_CAINFO',
    'PLAYWRIGHT_BROWSERS_PATH',
    'PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD',
  ];
  const env: NodeJS.ProcessEnv = {};
  for (const key of pass) if (process.env[key]) env[key] = process.env[key];
  env.HOME = home;
  env.CLAUDE_CONFIG_DIR = join(home, '.claude');
  // The container is the sandbox: lets a root process bypass permissions.
  env.IS_SANDBOX = '1';
  return env;
}
