const chalk = require('chalk');
const boxen = require('boxen');

function showBanner() {
  const banner = boxen(
    chalk.bold.cyan('\u{1F50D} MCP Scanner') + chalk.gray(' v1.0.0') + '\n' +
    chalk.white('   Scanning your project...'),
    {
      padding: 1,
      margin: { top: 1, bottom: 1, left: 0, right: 0 },
      borderStyle: 'round',
      borderColor: 'cyan',
    }
  );
  console.log(banner);
}

function showDetectedStack(stack) {
  console.log(chalk.bold.yellow('\n\u{1F4E6} Detected Stack:\n'));
  if (stack.length === 0) {
    console.log(chalk.gray('   No known technologies detected.\n'));
    return;
  }
  for (const tech of stack) {
    console.log(`   ${chalk.green('\u2705')} ${chalk.bold(tech.name)} ${chalk.gray('(' + tech.source + ')')}`);
  }
  console.log();
}

function showRecommendations(recommendations) {
  console.log(chalk.bold.magenta(`\u{1F50C} Recommended MCP Servers (${recommendations.length}):\n`));
  recommendations.forEach((rec, i) => {
    console.log(`   ${chalk.bold.white((i + 1) + '.')} ${chalk.cyan(rec.package)}`);
    console.log(`      ${chalk.gray('\u2192')} ${rec.description}`);
    if (rec.envVars) {
      const vars = Object.keys(rec.envVars).join(', ');
      console.log(`      ${chalk.gray('env:')} ${chalk.yellow(vars)}`);
    }
    console.log();
  });
}

function showConfig(title, config) {
  const json = JSON.stringify(config, null, 2);
  const lines = json.split('\n');
  const maxLen = Math.max(...lines.map(l => l.length));
  const width = Math.min(Math.max(maxLen + 4, 40), 80);

  console.log(chalk.bold.blue(`\u{1F4CB} ${title}:\n`));
  const configBox = boxen(chalk.green(json), {
    padding: { top: 0, bottom: 0, left: 1, right: 1 },
    borderStyle: 'single',
    borderColor: 'gray',
  });
  console.log(configBox);
  console.log();
}

function showApplyHint() {
  console.log(chalk.gray('\u{1F4A1} Run with ') + chalk.bold.white('--apply') + chalk.gray(' to auto-write configs to your system.\n'));
}

function showApplyResult(desktopPath, codePath) {
  console.log(chalk.bold.green('\n\u2705 Configs written successfully!\n'));
  if (desktopPath) {
    console.log(`   ${chalk.gray('Claude Desktop:')} ${chalk.white(desktopPath)}`);
  }
  if (codePath) {
    console.log(`   ${chalk.gray('Claude Code:')}    ${chalk.white(codePath)}`);
  }
  console.log();
}

function showEmpty() {
  console.log(
    boxen(
      chalk.yellow('No technologies detected in this directory.\n') +
      chalk.gray('Make sure you run mcp-scanner in a project root\n') +
      chalk.gray('that contains package.json, requirements.txt, etc.'),
      { padding: 1, borderStyle: 'round', borderColor: 'yellow' }
    )
  );
}

module.exports = {
  showBanner,
  showDetectedStack,
  showRecommendations,
  showConfig,
  showApplyHint,
  showApplyResult,
  showEmpty,
};
