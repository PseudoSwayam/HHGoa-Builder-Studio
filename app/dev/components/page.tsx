import React from 'react';
import { PillButton } from '@/components/ui/PillButton';
import { ScallopButton } from '@/components/ui/ScallopButton';
import { PaperCard } from '@/components/ui/PaperCard';
import { StickyNoteCard } from '@/components/ui/StickyNoteCard';
import { StatusPill } from '@/components/ui/StatusPill';
import { Badge } from '@/components/ui/Badge';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Accordion } from '@/components/ui/Accordion';

export default function ComponentsDevPage() {
  return (
    <div className="min-h-screen bg-brand-primary p-10 font-body text-brand-white">
      <div className="mx-auto max-w-5xl space-y-20">
        <div>
          <p className="font-heading text-sm font-extrabold uppercase tracking-tracked text-brand-accent">
            Component Library
          </p>
          <h1 className="font-heading text-5xl font-bold uppercase">UI Primitives</h1>
        </div>

        <section className="space-y-6">
          <SectionHeader eyebrow="Interactions" title="Buttons & Actions" />
          <div className="flex flex-wrap items-center justify-center gap-8 rounded-lg bg-brand-offwhite p-10">
            <ScallopButton>Primary Apply</ScallopButton>
            <PillButton variant="solid">Confirm Participation</PillButton>
            <PillButton variant="outline">Task Details</PillButton>
            <PillButton variant="solid" size="sm">Small Tag</PillButton>
          </div>
        </section>

        <section className="space-y-6">
          <SectionHeader eyebrow="Containers" title="Cards & Surfaces" />
          <div className="flex flex-wrap justify-center gap-10">
            <PaperCard className="flex h-64 w-80 flex-col items-center justify-center p-8 text-center">
              <h3 className="font-heading text-3xl font-bold uppercase text-brand-primary">Paper Card</h3>
              <p className="mt-2 text-sm text-black/70">Used for major sections like Tasks and Radar.</p>
            </PaperCard>
            
            <StickyNoteCard rotation={-2.5}>
              <p className="text-center font-body text-[17px] text-black/85">
                This is a sticky note card with slight rotation.
              </p>
              <div className="mt-4 text-center">
                <PillButton variant="solid" size="sm">Task Details</PillButton>
              </div>
              <p className="mt-3 text-center font-body text-[10px] uppercase tracking-wide text-black/40">
                Aug 6, 4:29 AM
              </p>
            </StickyNoteCard>
          </div>
        </section>

        <section className="space-y-6">
          <SectionHeader eyebrow="Micro" title="Pills & Badges" />
          <div className="flex flex-wrap justify-center gap-8 rounded-lg bg-brand-offwhite p-10">
            <StatusPill status="active">Running</StatusPill>
            <StatusPill status="pending">To Be Started</StatusPill>
            <Badge>🌴</Badge>
            <Badge>✨</Badge>
          </div>
        </section>

        <section className="space-y-6">
          <SectionHeader eyebrow="Information" title="Accordion" />
          <div className="mx-auto max-w-2xl">
            <Accordion
              items={[
                { question: 'What is Hacker House Goa?', answer: 'It is an immersive build experience.' },
                { question: 'Do I need a team?', answer: 'You can come solo or with a team.' },
                { question: 'Is it free?', answer: 'Yes, if you get accepted.' }
              ]}
            />
          </div>
        </section>

      </div>
    </div>
  );
}
