// Bundles the compiled framework (dist/) and the latest test reports (reports/)
// into artifacts/ so a single file can be shared or archived.
// Uses the system `tar` (bundled with Windows 10+, macOS and Linux).
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const sources = ['dist', 'reports'].filter((p) => fs.existsSync(path.join(root, p)));
if (sources.length === 0) {
  console.error('Nothing to package: run "npm run build" and "npm test" first.');
  process.exit(1);
}

fs.mkdirSync(path.join(root, 'artifacts'), { recursive: true });
const out = path.join('artifacts', 'build-artifacts.tar.gz');
execFileSync('tar', ['-czf', out, ...sources], { cwd: root, stdio: 'inherit' });
console.log(`Packaged ${sources.join(', ')} -> ${out}`);
