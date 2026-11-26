import { copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, '../../src/database/characters.json');
const target = resolve(here, '../data/characters.json');

copyFileSync(source, target);
console.log(`Copiado ${source} -> ${target}`);
