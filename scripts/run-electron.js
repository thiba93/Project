const { spawn } = require('child_process');
const electronPath = require('electron');

const args = process.argv.slice(2);
const env = { ...process.env };

delete env.ELECTRON_RUN_AS_NODE;

if (args.includes('--smoke')) {
  env.E2E_SMOKE = '1';
}

const child = spawn(electronPath, ['.'], {
  cwd: process.cwd(),
  env,
  stdio: 'inherit'
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
