import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'zod';
import { dataFile } from './models';

const path = 'db/data.yaml';
const result = dataFile.safeParse(parse(readFileSync(path, 'utf8')));
if (!result.success) {
  throw new Error(`${path} is not valid:\n${z.prettifyError(result.error)}`);
}

export const data = result.data;
