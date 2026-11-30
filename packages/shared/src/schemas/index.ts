import { z } from 'zod';
import {
  DEFAULT_FEED_LIMIT,
  MAX_AGE,
  MAX_BIO_LENGTH,
  MAX_FEED_LIMIT,
  MAX_INTERESTS,
  MAX_MESSAGE_LENGTH,
  MIN_AGE,
  REPORT_REASONS,
} from '../constants';

export const swipeActionSchema = z.enum(['LIKE', 'PASS']);

export const swipeRequestSchema = z.object({
  targetProfileId: z
    .string({ required_error: 'targetProfileId is required' })
    .trim()
    .min(1, 'targetProfileId must not be empty')
    .max(128, 'targetProfileId is too long'),
  action: swipeActionSchema,
});

const interestsQuerySchema = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    const items = (Array.isArray(value) ? value : value.split(','))
      .map((item) => item.trim())
      .filter(Boolean);
    return items.length > 0 ? items : undefined;
  });

export const feedQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(MAX_FEED_LIMIT).default(DEFAULT_FEED_LIMIT),
    minAge: z.coerce.number().int().min(MIN_AGE).max(MAX_AGE).optional(),
    maxAge: z.coerce.number().int().min(MIN_AGE).max(MAX_AGE).optional(),
    city: z
      .string()
      .trim()
      .max(80)
      .optional()
      .transform((value) => (value ? value : undefined)),
    interests: interestsQuerySchema,
  })
  .refine(
    (value) =>
      value.minAge === undefined || value.maxAge === undefined || value.minAge <= value.maxAge,
    {
      message: 'minAge must not be greater than maxAge',
      path: ['minAge'],
    },
  );

export const profileIdParamSchema = z.object({
  id: z
    .string({ required_error: 'Profile ID is required' })
    .trim()
    .min(1, 'Profile ID must not be empty')
    .max(128, 'Profile ID is too long'),
});

export const sendMessageSchema = z.object({
  body: z
    .string({ required_error: 'Message body is required' })
    .trim()
    .min(1, 'Message must not be empty')
    .max(MAX_MESSAGE_LENGTH, `Message must be at most ${MAX_MESSAGE_LENGTH} characters`),
});

export const reportRequestSchema = z.object({
  reason: z.enum(REPORT_REASONS),
  details: z
    .string()
    .trim()
    .max(500, 'Details must be at most 500 characters')
    .optional()
    .transform((value) => (value ? value : undefined)),
});

const photoSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((value) => value.startsWith('/') || /^https:\/\//i.test(value), {
    message: 'Photo must be a site path (/...) or an https:// URL',
  });

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1, 'Name must not be empty').max(60),
    age: z.coerce.number().int().min(MIN_AGE).max(MAX_AGE),
    bio: z.string().trim().min(1, 'Bio must not be empty').max(MAX_BIO_LENGTH),
    city: z.string().trim().max(80).nullable(),
    college: z.string().trim().max(120).nullable(),
    interests: z.array(z.string().trim().min(1).max(30)).max(MAX_INTERESTS),
    photo: photoSchema,
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one field to update',
  });

export type SwipeRequestInput = z.infer<typeof swipeRequestSchema>;
export type FeedQueryInput = z.infer<typeof feedQuerySchema>;
export type ProfileIdParamInput = z.infer<typeof profileIdParamSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type ReportRequestInput = z.infer<typeof reportRequestSchema>;
export type UpdateProfileBody = z.infer<typeof updateProfileSchema>;
