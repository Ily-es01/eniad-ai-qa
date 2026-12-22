import { z } from 'zod';

export const ALLOWED_ACTIONS = [
  'navigate',
  'click',
  'fill',
  'select',
  'upload',
  'wait_for_url',
  'assert_visible',
  'assert_hidden',
  'assert_text',
  'assert_url',
  'assert_disabled',
  'assert_enabled',
  'assert_count',
  'screenshot',
];

export const ALLOWED_ROLES = [
  'ANONYMOUS',
  'SCOLARITE',
  'DIRECTION',
  'COORDONNATEUR',
  'ENSEIGNANT',
  'ETUDIANT',
];

const selectorField = z.string().min(1).max(200);

export const stepSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('navigate'),
    target: z.string().min(1).max(200),
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('click'),
    selector: selectorField,
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('fill'),
    selector: selectorField,
    value: z.string().max(500),
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('select'),
    selector: selectorField,
    value: z.string().max(200),
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('upload'),
    selector: selectorField,
    fixture: z.string().regex(/^[a-zA-Z0-9._-]+$/, 'Invalid fixture filename'),
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('wait_for_url'),
    target: z.string().min(1).max(200),
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('assert_visible'),
    selector: selectorField,
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('assert_hidden'),
    selector: selectorField,
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('assert_text'),
    selector: selectorField,
    expected: z.string().min(1).max(500),
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('assert_url'),
    target: z.string().min(1).max(200),
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('assert_disabled'),
    selector: selectorField,
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('assert_enabled'),
    selector: selectorField,
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('assert_count'),
    selector: selectorField,
    min: z.number().int().min(0).optional(),
    exact: z.number().int().min(0).optional(),
    description: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal('screenshot'),
    name: z.string().regex(/^[a-zA-Z0-9._-]+$/, 'Invalid screenshot name'),
    description: z.string().max(300).optional(),
  }),
]);

export const testPlanSchema = z.object({
  id: z.string().min(2).max(80).optional(),
  name: z.string().min(3).max(160),
  description: z.string().min(5).max(600),
  module: z.string().min(2).max(80),
  role: z.enum(ALLOWED_ROLES),
  authentication: z.boolean(),
  dataMode: z.enum(['mock', 'live']).default('mock'),
  steps: z.array(stepSchema).min(1).max(30),
});
