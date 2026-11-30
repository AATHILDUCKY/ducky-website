import { z } from 'zod';
import { normalizeLabel, uniqueLabels } from './labels.mjs';
export const labelSchema = (max: number) =>
  z.string().transform(normalizeLabel).pipe(z.string().min(1).max(max));
export const labelListSchema = (maxLength: number, maxCount: number) =>
  z.array(labelSchema(maxLength)).transform(uniqueLabels).pipe(z.array(z.string()).max(maxCount));
