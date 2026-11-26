import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const characters = JSON.parse(readFileSync(resolve(here, '../data/characters.json'), 'utf8'));

export function getCharacters() {
  return characters;
}

export function getCharacter(id) {
  return characters.find((character) => character.id === id);
}
