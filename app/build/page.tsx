'use client';

import React, { useEffect, useState } from 'react';
import { useBuilderStore } from '@/lib/store/builderStore';
import { blobRegistry, preloadCardAssets } from '@/lib/canvas';
import { WorkspaceShell } from '@/components/builder/panels/WorkspaceShell';
import { LeftPanel } from '@/components/builder/panels/LeftPanel';
import { RightPanel } from '@/components/builder/panels/RightPanel';
import { BottomActionBar } from '@/components/builder/panels/BottomActionBar';
import { TipsPanel } from '@/components/builder/panels/TipsPanel';
import { UploadZone } from '@/components/builder/photo/UploadZone';
import { CropStage } from '@/components/builder/photo/CropStage';
import { BuilderDetailsForm, isDetailsValid } from '@/components/builder/details/BuilderDetailsForm';
import { LivePreviewCanvas } from '@/components/builder/preview/LivePreviewCanvas';
import { GenerationProgress } from '@/components/builder/generation/GenerationProgress';
import { SuccessScreen } from '@/components/builder/success/SuccessScreen';
import { ErrorBoundary } from '@/components/builder/ErrorBoundary';
import { PillButton } from '@/components/ui/PillButton';
import type { GenerateCardResult } from '@/lib/hooks/useGenerateCard';

function StepErrorFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="space-y-3 rounded-xl bg-brand-pink/5 p-6 text-center">
      <p className="text-sm text-brand-black/70">Something went wrong loading this step.</p>
      <PillButton variant="outline" onClick={onRetry}>
        Try again
      </PillButton>
    </div>
  );
}

function useOnlineStatus() {
  const [isOffline, setIsOffline] = useState(false);
  useEffect(() => {
    setIsOffline(typeof navigator !== 'undefined' && !navigator.onLine);
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);
  return isOffline;
}

export default function BuildPage() {
  const { data, currentStep, updateData, setStep, nextStep, prevStep, reset } = useBuilderStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationResult, setGenerationResult] = useState<GenerateCardResult | null>(null);
  const isOffline = useOnlineStatus();

  // Warm the image cache for the fixed set of Builder Pass assets before the
  // user uploads anything, so the very first live render isn't slowed by a
  // cold fetch of the frame/overlay/ribbon/badge/watermark artwork.
  useEffect(() => {
    preloadCardAssets();
  }, []);

  if (currentStep === 'success' && generationResult) {
    return (
      <SuccessScreen
        result={generationResult}
        onCreateAnother={() => {
          blobRegistry.revokeAll();
          reset();
          setGenerationResult(null);
        }}
      />
    );
  }

  const canProceedFromPhoto = !!data.photoUrl;
  const canGenerate = isDetailsValid(data) && !isOffline;

  return (
    <>
      <WorkspaceShell
        currentStep={currentStep}
        center={<LivePreviewCanvas />}
        left={
          <LeftPanel>
            <ErrorBoundary fallback={(retry) => <StepErrorFallback onRetry={retry} />}>
              {currentStep === 'photo' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h2 className="font-heading text-3xl font-bold uppercase text-brand-primary">Add your photo</h2>
                    <p className="text-sm opacity-70">Upload, then drag to position it in the frame.</p>
                  </div>
                  <UploadZone
                    photoUrl={data.photoUrl ?? null}
                    onUpload={(url) =>
                      updateData({ photoUrl: url, cropX: undefined, cropY: undefined, cropScale: undefined })
                    }
                    onRemove={() =>
                      updateData({ photoUrl: null, cropX: undefined, cropY: undefined, cropScale: undefined })
                    }
                  />
                  {data.photoUrl && (
                    <CropStage
                      photoUrl={data.photoUrl}
                      initialCropX={data.cropX}
                      initialCropY={data.cropY}
                      initialCropScale={data.cropScale}
                      onCommit={(t) => updateData({ cropX: t.offsetX, cropY: t.offsetY, cropScale: t.scale })}
                    />
                  )}
                </div>
              )}
              {currentStep === 'details' && <BuilderDetailsForm />}
            </ErrorBoundary>
          </LeftPanel>
        }
        right={
          <RightPanel>
            <TipsPanel step={currentStep} isOffline={isOffline} />
          </RightPanel>
        }
        bottom={
          <BottomActionBar
            onBack={currentStep === 'details' ? prevStep : undefined}
            onNext={currentStep === 'photo' ? nextStep : () => setIsGenerating(true)}
            nextLabel={
              currentStep === 'photo' ? 'Continue to Details' : isOffline ? "You're offline" : 'Generate Builder Card'
            }
            nextDisabled={currentStep === 'photo' ? !canProceedFromPhoto : !canGenerate}
            nextPending={isGenerating}
          />
        }
      />

      {isGenerating && (
        <ErrorBoundary
          fallback={(retry) => (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-primary/95 p-4">
              <StepErrorFallback onRetry={retry} />
            </div>
          )}
        >
          <GenerationProgress
            onComplete={(result) => {
              setGenerationResult(result);
              updateData({ slug: result.slug });
              setIsGenerating(false);
              setStep('success');
            }}
            onCancel={() => setIsGenerating(false)}
          />
        </ErrorBoundary>
      )}
    </>
  );
}
