'use client';

import React, { useCallback, useState } from 'react';
import { z } from 'zod';
import { BuilderSchema, FIELD_LIMITS, useBuilderStore, type BuilderState } from '@/lib/store/builderStore';
import { FormField } from './FormField';

type FieldKey = keyof typeof FIELD_LIMITS;

const FIELDS: Array<{ key: FieldKey; label: string; placeholder: string; required?: boolean; number: string }> = [
  { key: 'name', number: '02', label: 'Your name', placeholder: 'Your name', required: true },
  { key: 'role', number: '03', label: 'Builder Tag', placeholder: 'Builder Tag', required: true },
  { key: 'github', number: '04', label: 'GitHub username', placeholder: 'github username' },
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
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="border-y-2 border-brand-primary py-4">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-pink">
          02-04 / Your details
        </p>
        <h2 className="mt-2 font-heading text-[clamp(3rem,8vw,5.8rem)] font-bold uppercase leading-[0.75] text-brand-primary">
          Your details
        </h2>
        <p className="mt-4 max-w-md font-mono text-sm leading-relaxed text-brand-black/65">
          These fields print onto the pass and shape the public identity page.
        </p>
      </div>

      <div className="space-y-5">
        {FIELDS.map((f) => (
          <FormField
            key={f.key}
            id={f.key}
            number={f.number}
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
