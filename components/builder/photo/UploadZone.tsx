'use client';

import React, { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { blobRegistry } from '@/lib/canvas';
import { correctImageOrientation } from '@/lib/utils/imageOrientation';
import { BuildActionButton } from '@/components/builder/BuildActionButton';
import { cn } from '@/lib/utils';

const PHOTO_BLOB_ID = 'builder-photo';

interface UploadZoneProps {
  photoUrl: string | null;
  onUpload: (url: string) => void;
  onRemove: () => void;
}

export function UploadZone({ photoUrl, onUpload, onRemove }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File | undefined) => {
      setError(null);
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        setError('Use a JPG, PNG, or WEBP image.');
        return;
      }

      try {
        const corrected = await correctImageOrientation(file);
        const url = blobRegistry.register(PHOTO_BLOB_ID, corrected);
        onUpload(url);
      } catch {
        setError('The photo could not be prepared. Try another image.');
      }
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      handleFile(e.dataTransfer.files?.[0]);
    },
    [handleFile]
  );

  const handleRemove = useCallback(() => {
    blobRegistry.revoke(PHOTO_BLOB_ID);
    setError(null);
    onRemove();
  }, [onRemove]);

  if (photoUrl) {
    return (
      <div className="border-2 border-brand-primary bg-brand-primary p-4 text-brand-offwhite shadow-paper-md">
        <div className="grid grid-cols-[96px_1fr] gap-4 sm:grid-cols-[120px_1fr]">
          <div className="aspect-square overflow-hidden border-2 border-brand-accent bg-brand-black">
            <img src={photoUrl} alt="Uploaded photo" className="h-full w-full object-cover" />
          </div>
          <div className="flex min-w-0 flex-col justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-accent">
                Photo selected
              </p>
              <p className="mt-2 font-mono text-sm leading-relaxed text-brand-offwhite/72">
                Your photo is now feeding the live Builder Pass preview.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <BuildActionButton size="sm" tone="light" onClick={() => inputRef.current?.click()}>
                Change Photo
              </BuildActionButton>
              <button
                type="button"
                onClick={handleRemove}
                className="border-b-2 border-brand-pink pb-1 font-mono text-xs font-bold uppercase tracking-[0.14em] text-brand-offwhite/75 transition-colors hover:text-brand-pink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    );
  }

  return (
    <div>
      <motion.div
        role="button"
        tabIndex={0}
        aria-label="Upload a photo. Click, press Enter, or drag and drop an image file."
        aria-describedby={error ? 'photo-upload-error' : undefined}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        animate={{ y: isDragging ? -2 : 0 }}
        className={cn(
          'cursor-pointer border-2 border-dashed p-7 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 focus-visible:ring-offset-brand-offwhite',
          isDragging ? 'border-brand-pink bg-brand-pink/5' : 'border-brand-primary bg-brand-primary/[0.04]'
        )}
      >
        <p className="font-heading text-5xl font-bold uppercase leading-none text-brand-primary">Add Your Photo</p>
        <p className="mt-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-pink">
          JPG / PNG / WEBP
        </p>
        <p className="mx-auto mt-4 max-w-xs font-mono text-sm leading-relaxed text-brand-black/60">
          Drop an image here or click to browse your device.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </motion.div>
      {error && (
        <p id="photo-upload-error" className="mt-3 font-mono text-xs font-bold uppercase tracking-[0.08em] text-brand-pink">
          {error}
        </p>
      )}
    </div>
  );
}
