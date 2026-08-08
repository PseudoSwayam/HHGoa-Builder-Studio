import { create } from 'zustand';
import { z } from 'zod';

export const FIELD_LIMITS = {
  name: 50,
  role: 50,
  github: 50,
} as const;

export const BuilderSchema = z.object({
  name: z.string().min(2, 'Name is too short').max(FIELD_LIMITS.name, 'Name is too long').optional(),
  role: z.string().min(2, 'Builder Tag is too short').max(FIELD_LIMITS.role, 'Builder Tag is too long').optional(),
  github: z.string().max(FIELD_LIMITS.github, 'GitHub handle is too long').optional(),
  photoUrl: z.string().nullable().optional(),
  frameId: z.string().optional(),
  cropX: z.number().optional(),
  cropY: z.number().optional(),
  cropScale: z.number().optional(),
  slug: z.string().optional(),
});

export type BuilderState = z.infer<typeof BuilderSchema>;

// The Solo Builder flow has exactly three addressable steps. Generation is a
// transient overlay (see GenerationProgress), not a step in this machine.
export const BUILDER_STEPS = ['photo', 'details', 'success'] as const;
export type BuilderStep = (typeof BUILDER_STEPS)[number];

interface BuilderStore {
  data: BuilderState;
  currentStep: BuilderStep;
  updateData: (partial: Partial<BuilderState>) => void;
  setStep: (step: BuilderStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  reset: () => void;
}

const initialState = {
  data: {
    photoUrl: null,
  } satisfies BuilderState,
  currentStep: 'photo' as BuilderStep,
};

export const useBuilderStore = create<BuilderStore>()((set) => ({
  ...initialState,
  updateData: (partial) => set((state) => ({ data: { ...state.data, ...partial } })),
  setStep: (step) => set({ currentStep: step }),
  nextStep: () =>
    set((state) => {
      const idx = BUILDER_STEPS.indexOf(state.currentStep);
      return { currentStep: BUILDER_STEPS[Math.min(BUILDER_STEPS.length - 1, idx + 1)] };
    }),
  prevStep: () =>
    set((state) => {
      const idx = BUILDER_STEPS.indexOf(state.currentStep);
      return { currentStep: BUILDER_STEPS[Math.max(0, idx - 1)] };
    }),
  reset: () => set(initialState),
}));
