import { randomUUID } from 'node:crypto';

/** Unique per call, so parallel tests never share data. The prefix marks the data as ours. */
export function unique(): string {
  return `pwt-${randomUUID().slice(0, 8)}`;
}
