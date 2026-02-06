const path = require('path');
const fs = require('fs');

function serverKey(packageName) {
  // @modelcontextprotocol/server-github -> github
  // @anthropic/mcp-puppeteer -> puppeteer
  // mcp-docker -> docker
  const parts = packageName.split('/');
  const last = parts[parts.length - 1];
  return last
    .replace(/^server-/, '')
    .replace(/^mcp-/, '');
}

function generateDesktopConfig(recommendations, projectDir) {
  const mcpServers = {};

  for (const rec of recommendations) {
    const key = serverKey(rec.package);
    const entry = {
      command: 'npx',
      args: ['-y', rec.package],
    };

    if (rec.args) {
      entry.args.push(...rec.args.map(a =>
        a === '<project-path>' ? projectDir : a
      ));
    }

    if (rec.envVars) {
      entry.env = { ...rec.envVars };
    }

    mcpServers[key] = entry;
  }

  return { mcpServers };
}

function generateClaudeCodeConfig(recommendations) {
  const mcpServers = {};

  for (const rec of recommendations) {
    const key = serverKey(rec.package);
    const parts = ['npx', '-y', rec.package];
    if (rec.args) parts.push(...rec.args);

    const entry = {
      command: parts.join(' '),
    };

    if (rec.envVars) {
      entry.env = { ...rec.envVars };
    }

    mcpServers[key] = entry;
  }

  return { mcpServers };
}

function applyDesktopConfig(recommendations, projectDir) {
  const config = generateDesktopConfig(recommendations, projectDir);
  const homeDir = process.env.HOME || process.env.USERPROFILE;

  // Claude Desktop config locations by platform
  let configPath;
  if (process.platform === 'win32') {
    configPath = path.join(homeDir, 'AppData', 'Roaming', 'Claude', 'claude_desktop_config.json');
  } else if (process.platform === 'darwin') {
    configPath = path.join(homeDir, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json');
  } else {
    configPath = path.join(homeDir, '.config', 'claude', 'claude_desktop_config.json');
  }

  let existing = {};
  try {
    existing = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch {
    // File doesn't exist or is invalid, start fresh
  }

  existing.mcpServers = { ...(existing.mcpServers || {}), ...config.mcpServers };

  const dir = path.dirname(configPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(existing, null, 2));

  return configPath;
}

function applyClaudeCodeConfig(recommendations, projectDir) {
  const config = generateClaudeCodeConfig(recommendations);
  const configPath = path.join(projectDir, '.claude', 'settings.json');

  let existing = {};
  try {
    existing = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch {
    // File doesn't exist
  }

  existing.mcpServers = { ...(existing.mcpServers || {}), ...config.mcpServers };

  const dir = path.dirname(configPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(existing, null, 2));

  return configPath;
}

module.exports = {
  generateDesktopConfig,
  generateClaudeCodeConfig,
  applyDesktopConfig,
  applyClaudeCodeConfig,
};
