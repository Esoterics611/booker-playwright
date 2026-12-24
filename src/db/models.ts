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

const contactCase = z.strictObject({
  name: z.string(),
  field: z.enum(['name', 'email', 'phone', 'subject', 'description']),
  value: z.string(),
  errors: z.array(z.string()).min(1),
  tags,
});

export const dataFile = z.strictObject({
  bookingCases: z.record(id, bookingCase),
  contactCases: z.record(id, contactCase),
});

export type BookingCase = z.infer<typeof bookingCase>;
