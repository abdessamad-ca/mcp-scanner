const path = require('path');
const fs = require('fs');
const os = require('os');
const { scanDirectory } = require('../src/scanner');
const { getRecommendations } = require('../src/recommender');
const { generateDesktopConfig, generateClaudeCodeConfig } = require('../src/config-generator');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  \u2705 ${message}`);
    passed++;
  } else {
    console.log(`  \u274C ${message}`);
    failed++;
  }
}

// Create a temp project to scan
const tmpDir = path.join(os.tmpdir(), 'mcp-scanner-test-' + Date.now());
fs.mkdirSync(tmpDir, { recursive: true });

console.log('\n--- Scanner Tests ---\n');

// Test 1: Empty directory
const emptyResult = scanDirectory(tmpDir);
assert(emptyResult.length === 0, 'Empty dir returns no stack');

// Test 2: Node.js project
fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify({
  dependencies: { express: '^4.0.0', pg: '^8.0.0' },
  devDependencies: { eslint: '^8.0.0', typescript: '^5.0.0' },
}));
fs.writeFileSync(path.join(tmpDir, 'tsconfig.json'), '{}');
fs.mkdirSync(path.join(tmpDir, '.git'), { recursive: true });

const nodeResult = scanDirectory(tmpDir);
assert(nodeResult.some(t => t.name === 'Node.js'), 'Detects Node.js');
assert(nodeResult.some(t => t.name === 'TypeScript'), 'Detects TypeScript');
assert(nodeResult.some(t => t.name === 'Express'), 'Detects Express');
assert(nodeResult.some(t => t.name === 'PostgreSQL'), 'Detects PostgreSQL via pg dep');
assert(nodeResult.some(t => t.name === 'Git'), 'Detects Git');
assert(nodeResult.some(t => t.name === 'ESLint'), 'Detects ESLint');

console.log('\n--- Recommender Tests ---\n');

// Test 3: Recommendations
const recs = getRecommendations(nodeResult);
assert(recs.length > 0, 'Returns recommendations');
assert(recs.some(r => r.package.includes('github')), 'Recommends GitHub server');
assert(recs.some(r => r.package.includes('postgres')), 'Recommends PostgreSQL server');
assert(recs.some(r => r.package.includes('memory')), 'Includes universal memory server');
assert(recs.some(r => r.package.includes('fetch')), 'Includes universal fetch server');

// Test: No duplicate packages
const packages = recs.map(r => r.package);
const uniquePackages = [...new Set(packages)];
assert(packages.length === uniquePackages.length, 'No duplicate packages');

console.log('\n--- Config Generator Tests ---\n');

// Test 4: Desktop config
const desktopConfig = generateDesktopConfig(recs, tmpDir);
assert(desktopConfig.mcpServers !== undefined, 'Desktop config has mcpServers');
assert(Object.keys(desktopConfig.mcpServers).length > 0, 'Desktop config has entries');

// Test 5: Claude Code config
const codeConfig = generateClaudeCodeConfig(recs);
assert(codeConfig.mcpServers !== undefined, 'Code config has mcpServers');
assert(Object.keys(codeConfig.mcpServers).length > 0, 'Code config has entries');

// Cleanup
fs.rmSync(tmpDir, { recursive: true, force: true });

console.log(`\n--- Results: ${passed} passed, ${failed} failed ---\n`);
process.exit(failed > 0 ? 1 : 0);
