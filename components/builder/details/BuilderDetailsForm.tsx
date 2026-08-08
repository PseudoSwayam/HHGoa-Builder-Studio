'use client';

import React, { useCallback, useState } from 'react';
import { z } from 'zod';
import { BuilderSchema, FIELD_LIMITS, useBuilderStore, type BuilderState } from '@/lib/store/builderStore';
import { FormField } from './FormField';

type FieldKey = keyof typeof FIELD_LIMITS;

const FIELDS: Array<{ key: FieldKey; label: string; placeholder: string; required?: boolean }> = [
  { key: 'name', label: 'Name', placeholder: 'e.g. Swayam', required: true },
  { key: 'role', label: 'Builder Tag', placeholder: 'e.g. Frontend Builder', required: true },
  { key: 'github', label: 'GitHub', placeholder: 'e.g. octocat' },
];

function fieldError(key: FieldKey, raw: string, required?: boolean): string | undefined {
  if (!required && raw === '') return undefined;
  const fieldSchema = BuilderSchema.shape[key] as z.ZodOptional<z.ZodString>;
  const result = fieldSchema.unwrap().safeParse(raw);
  return result.success ? undefined : result.error.issues[0]?.message;
}

export function isDetailsValid(data: BuilderState): boolean {
  return FIELDS.every((f) => !fieldError(f.key, data[f.key] ?? '', f.required));
}

export function BuilderDetailsForm() {
  const { data, updateData } = useBuilderStore();
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});

  const markTouched = useCallback((key: FieldKey) => setTouched((t) => ({ ...t, [key]: true })), []);

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4">
      <div className="space-y-2">
        <h2 className="font-heading text-3xl font-bold uppercase text-brand-primary">Your details</h2>
        <p className="text-sm opacity-70">This is what shows up on your Builder Card and share page.</p>
      </div>

      <div className="space-y-4">
        {FIELDS.map((f) => (
          <FormField
            key={f.key}
            id={f.key}
            label={f.label}
            value={data[f.key] ?? ''}
            maxLength={FIELD_LIMITS[f.key]}
            placeholder={f.placeholder}
            required={f.required}
            error={touched[f.key] ? fieldError(f.key, data[f.key] ?? '', f.required) : undefined}
            onChange={(value) => {
              markTouched(f.key);
              updateData({ [f.key]: value });
            }}
          />
        ))}
      </div>
    </div>
  );
}
