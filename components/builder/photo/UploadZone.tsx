'use client';

import React, { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { blobRegistry } from '@/lib/canvas';
import { correctImageOrientation } from '@/lib/utils/imageOrientation';
import { PillButton } from '@/components/ui/PillButton';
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

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file || !file.type.startsWith('image/')) return;
      const corrected = await correctImageOrientation(file);
      const url = blobRegistry.register(PHOTO_BLOB_ID, corrected);
      onUpload(url);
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
    onRemove();
  }, [onRemove]);

  if (photoUrl) {
    return (
      <div className="flex items-center gap-4 rounded-xl bg-brand-primary/5 p-4">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-brand-primary">
          <img src={photoUrl} alt="Uploaded photo" className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-1 flex-wrap gap-2">
          <PillButton size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
            Replace
          </PillButton>
          <PillButton size="sm" variant="outline" onClick={handleRemove} className="border-brand-black/20 text-brand-black/60 hover:border-brand-pink hover:bg-brand-pink hover:text-brand-white">
            Delete
          </PillButton>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    );
  }

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label="Upload a photo — click, or drag and drop an image file"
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
      animate={{ scale: isDragging ? 1.02 : 1 }}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent',
        isDragging ? 'border-brand-pink bg-brand-pink/5' : 'border-brand-primary/20 bg-brand-primary/5'
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary/50">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </div>
      <div>
        <p className="font-heading text-lg font-bold uppercase text-brand-primary">Drop a photo</p>
        <p className="text-sm opacity-70">or click to browse your device</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </motion.div>
  );
}
