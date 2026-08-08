'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { GalleryCard, GalleryCardProps } from './GalleryCard';

type SortMode = 'recent' | 'az' | 'tag';

interface RadarResponse {
  items?: GalleryCardProps[];
  nextCursor?: string | null;
  totalCount?: number;
}

const PAGE_SIZE = 48;
const CREATE_YOURS_URL = 'https://builderstudio.vercel.app/';

export function GalleryGrid() {
  const [items, setItems] = useState<GalleryCardProps[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [error, setError] = useState<string | null>(null);

  const fetchCards = async (cursor?: string) => {
    try {
      setError(null);
      const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
      if (cursor) params.set('cursor', cursor);
      const url = `/api/radar?${params.toString()}`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Radar request failed');
      }
      const data = (await res.json()) as RadarResponse;
      
      const incomingItems = data.items ?? [];

      if (incomingItems.length > 0 || !cursor) {
        if (cursor) {
          setItems(prev => [...prev, ...incomingItems]);
        } else {
          setItems(incomingItems);
        }
        setNextCursor(data.nextCursor ?? null);
        if (!cursor && typeof data.totalCount === 'number') {
          setTotalCount(data.totalCount);
        }
      }
    } catch (e) {
      console.error(e);
      setError('The Radar signal dropped. Try again in a moment.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matched = needle
      ? items.filter(item =>
          [item.name, item.role, item.github]
            .filter(Boolean)
            .some(value => String(value).toLowerCase().includes(needle))
        )
      : items;

    return [...matched].sort((a, b) => {
      if (sortMode === 'az') return (a.name || '').localeCompare(b.name || '');
      if (sortMode === 'tag') {
        return (a.role || '').localeCompare(b.role || '') || (a.name || '').localeCompare(b.name || '');
      }
      return 0;
    });
  }, [items, query, sortMode]);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[52vh] max-w-[1500px] items-center justify-center px-5 py-16 sm:px-8 lg:px-12">
        <div className="w-full max-w-xl border-y-2 border-brand-primary py-6 text-center">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-pink">
            Retrieving Builder Signals
          </p>
          <h2 className="mt-3 animate-pulse font-heading text-[clamp(4rem,10vw,7rem)] font-bold uppercase leading-[0.78] text-brand-primary">
            Loading
            <br />
            Radar
          </h2>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[58vh] max-w-[1500px] items-center px-5 py-16 sm:px-8 lg:px-12">
        <div className="w-full border-y-2 border-brand-primary py-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-pink">Builder Radar</p>
          <h2 className="mt-3 max-w-3xl font-heading text-[clamp(4.4rem,10vw,8.4rem)] font-bold uppercase leading-[0.78] text-brand-primary">
            Quiet
            <br />
            For Now
          </h2>
          <p className="mt-5 max-w-xl font-mono text-sm font-semibold leading-relaxed text-brand-black/65">
            Your Builder Pass could be one of the first signals on the Radar.
          </p>
          <a
            href={CREATE_YOURS_URL}
            className="mt-7 inline-flex min-h-14 items-center justify-center border-2 border-brand-primary bg-brand-accent px-6 py-4 text-center font-heading text-[1.35rem] font-bold uppercase leading-none text-brand-primary shadow-paper-md transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink sm:px-8 sm:text-2xl"
          >
            Create Your Builder Pass
          </a>
        </div>
      </div>
    );
  }

  return (
    <div id="builders" className="mx-auto max-w-[1500px] scroll-mt-6 px-5 py-7 sm:px-8 lg:px-12 lg:py-7">
      <div className="grid gap-5 border-b-2 border-brand-primary pb-2 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-pink">Builder Wall</p>
          <h2 className="mt-3 font-heading text-[clamp(3.8rem,6vw,5.8rem)] font-bold uppercase leading-[0.82] text-brand-primary">
            Who&apos;s
            <br />
            Building
          </h2>
        </div>
        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="border-l-2 border-brand-accent pl-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-pink">
                Builders In Radar
              </p>
              <p className="mt-1 font-heading text-5xl font-bold uppercase leading-none text-brand-primary">
                {totalCount ?? items.length}
              </p>
            </div>
            <div className="border-l-2 border-brand-accent pl-4 sm:col-span-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-pink">
                Discovery Loop
              </p>
              <p className="mt-2 max-w-xl font-mono text-sm font-semibold leading-relaxed text-brand-black/64">
                Browse real Builder Passes, open public identities, and trace the community signal.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <label className="block">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-brand-pink">
                Find A Builder
              </span>
              <input
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="Search name, tag or GitHub..."
                className="mt-2 h-14 w-full rounded-none border-0 border-b-2 border-brand-primary bg-transparent font-mono text-sm font-bold text-brand-black outline-none placeholder:text-brand-black/42 focus:border-brand-pink"
                type="search"
              />
            </label>

            <div className="flex flex-wrap gap-2" aria-label="Sort builders">
              {(['recent', 'az', 'tag'] as const).map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSortMode(mode)}
                  className={`border-2 px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink ${
                    sortMode === mode
                      ? 'border-brand-primary bg-brand-primary text-brand-offwhite'
                      : 'border-brand-primary/55 text-brand-primary hover:bg-brand-primary hover:text-brand-offwhite'
                  }`}
                >
                  {mode === 'recent' ? 'Recent' : mode === 'az' ? 'A-Z' : 'Tag'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-6 border-l-2 border-brand-pink pl-4 font-mono text-sm font-bold uppercase tracking-[0.08em] text-brand-black/70">
          {error}
        </div>
      )}

      {filteredItems.length === 0 ? (
        <div className="my-14 border-y-2 border-brand-primary py-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-brand-pink">No Builder Found</p>
          <h3 className="mt-3 font-heading text-[clamp(4rem,9vw,7rem)] font-bold uppercase leading-[0.78] text-brand-primary">
            Try
            <br />
            Another
            <br />
            Signal
          </h3>
          <p className="mt-5 max-w-xl font-mono text-sm font-semibold leading-relaxed text-brand-black/64">
            Search by another name, Builder Tag, or GitHub handle.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-6 border-b-2 border-brand-pink pb-1 font-mono text-xs font-bold uppercase tracking-[0.14em] text-brand-primary hover:text-brand-pink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="mt-2 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item, index) => (
            <GalleryCard key={item.slug} {...item} index={index} />
          ))}
        </div>
      )}

      {nextCursor && !query.trim() && (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setLoadingMore(true);
              fetchCards(nextCursor);
            }}
            disabled={loadingMore}
            className="inline-flex min-h-14 items-center justify-center border-2 border-brand-primary bg-brand-accent px-8 py-4 text-center font-heading text-2xl font-bold uppercase leading-none text-brand-primary shadow-paper-md transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink disabled:opacity-50"
          >
            {loadingMore ? 'Reading The Wall...' : 'Load More Builders'}
          </button>
        </div>
      )}
    </div>
  );
}
