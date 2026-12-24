import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Row ids are kebab-case');
const tags = z.array(z.enum(['@smoke', '@regression']));

const bookingCase = z
  .strictObject({
    name: z.string(),
    remove: z.enum(['firstname', 'lastname']).optional(),
    nights: z.int().optional(),
    status: z.int(),
    errors: z.array(z.string()),
    tags,
  })
  .refine(({ remove, nights }) => (remove === undefined) !== (nights === undefined), {
    error: 'Set exactly one of: remove, nights',
  });

export const dataFile = z.strictObject({
  bookingCases: z.record(id, bookingCase),
});

export type BookingCase = z.infer<typeof bookingCase>;
