'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface FormFieldProps {
  id: string;
  number: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  placeholder?: string;
  error?: string;
  required?: boolean;
}

export function FormField({ id, number, label, value, onChange, maxLength, placeholder, error, required }: FormFieldProps) {
  const count = value.length;
  const nearLimit = count >= maxLength * 0.9;

  return (
    <div className="group border-t-2 border-brand-primary pt-4">
      <div className="flex items-start gap-4">
        <span className="font-heading text-4xl font-bold leading-none text-brand-pink" aria-hidden="true">
          {number}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <label
              htmlFor={id}
              className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-brand-primary transition-colors duration-200 group-focus-within:text-brand-pink"
            >
              {label}
              {required && <span className="text-brand-pink"> *</span>}
            </label>
            <span
              className={cn(
                'font-mono text-[11px] tabular-nums transition-colors duration-200',
                nearLimit ? 'text-brand-pink' : 'text-brand-black/35'
              )}
              aria-hidden
            >
              {count}/{maxLength}
            </span>
          </div>
          <input
            id={id}
            type="text"
            value={value}
            maxLength={maxLength}
            placeholder={placeholder}
            required={required}
            autoComplete={id === 'name' ? 'name' : id === 'github' ? 'username' : undefined}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            className={cn(
              'mt-3 w-full rounded-none border-0 border-b-2 bg-transparent px-0 pb-3 pt-1 font-mono text-lg font-semibold text-brand-black outline-none transition-colors duration-200 placeholder:text-brand-black/28',
              'focus:border-brand-pink focus:ring-0',
              error ? 'border-brand-pink' : 'border-brand-primary'
            )}
          />
          {error && (
            <p id={`${id}-error`} className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.08em] text-brand-pink">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
