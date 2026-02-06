const fs = require('fs');
const path = require('path');

const DETECTORS = [
  { name: 'Node.js', file: 'package.json', icon: '\u{1F7E2}' },
  { name: 'TypeScript', file: 'tsconfig.json', icon: '\u{1F535}' },
  { name: 'React', check: dir => hasPackageDep(dir, 'react'), icon: '\u{269B}\u{FE0F}' },
  { name: 'Next.js', check: dir => fileExists(dir, 'next.config.js') || fileExists(dir, 'next.config.mjs') || fileExists(dir, 'next.config.ts') || hasPackageDep(dir, 'next'), icon: '\u{25B6}\u{FE0F}' },
  { name: 'Vue.js', check: dir => fileExists(dir, 'vue.config.js') || hasPackageDep(dir, 'vue'), icon: '\u{1F49A}' },
  { name: 'Angular', check: dir => fileExists(dir, 'angular.json') || hasPackageDep(dir, '@angular/core'), icon: '\u{1F534}' },
  { name: 'Svelte', check: dir => fileExists(dir, 'svelte.config.js') || hasPackageDep(dir, 'svelte'), icon: '\u{1F525}' },
  { name: 'Express', check: dir => hasPackageDep(dir, 'express'), icon: '\u{1F680}' },
  { name: 'Fastify', check: dir => hasPackageDep(dir, 'fastify'), icon: '\u{26A1}' },
  { name: 'Python', check: dir => fileExists(dir, 'requirements.txt') || fileExists(dir, 'pyproject.toml') || fileExists(dir, 'setup.py') || fileExists(dir, 'Pipfile'), icon: '\u{1F40D}' },
  { name: 'FastAPI', check: dir => fileHasContent(dir, 'requirements.txt', 'fastapi'), icon: '\u{26A1}' },
  { name: 'Django', check: dir => fileExists(dir, 'manage.py') || fileHasContent(dir, 'requirements.txt', 'django'), icon: '\u{1F3AF}' },
  { name: 'Flask', check: dir => fileHasContent(dir, 'requirements.txt', 'flask'), icon: '\u{1F3FA}' },
  { name: 'Rust', file: 'Cargo.toml', icon: '\u{1F980}' },
  { name: 'Go', file: 'go.mod', icon: '\u{1F439}' },
  { name: 'Docker', check: dir => fileExists(dir, 'Dockerfile') || fileExists(dir, 'docker-compose.yml') || fileExists(dir, 'docker-compose.yaml') || fileExists(dir, 'compose.yml'), icon: '\u{1F433}' },
  { name: 'PostgreSQL', check: dir => hasPackageDep(dir, 'pg') || hasPackageDep(dir, 'postgres') || fileHasContent(dir, 'docker-compose.yml', 'postgres') || fileHasContent(dir, 'docker-compose.yaml', 'postgres') || envHasContent(dir, 'POSTGRES') || prismaUsesProvider(dir, 'postgresql'), icon: '\u{1F418}' },
  { name: 'MongoDB', check: dir => hasPackageDep(dir, 'mongoose') || hasPackageDep(dir, 'mongodb') || fileHasContent(dir, 'docker-compose.yml', 'mongo') || envHasContent(dir, 'MONGO'), icon: '\u{1F343}' },
  { name: 'Redis', check: dir => hasPackageDep(dir, 'redis') || hasPackageDep(dir, 'ioredis') || fileHasContent(dir, 'docker-compose.yml', 'redis') || envHasContent(dir, 'REDIS'), icon: '\u{1F7E5}' },
  { name: 'SQLite', check: dir => hasPackageDep(dir, 'better-sqlite3') || hasPackageDep(dir, 'sqlite3') || prismaUsesProvider(dir, 'sqlite'), icon: '\u{1F4BE}' },
  { name: 'Prisma', check: dir => dirExists(dir, 'prisma') || hasPackageDep(dir, 'prisma') || hasPackageDep(dir, '@prisma/client'), icon: '\u{25B3}' },
  { name: 'GitHub Actions', check: dir => dirExists(dir, '.github/workflows') || dirExists(dir, '.github'), icon: '\u{1F4A1}' },
  { name: 'Git', check: dir => dirExists(dir, '.git'), icon: '\u{1F500}' },
  { name: 'Puppeteer', check: dir => hasPackageDep(dir, 'puppeteer') || hasPackageDep(dir, 'puppeteer-core'), icon: '\u{1F3AD}' },
  { name: 'Playwright', check: dir => hasPackageDep(dir, 'playwright') || hasPackageDep(dir, '@playwright/test'), icon: '\u{1F3AD}' },
  { name: 'Stripe', check: dir => hasPackageDep(dir, 'stripe') || envHasContent(dir, 'STRIPE'), icon: '\u{1F4B3}' },
  { name: 'Supabase', check: dir => hasPackageDep(dir, '@supabase/supabase-js') || envHasContent(dir, 'SUPABASE'), icon: '\u{26A1}' },
  { name: 'Firebase', check: dir => hasPackageDep(dir, 'firebase') || hasPackageDep(dir, 'firebase-admin') || fileExists(dir, 'firebase.json'), icon: '\u{1F525}' },
  { name: 'AWS', check: dir => hasPackageDep(dir, 'aws-sdk') || hasPackageDep(dir, '@aws-sdk/client-s3') || envHasContent(dir, 'AWS_'), icon: '\u{2601}\u{FE0F}' },
  { name: 'Vercel', check: dir => fileExists(dir, 'vercel.json') || hasPackageDep(dir, 'vercel'), icon: '\u{25B2}' },
  { name: 'Sentry', check: dir => hasPackageDep(dir, '@sentry/node') || hasPackageDep(dir, '@sentry/react') || envHasContent(dir, 'SENTRY'), icon: '\u{1F41B}' },
  { name: 'ESLint', check: dir => fileExists(dir, '.eslintrc.js') || fileExists(dir, '.eslintrc.json') || fileExists(dir, 'eslint.config.js') || hasPackageDep(dir, 'eslint'), icon: '\u{1F9F9}' },
  { name: 'Slack', check: dir => hasPackageDep(dir, '@slack/web-api') || hasPackageDep(dir, '@slack/bolt') || envHasContent(dir, 'SLACK'), icon: '\u{1F4AC}' },
];

function fileExists(dir, filename) {
  return fs.existsSync(path.join(dir, filename));
}

function dirExists(dir, dirname) {
  const fullPath = path.join(dir, dirname);
  return fs.existsSync(fullPath) && fs.statSync(fullPath).isDirectory();
}

function readFileSafe(dir, filename) {
  try {
    return fs.readFileSync(path.join(dir, filename), 'utf8');
  } catch {
    return '';
  }
}

function hasPackageDep(dir, dep) {
  const content = readFileSafe(dir, 'package.json');
  if (!content) return false;
  try {
    const pkg = JSON.parse(content);
    const allDeps = {
      ...(pkg.dependencies || {}),
      ...(pkg.devDependencies || {}),
    };
    return dep in allDeps;
  } catch {
    return false;
  }
}

function fileHasContent(dir, filename, search) {
  const content = readFileSafe(dir, filename).toLowerCase();
  return content.includes(search.toLowerCase());
}

function envHasContent(dir, search) {
  const envContent = readFileSafe(dir, '.env') + readFileSafe(dir, '.env.local') + readFileSafe(dir, '.env.example');
  return envContent.toUpperCase().includes(search.toUpperCase());
}

function prismaUsesProvider(dir, provider) {
  const schema = readFileSafe(dir, path.join('prisma', 'schema.prisma'));
  return schema.toLowerCase().includes(provider.toLowerCase());
}

function scanDirectory(dir) {
  const detected = [];
  for (const detector of DETECTORS) {
    let found = false;
    if (detector.file) {
      found = fileExists(dir, detector.file);
    } else if (detector.check) {
      found = detector.check(dir);
    }
    if (found) {
      let source = '';
      if (detector.file) {
        source = detector.file;
      } else {
        source = 'detected in project';
      }
      detected.push({ name: detector.name, icon: detector.icon, source });
    }
  }
  return detected;
}

module.exports = { scanDirectory };
