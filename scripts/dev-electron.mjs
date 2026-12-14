import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const server = spawn(npm, ['run', 'dev'], { stdio: 'inherit', env: process.env, shell: process.platform === 'win32' });
let electron;
let stopping = false;

async function waitForServer() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch('http://127.0.0.1:3000');
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error('Vite did not start on http://127.0.0.1:3000');
}

function stop() {
  if (stopping) return;
  stopping = true;
  if (electron) electron.kill();
  server.kill();
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

try {
  await waitForServer();
  const electronBin = process.platform === 'win32' ? 'node_modules/.bin/electron.cmd' : 'node_modules/.bin/electron';
  electron = spawn(electronBin, ['electron/main.cjs'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: { ...process.env, CADENCE_DEV_SERVER: 'http://127.0.0.1:3000' },
  });
  electron.on('exit', code => {
    stop();
    process.exitCode = code || 0;
  });
} catch (error) {
  console.error(error);
  stop();
  process.exitCode = 1;
}
