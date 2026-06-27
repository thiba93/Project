const { spawn } = require('child_process');

const builderCli = require.resolve('electron-builder/cli.js');
const env = { ...process.env };

delete env.ELECTRON_RUN_AS_NODE;

if (!env.CSC_IDENTITY_AUTO_DISCOVERY) {
  env.CSC_IDENTITY_AUTO_DISCOVERY = 'false';
}

const child = spawn(process.execPath, [builderCli, ...process.argv.slice(2)], {
  cwd: process.cwd(),
  env,
  stdio: 'inherit'
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
