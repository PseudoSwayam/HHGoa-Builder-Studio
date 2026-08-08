'use client';

import React, { useEffect, useState } from 'react';
import { GalleryCard, GalleryCardProps } from './GalleryCard';
import { PillButton } from '@/components/ui/PillButton';

export function GalleryGrid() {
  const [items, setItems] = useState<GalleryCardProps[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchCards = async (cursor?: string) => {
    try {
      const url = cursor ? `/api/radar?cursor=${cursor}` : '/api/radar';
      const res = await fetch(url);
      const data = await res.json();
      
      if (data.items) {
        if (cursor) {
          setItems(prev => [...prev, ...data.items]);
        } else {
          setItems(data.items);
        }
        setNextCursor(data.nextCursor);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="animate-pulse font-mono text-sm uppercase tracking-widest text-brand-primary">Loading Radar...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="font-mono text-sm uppercase text-brand-primary/60">No builders found yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items.map(item => (
          <GalleryCard key={item.slug} {...item} />
        ))}
      </div>
      
      {nextCursor && (
        <div className="flex justify-center">
          <PillButton 
            variant="outline" 
            onClick={() => {
              setLoadingMore(true);
              fetchCards(nextCursor);
            }}
            disabled={loadingMore}
          >
            {loadingMore ? 'Loading...' : 'Load More'}
          </PillButton>
        </div>
      )}
    </div>
  );
}
