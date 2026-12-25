// Runs the Node API (port 3001) and the Vite dev server (port 5173) together.
import { spawn } from 'node:child_process';

const run = (args) => spawn(process.execPath, args, { stdio: 'inherit' });
const api = run(['backend/index.js']);
const web = run(['node_modules/vite/bin/vite.js']);
const stop = () => { api.kill(); web.kill(); process.exit(); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
api.on('exit', stop);
web.on('exit', stop);
