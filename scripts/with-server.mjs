import { spawn } from 'node:child_process';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function respondsOn(url) {
  try {
    return (await fetch(url, { signal: AbortSignal.timeout(2000) })).status;
  } catch {
    return null; // connection refused, timeout, ...
  }
}

/**
 * Serve the repo root with http-server on `port`, run `fn(baseUrl)`, and always stop the server afterwards
 * (including on Ctrl-C / SIGTERM). Refuses to run if something already listens on the port, so a script never
 * talks to a server it did not start.
 * `detached` (own process group) and the negative-pid kill are POSIX/WSL only: they let one signal stop
 * both the `npx` wrapper and the http-server it spawns.
 */
export async function withServer(port, fn) {
  const baseUrl = `http://localhost:${port}`;
  const probe = `${baseUrl}/index.html`;

  if ((await respondsOn(probe)) !== null) throw new Error(`port ${port} is already in use (a stale server?)`);

  const child = spawn('npx', ['http-server', '.', '-p', String(port), '-c-1', '--silent'], {
    stdio: ['ignore', 'ignore', 'pipe'],
    detached: true,
  });
  let stderr = '';
  let exited = false;
  let spawnError = null;
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  child.on('error', (err) => { spawnError = err; exited = true; });
  const exitedPromise = new Promise((resolve) => child.on('exit', () => { exited = true; resolve(); }));

  const killGroup = () => { try { process.kill(-child.pid, 'SIGTERM'); } catch { /* already gone */ } };
  const onSigint = () => { killGroup(); process.exit(130); };
  const onSigterm = () => { killGroup(); process.exit(143); };
  process.on('SIGINT', onSigint);
  process.on('SIGTERM', onSigterm);

  try {
    const deadline = Date.now() + 15_000;
    for (;;) {
      if (exited) throw new Error(`http-server exited before it was ready: ${spawnError ?? stderr.trim() ?? '(no output)'}`);
      if ((await respondsOn(probe)) === 200 && !exited) break;
      if (Date.now() > deadline) throw new Error(`http-server on port ${port} was not ready after 15 s`);
      await sleep(100);
    }
    return await fn(baseUrl);
  } finally {
    killGroup();
    process.off('SIGINT', onSigint);
    process.off('SIGTERM', onSigterm);
    await Promise.race([exitedPromise, sleep(2000)]); // let the port free up before returning
  }
}
