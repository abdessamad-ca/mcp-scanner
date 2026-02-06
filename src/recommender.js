const MCP_DATABASE = {
  'Git': { package: '@modelcontextprotocol/server-github', description: 'Manage repos, PRs, issues directly from Claude', envVars: { GITHUB_PERSONAL_ACCESS_TOKEN: '<your-token>' } },
  'GitHub Actions': { package: '@modelcontextprotocol/server-github', description: 'Manage GitHub Actions, workflows, and CI/CD', envVars: { GITHUB_PERSONAL_ACCESS_TOKEN: '<your-token>' } },
  'Node.js': { package: '@modelcontextprotocol/server-filesystem', description: 'Read and write project files from Claude', args: ['<project-path>'] },
  'PostgreSQL': { package: '@modelcontextprotocol/server-postgres', description: 'Query your PostgreSQL database from Claude', envVars: { POSTGRES_CONNECTION_STRING: 'postgresql://user:pass@localhost:5432/db' } },
  'SQLite': { package: '@modelcontextprotocol/server-sqlite', description: 'Query local SQLite databases from Claude', args: ['<path-to-db>'] },
  'MongoDB': { package: 'mcp-mongo-server', description: 'Query and manage MongoDB collections', envVars: { MONGODB_URI: 'mongodb://localhost:27017/mydb' } },
  'Redis': { package: 'mcp-redis', description: 'Manage Redis cache and data structures', envVars: { REDIS_URL: 'redis://localhost:6379' } },
  'Docker': { package: 'mcp-docker', description: 'Manage containers, images, and compose stacks' },
  'Puppeteer': { package: '@anthropic/mcp-puppeteer', description: 'Browser automation and web scraping' },
  'Playwright': { package: 'mcp-playwright', description: 'Browser testing and automation with Playwright' },
  'Slack': { package: '@anthropic/mcp-slack', description: 'Send messages and manage Slack channels', envVars: { SLACK_BOT_TOKEN: '<your-token>' } },
  'Sentry': { package: '@modelcontextprotocol/server-sentry', description: 'View and manage error tracking from Claude', envVars: { SENTRY_AUTH_TOKEN: '<your-token>' } },
  'Vercel': { package: 'mcp-vercel', description: 'Manage deployments and projects on Vercel', envVars: { VERCEL_TOKEN: '<your-token>' } },
  'Supabase': { package: 'mcp-supabase', description: 'Manage Supabase backend services', envVars: { SUPABASE_URL: '<your-url>', SUPABASE_KEY: '<your-key>' } },
  'AWS': { package: 'mcp-aws', description: 'Manage AWS cloud services and resources', envVars: { AWS_ACCESS_KEY_ID: '<your-key>', AWS_SECRET_ACCESS_KEY: '<your-secret>' } },
  'Prisma': { package: 'mcp-prisma', description: 'Interact with Prisma ORM schema and queries' },
  'Stripe': { package: 'mcp-stripe', description: 'Manage Stripe payments and subscriptions', envVars: { STRIPE_SECRET_KEY: '<your-key>' } },
  'ESLint': { package: 'mcp-eslint', description: 'Run linting and get code quality suggestions' },
  'TypeScript': { package: 'mcp-typescript', description: 'Type checking and TypeScript diagnostics' },
};

function getRecommendations(detectedStack) {
  const seen = new Set();
  const recommendations = [];
  for (const tech of detectedStack) {
    const server = MCP_DATABASE[tech.name];
    if (server && !seen.has(server.package)) {
      seen.add(server.package);
      recommendations.push({ trigger: tech.name, ...server });
    }
  }
  // Always include universal servers
  const universals = [
    { package: '@modelcontextprotocol/server-memory', description: 'Persistent memory for context across sessions' },
    { package: '@modelcontextprotocol/server-fetch', description: 'Fetch web content and make HTTP requests' },
  ];
  for (const u of universals) {
    if (!seen.has(u.package)) {
      recommendations.push({ trigger: 'Universal', ...u });
    }
  }
  return recommendations;
}

module.exports = { getRecommendations };
