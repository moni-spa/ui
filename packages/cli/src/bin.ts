#!/usr/bin/env node
import { runCli } from './index.ts';

const result = await runCli(process.argv.slice(2), process.cwd());
for (const line of result.stdout) process.stdout.write(`${line}\n`);
for (const line of result.stderr) process.stderr.write(`${line}\n`);
process.exit(result.exitCode);
