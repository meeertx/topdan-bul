const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { execFileSync } = require('node:child_process');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(__dirname, '.dist');

try {
  fs.rmSync(distDir, { recursive: true, force: true });

  const tscBin = path.join(
    rootDir,
    'node_modules',
    'typescript',
    'bin',
    'tsc'
  );

  execFileSync(process.execPath, [tscBin, '-p', path.join(__dirname, 'tsconfig.test.json')], {
    cwd: rootDir,
    stdio: 'inherit',
  });

  const originalResolve = Module._resolveFilename;
  Module._resolveFilename = function patchedResolve(request, parent, isMain, options) {
    if (request.startsWith('@/')) {
      const mapped = path.join(distDir, request.slice(2));
      return originalResolve.call(this, mapped, parent, isMain, options);
    }
    return originalResolve.call(this, request, parent, isMain, options);
  };

  require(path.join(distDir, 'tests', 'unit.test.js'));
} finally {
  fs.rmSync(distDir, { recursive: true, force: true });
}
