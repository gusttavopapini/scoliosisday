// src/features/academy/components/AcademyForm.jsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { academySchema, ACADEMY_STEP_FIELDS } from '../schemas/academySchema.js';
import { useSaveAcademy } from '../../../hooks/useAcademy.js';
import { VIDEO_TYPES } from '../../../utils/contentBlocks.js';

import AcademyStep1 from './steps/AcademyStep1.jsx';
import AcademyStep2 from './steps/AcademyStep2.jsx';
import AcademyStep3 from './steps/AcademyStep3.jsx';
import AcademyStepVideo from './steps/AcademyStepVideo.jsx';

const STEPS = [
  { number: 1, label: 'Identidade', id: 'step1' },
  { number: 2, label: 'Modalidades e Preços', id: 'step2' },
  { number: 3, label: 'Apresentação e Texto', id: 'step3' },
  { number: 4, label: 'Vídeo', id: 'stepVideo' },
];

function mergePricingCard(defaults, saved) {
  const card = { ...defaults, ...(saved ?? {}) };
  return {
    ...card,
    tagLabel: card.tagLabel ?? '',
    subtitle: card.subtitle ?? '',
    ctaLabel: card.ctaLabel ?? '',
    tagColor: card.tagColor ?? null,
  };
}

const EMPTY_CARD = { icon: '', title: '', description: '' };

// Campos de texto que o Firestore pode devolver como null (deepNullifyUndefined
// na escrita, ou documento editado à mão): o schema espera string, então o
// formulário abre com '' no lugar.
const STRING_FIELDS = [
  'headline', 'subtitle', 'cta', 'ctaLink',
  'bannerDesktopUrl', 'bannerTabletUrl', 'bannerMobileUrl',
  'pricingTitle',
  'presentationTitle', 'presentationSubtitle',
];

/** Sempre 3 cards, cada um com as 3 chaves em string — mesmo com dado antigo/parcial. */
function normalizePresentationForForm(saved) {
  return [0, 1, 2].map((index) => {
    const card = saved?.[index] ?? {};
    return {
      ...card,
      icon: card.icon ?? '',
      title: card.title ?? '',
      description: card.description ?? '',
    };
  });
}

function fieldsOfStep(steps, stepNumber) {
  const { id } = steps[stepNumber - 1];
  return ACADEMY_STEP_FIELDS[id] ?? [];
}

export default function AcademyForm({ initialData }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [visitedSteps, setVisitedSteps] = useState([1]);
  const [isVideoUploading, setIsVideoUploading] = useState(false);

  const saveMutation = useSaveAcademy();

  const DEFAULT_VALUES = {
    isVisible: false,
    headline: '',
    subtitle: '',
    cta: '',
    ctaLink: '',
    bannerDesktopUrl: '',
    bannerTabletUrl: '',
    bannerMobileUrl: '',
    ctaButtonBg: null,
    ctaButtonText: null,
    separatorColor: null,
    presentationTitle: '',
    presentationSubtitle: '',
    presentation: [EMPTY_CARD, EMPTY_CARD, EMPTY_CARD],
    pricingTitle: '',
    priceInPerson: null,
    priceOnline: null,
    inPersonCard: { tagLabel: '', tagColor: null, subtitle: '', ctaLabel: '' },
    onlineCard: { tagLabel: '', tagColor: null, subtitle: '', ctaLabel: '' },
    textBlock: { title: '', body: '' },
    videoBlock: {
      title: '',
      subtitle: '',
      videoType: VIDEO_TYPES.URL,
      videoUrl: '',
      videoStoragePath: null,
    },
  };

  const stringDefaults = Object.fromEntries(
    STRING_FIELDS.map((field) => [field, initialData?.[field] ?? DEFAULT_VALUES[field]]),
  );

  const initialValues = {
    ...DEFAULT_VALUES,
    ...initialData,
    ...stringDefaults,
    isVisible: initialData?.isVisible === true,
    priceInPerson: typeof initialData?.priceInPerson === 'number' ? initialData.priceInPerson : null,
    priceOnline: typeof initialData?.priceOnline === 'number' ? initialData.priceOnline : null,
    presentation: normalizePresentationForForm(initialData?.presentation),
    textBlock: {
      ...DEFAULT_VALUES.textBlock,
      ...(initialData?.textBlock ?? {}),
      title: initialData?.textBlock?.title ?? '',
      body: initialData?.textBlock?.body ?? '',
    },
    videoBlock: {
      ...DEFAULT_VALUES.videoBlock,
      ...(initialData?.videoBlock ?? {}),
      title: initialData?.videoBlock?.title ?? '',
      subtitle: initialData?.videoBlock?.subtitle ?? '',
      videoType: initialData?.videoBlock?.videoType ?? VIDEO_TYPES.URL,
      videoUrl: initialData?.videoBlock?.videoUrl ?? '',
    },
    inPersonCard: mergePricingCard(DEFAULT_VALUES.inPersonCard, initialData?.inPersonCard),
    onlineCard: mergePricingCard(DEFAULT_VALUES.onlineCard, initialData?.onlineCard),
  };

  const {
    register,
    control,
    watch,
    trigger,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(academySchema),
    defaultValues: initialValues,
  });

  function handleFormSubmit(event) {
    const submitter = event.nativeEvent?.submitter;
    const fromPublishButton = submitter?.dataset?.wizardSubmit === 'true';
    const isLastStep = currentStep === STEPS.length;

    if (!fromPublishButton || !isLastStep) {
      event.preventDefault();
      return;
    }

    if (isVideoUploading) {
      event.preventDefault();
      toast.error('Aguarde o envio do vídeo terminar antes de salvar.');
      return;
    }

    return handleSubmit(onSubmit, onInvalid)(event);
  }

  function handleFormKeyDown(event) {
    if (event.key !== 'Enter') return;
    const tag = event.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
    event.preventDefault();
  }

  async function onSubmit(data) {
    try {
      await saveMutation.mutateAsync(data);
      toast.success(
        data.isVisible
          ? 'Página Academy salva e publicada no site.'
          : 'Página Academy salva. Ela continua oculta no site.',
      );
    } catch (error) {
      console.error('Erro ao salvar página Academy:', error);
      toast.error(error.message || 'Erro ao salvar alterações');
    }
  }

  function onInvalid(formErrors) {
    const errorKeys = Object.keys(formErrors);
    const stepWithError = STEPS.find((step) =>
      fieldsOfStep(STEPS, step.number).some((field) => errorKeys.includes(field)),
    );

    if (stepWithError) {
      setCurrentStep(stepWithError.number);
      setVisitedSteps((prev) =>
        prev.includes(stepWithError.number) ? prev : [...prev, stepWithError.number],
      );
    }
    toast.error('Revise os campos destacados antes de salvar.');
  }

  async function handleNextStep() {
    if (currentStep >= STEPS.length) return;

    if (isVideoUploading) {
      toast.error('Aguarde o envio do vídeo terminar antes de avançar.');
      return;
    }

    const isStepValid = await trigger(fieldsOfStep(STEPS, currentStep));
    if (!isStepValid) {
      toast.error('Revise os campos destacados antes de avançar.');
      return;
    }

    const nextStep = currentStep + 1;
    setCurrentStep(nextStep);
    if (!visitedSteps.includes(nextStep)) {
      setVisitedSteps([...visitedSteps, nextStep]);
    }
  }

  function handlePrevStep() {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  }

  // "Salvar" de qualquer passo passa pelo mesmo schema do botão final —
  // gravar sem validar deixaria publicar a página com headline vazia.
  function handleManualSave() {
    if (isVideoUploading) {
      toast.error('Aguarde o envio do vídeo terminar antes de salvar.');
      return;
    }

    return handleSubmit(onSubmit, onInvalid)();
  }

  function goToStep(step) {
    setCurrentStep(step);
    if (!visitedSteps.includes(step)) {
      setVisitedSteps((prev) => [...prev, step]);
    }
  }

  return (
    <form onSubmit={handleFormSubmit} onKeyDown={handleFormKeyDown} className="sd-form--panel">
      {/* ── Progress steps ── */}
      <div className="sda-steps" style={{ marginBottom: 'var(--space-8)' }}>
        {STEPS.map((step) => {
          const isCurrent = currentStep === step.number;
          const isDone = visitedSteps.includes(step.number) && !isCurrent;

          return (
            <button
              key={step.id}
              type="button"
              className={`sda-steps__step ${isCurrent ? 'sda-steps__step--current' : ''} ${
                isDone ? 'sda-steps__step--done' : ''
              }`}
              onClick={() => goToStep(step.number)}
            >
              <span className="sda-steps__number">{isDone ? '✓' : step.number}</span>
              <span className="sda-steps__label">{step.number} · {step.label}</span>
            </button>
          );
        })}
      </div>

      <div style={{ minHeight: '400px', marginBottom: 'var(--space-8)' }}>
        {currentStep === 1 && (
          <AcademyStep1
            register={register}
            control={control}
            errors={errors}
            watch={watch}
          />
        )}
        {currentStep === 2 && (
          <AcademyStep2 register={register} control={control} errors={errors} watch={watch} />
        )}
        {currentStep === 3 && (
          <AcademyStep3 register={register} errors={errors} watch={watch} />
        )}
        {currentStep === STEPS.length && (
          <AcademyStepVideo
            register={register}
            errors={errors}
            watch={watch}
            setValue={setValue}
            onUploadingChange={setIsVideoUploading}
          />
        )}
      </div>

      {/* ── Footer com navegação ── */}
      <div
        className="sda-wizard-footer"
        style={{
          display: 'flex',
          gap: 'var(--space-3)',
          justifyContent: 'flex-end',
          paddingTop: 'var(--space-4)',
          borderTop: '1px solid var(--border)',
          position: 'sticky',
          bottom: 0,
          backgroundColor: 'white',
          zIndex: 10,
        }}
      >
        <div className="sda-wizard-footer__group" style={{ display: 'flex', gap: 'var(--space-3)', marginRight: 'auto' }}>
          <button
            type="button"
            className="sd-btn sd-btn--outline"
            onClick={handlePrevStep}
            disabled={currentStep === 1}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Voltar
          </button>
        </div>

        <div className="sda-wizard-footer__group" style={{ display: 'flex', gap: 'var(--space-3)' }}>
          {currentStep < STEPS.length ? (
            <>
              <button
                type="button"
                className="sd-btn sd-btn--outline"
                onClick={handleManualSave}
                disabled={isSubmitting || saveMutation.isPending || isVideoUploading}
              >
                {saveMutation.isPending ? 'Salvando…' : 'Salvar'}
              </button>
              <button
                key="wizard-next"
                type="button"
                className="sd-btn sd-btn--primary"
                onClick={handleNextStep}
              >
                Avançar
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              key="wizard-submit"
              type="submit"
              data-wizard-submit="true"
              className="sd-btn sd-btn--primary"
              disabled={isSubmitting || saveMutation.isPending || isVideoUploading}
            >
              {saveMutation.isPending ? 'Salvando…' : 'Salvar página'}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
