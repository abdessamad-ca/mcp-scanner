#!/usr/bin/env node

const { program } = require('commander');
const path = require('path');
const ora = require('ora');
const { scanDirectory } = require('../src/scanner');
const { getRecommendations } = require('../src/recommender');
const { generateDesktopConfig, generateClaudeCodeConfig, applyDesktopConfig, applyClaudeCodeConfig } = require('../src/config-generator');
const { showBanner, showDetectedStack, showRecommendations, showConfig, showApplyHint, showApplyResult, showEmpty } = require('../src/display');

program
  .name('mcp-scanner')
  .description('Scan your project and get recommended MCP servers with ready-to-paste config')
  .version('1.0.0')
  .argument('[directory]', 'Project directory to scan', '.')
  .option('--apply', 'Write configs to Claude Desktop and Claude Code settings')
  .option('--json', 'Output raw JSON instead of formatted display')
  .action(async (directory, options) => {
    const projectDir = path.resolve(directory);

    if (options.json) {
      const stack = scanDirectory(projectDir);
      const recommendations = getRecommendations(stack);
      const desktopConfig = generateDesktopConfig(recommendations, projectDir);
      const codeConfig = generateClaudeCodeConfig(recommendations);
      console.log(JSON.stringify({ stack, recommendations, desktopConfig, codeConfig }, null, 2));
      return;
    }

    showBanner();

    const spinner = ora('Analyzing project files...').start();

    // Small delay for visual effect
    await new Promise(r => setTimeout(r, 600));

    const stack = scanDirectory(projectDir);

    if (stack.length === 0) {
      spinner.stop();
      showEmpty();
      return;
    }

    const recommendations = getRecommendations(stack);
    spinner.succeed(`Found ${stack.length} technologies and ${recommendations.length} MCP servers`);

    showDetectedStack(stack);
    showRecommendations(recommendations);

    const desktopConfig = generateDesktopConfig(recommendations, projectDir);
    const codeConfig = generateClaudeCodeConfig(recommendations);

    showConfig('Config for Claude Desktop (claude_desktop_config.json)', desktopConfig);
    showConfig('Config for Claude Code (.claude/settings.json)', codeConfig);

    if (options.apply) {
      const applySpinner = ora('Writing configs...').start();
      try {
        const desktopPath = applyDesktopConfig(recommendations, projectDir);
        const codePath = applyClaudeCodeConfig(recommendations, projectDir);
        applySpinner.succeed('Configs written!');
        showApplyResult(desktopPath, codePath);
      } catch (err) {
        applySpinner.fail('Failed to write configs: ' + err.message);
      }
    } else {
      showApplyHint();
    }
  });

program.parse();
