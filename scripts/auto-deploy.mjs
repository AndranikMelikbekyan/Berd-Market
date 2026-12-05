
import chokidar from 'chokidar';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const git = 'C:\\Program Files\\Git\\cmd\\git.exe';

let timer;
let running = false;

async function deploy() {
  if (running) return;
  running = true;

  try {
    console.log('\nՓոփոխություններն ստուգվում են...');

await exec('cmd.exe', ['/d', '/s', '/c', 'npm.cmd run typecheck']);
    const { stdout } = await exec(git, ['status', '--porcelain']);

    if (!stdout.trim()) {
      console.log('Նոր փոփոխություններ չկան։');
      return;
    }

    await exec(git, ['add', '.']);
    await exec(git, ['commit', '-m', 'Automatic update']);
    await exec(git, ['push', 'origin', 'main']);

    console.log('Հաջողությամբ ուղարկվեց GitHub։ Vercel-ը կթարմացնի կայքը։');
  } catch (error) {
    console.error('Չհաջողվեց հրապարակել փոփոխությունները։');
    console.error(error.stderr || error.message);
  } finally {
    running = false;
  }
}

const watcher = chokidar.watch('.', {
  ignored: [
    /(^|[/\\])\./,
    'node_modules',
    'dist',
    '.git',
    'coverage',
  ],
  ignoreInitial: true,
  awaitWriteFinish: {
    stabilityThreshold: 1500,
    pollInterval: 100,
  },
});

watcher.on('all', () => {
  clearTimeout(timer);
  timer = setTimeout(deploy, 30000);
});

console.log('Ավտոմատ հրապարակումը միացված է։');
console.log('Փոփոխություններից 30 վայրկյան հետո կկատարվի ստուգում և հրապարակում։');
