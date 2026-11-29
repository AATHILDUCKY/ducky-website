import { z } from 'zod';
import { validHomeHref } from './homepage-schema';
export const workSchema = z
  .object({
    id: z.uuid(),
    title: z.string().trim().min(2, 'Enter a project title.').max(180),
    category: z.string().trim().min(1, 'Choose or enter a category.').max(100),
    description: z.string().trim().max(4000),
    outcome: z.string().trim().max(2000),
    skills: z.array(z.string().trim().min(1).max(80)).max(16),
    links: z
      .array(
        z.object({
          label: z.string().trim().min(1).max(100),
          url: z
            .string()
            .trim()
            .max(2000)
            .refine(
              (value) =>
                validHomeHref(value) &&
                !value.startsWith('mailto:') &&
                !value.startsWith('tel:') &&
                !value.startsWith('#'),
              'Use a /page or https:// project link.',
            ),
        }),
      )
      .max(8),
    status: z.enum(['draft', 'published']),
    position: z.number().int().min(0).max(10000),
    assets: z.array(z.object({ id: z.uuid(), alt: z.string().trim().max(300) })).max(12),
    revision: z.string().max(100),
  })
  .superRefine((data, ctx) => {
    if (data.status === 'published' && data.description.length < 10)
      ctx.addIssue({
        code: 'custom',
        path: ['description'],
        message: 'Add a short project description before publishing.',
      });
    if (data.status === 'published' && data.title === 'Untitled project')
      ctx.addIssue({
        code: 'custom',
        path: ['title'],
        message: 'Give your project a title before publishing.',
      });
  });
export function parseByteRange(
  value: string | null,
  size: number,
): { start: number; end: number } | null | 'invalid' {
  if (!value) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1] && !match[2])) return 'invalid';
  const suffix = !match[1];
  const start = suffix ? Math.max(0, size - Number(match[2])) : Number(match[1]);
  const end = suffix || !match[2] ? size - 1 : Math.min(size - 1, Number(match[2]));
  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start < 0 ||
    start >= size ||
    end < start
  )
    return 'invalid';
  return { start, end };
}
export const MAX_WORK_VIDEO_BYTES = 50 * 1024 * 1024;
export function videoMime(bytes: Buffer): 'video/mp4' | 'video/webm' | null {
  if (
    bytes.length >= 16 &&
    bytes.toString('ascii', 4, 8) === 'ftyp' &&
    bytes.readUInt32BE(0) >= 16 &&
    bytes.readUInt32BE(0) <= bytes.length
  ) {
    const brands = bytes.subarray(8, Math.min(bytes.readUInt32BE(0), 128)).toString('ascii');
    if (/isom|iso2|mp41|mp42|avc1|M4V |dash/.test(brands)) return 'video/mp4';
  }
  if (
    bytes.length >= 16 &&
    bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) &&
    bytes.subarray(0, 4096).includes(Buffer.from('webm'))
  )
    return 'video/webm';
  return null;
}
