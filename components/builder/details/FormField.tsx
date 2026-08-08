'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface FormFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  placeholder?: string;
  error?: string;
  required?: boolean;
}

export function FormField({ id, label, value, onChange, maxLength, placeholder, error, required }: FormFieldProps) {
  const count = value.length;
  const nearLimit = count >= maxLength * 0.9;

  return (
    <div className="group space-y-1">
      <div className="flex items-baseline justify-between">
        <label
          htmlFor={id}
          className="text-xs font-bold uppercase tracking-wider text-brand-black/70 transition-colors duration-200 group-focus-within:text-brand-primary"
        >
          {label}
          {required && <span className="text-brand-pink"> *</span>}
        </label>
        <span
          className={cn(
            'font-mono text-[11px] tabular-nums transition-colors duration-200',
            nearLimit ? 'text-brand-pink' : 'text-brand-black/30'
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
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          'w-full rounded-sm border-2 bg-transparent px-4 py-3 font-mono text-base outline-none transition-colors duration-200',
          'focus:border-brand-accent focus:ring-2 focus:ring-brand-accent',
          error ? 'border-brand-pink' : 'border-brand-primary'
        )}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs font-bold text-brand-pink">
          {error}
        </p>
      )}
    </div>
  );
}
