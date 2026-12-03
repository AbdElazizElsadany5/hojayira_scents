const { spawn } = require('child_process');
const path = require('path');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

function launch(name, colorCode, command, args, cwd) {
  const proc = spawn(command, args, {
    cwd,
    shell: isWin,
    stdio: ['inherit', 'pipe', 'pipe'],
  });

  const prefix = `\x1b[${colorCode}m[${name}]\x1b[0m`;

  proc.stdout.on('data', (data) => {
    data
      .toString()
      .split(/\r?\n/)
      .filter(Boolean)
      .forEach((line) => console.log(`${prefix} ${line}`));
  });

  proc.stderr.on('data', (data) => {
    data
      .toString()
      .split(/\r?\n/)
      .filter(Boolean)
      .forEach((line) => console.error(`${prefix} ${line}`));
  });

  proc.on('close', (code) => {
    console.log(`${prefix} exited with code ${code}`);
  });

  return proc;
}

console.log('\x1b[35m===================================================\x1b[0m');
console.log('\x1b[35m  Starting Hojayira Scents (Backend + Frontend)    \x1b[0m');
console.log('\x1b[35m===================================================\x1b[0m');

const backend = launch('BACKEND ', '36', 'node', ['--watch', 'server.js'], path.join(__dirname, 'backend'));
const frontend = launch('FRONTEND', '32', npmCmd, ['run', 'dev'], path.join(__dirname, 'frontend'));

const shutdown = () => {
  backend.kill();
  frontend.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
