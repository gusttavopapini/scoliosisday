// src/features/academy/components/steps/AcademyStep2.jsx
import { Controller } from 'react-hook-form';
import ColorPicker from '../../../../components/form/ColorPicker.jsx';
import { PRICING_TAG_FALLBACK_COLORS } from '../../../../utils/pricingCards.js';
import t from '../../../../i18n/pt-BR.js';

function formatCurrency(value) {
  if (value === null || value === undefined || value === '') return '';
  const num = Number(value);
  if (isNaN(num)) return '';
  return (num / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function PriceField({ name, label, control, errors, watch }) {
  const value = watch(name);

  return (
    <label className="sd-field">
      <span className="sd-label">
        {label} <span className="sd-muted">(opcional)</span>
      </span>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-1)',
          border: '2px solid var(--border-default)',
          borderRadius: 'var(--radius-md)',
          paddingLeft: 'var(--space-3)',
          paddingRight: 'var(--space-3)',
          transition: 'border-color var(--dur-fast) var(--ease-out)',
        }}
        onFocus={(e) => e.currentTarget.style.borderColor = 'var(--teal-600)'}
        onBlur={(e) => e.currentTarget.style.borderColor = 'var(--border-default)'}
      >
        <span
          style={{
            color: 'var(--text-muted)',
            fontSize: 'var(--text-sm)',
            fontWeight: 'var(--fw-medium)',
            whiteSpace: 'nowrap',
          }}
        >
          R$
        </span>
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <input
              {...field}
              value={formatCurrency(value) || ''}
              onChange={(e) => {
                const cleaned = e.target.value.replace(/\D/g, '');
                field.onChange(cleaned ? parseInt(cleaned, 10) : null);
              }}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                fontSize: 'var(--text-base)',
                fontFamily: 'var(--font-text)',
                color: 'var(--text-body)',
                padding: 'var(--space-2) 0',
                textAlign: 'right',
              }}
              type="text"
              placeholder="0,00"
              inputMode="decimal"
            />
          )}
        />
      </div>
      {errors[name] && <span className="sd-error">{errors[name].message}</span>}
      <span className="sd-note">Em branco, o card desta modalidade não aparece na página.</span>
    </label>
  );
}

function ModalityCardFields({ name, register, control, errors, defaults, fallbackColor }) {
  const cardErrors = errors[name] ?? {};

  return (
    <div className="sda-modality-card__fields">
      <label className="sd-field">
        <span className="sd-label">
          Texto da tag <span className="sd-muted">(opcional)</span>
        </span>
        <input
          type="text"
          className="sd-input"
          placeholder={defaults.tagLabel}
          maxLength={30}
          {...register(`${name}.tagLabel`)}
        />
        {cardErrors.tagLabel && <span className="sd-error">{cardErrors.tagLabel.message}</span>}
      </label>

      <div className="sd-field">
        <span className="sd-label">
          Cor da tag <span className="sd-muted">(opcional)</span>
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <Controller
            name={`${name}.tagColor`}
            control={control}
            render={({ field }) => (
              <ColorPicker
                value={field.value}
                onChange={field.onChange}
                fallback={fallbackColor}
                label="Cor de fundo da tag"
              />
            )}
          />
          <span className="sd-small">Fundo da tag</span>
        </div>
        {cardErrors.tagColor && <span className="sd-error">{cardErrors.tagColor.message}</span>}
        <span className="sd-note">
          Sem cor definida, a tag usa a cor padrão desta modalidade.
        </span>
      </div>

      <label className="sd-field">
        <span className="sd-label">
          Subtítulo <span className="sd-muted">(opcional)</span>
        </span>
        <textarea
          className="sd-textarea"
          rows={3}
          placeholder={defaults.subtitle}
          maxLength={300}
          {...register(`${name}.subtitle`)}
        />
        {cardErrors.subtitle && <span className="sd-error">{cardErrors.subtitle.message}</span>}
        <span className="sd-note">Texto descritivo exibido abaixo do valor.</span>
      </label>

      <label className="sd-field">
        <span className="sd-label">
          Texto do botão <span className="sd-muted">(opcional)</span>
        </span>
        <input
          type="text"
          className="sd-input"
          placeholder={defaults.ctaLabel}
          maxLength={40}
          {...register(`${name}.ctaLabel`)}
        />
        {cardErrors.ctaLabel && <span className="sd-error">{cardErrors.ctaLabel.message}</span>}
        <span className="sd-note">
          Só o texto. O link continua sendo o do Passo 1, igual para as duas modalidades.
        </span>
      </label>
    </div>
  );
}

export default function AcademyStep2({ register, control, errors, watch }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div>
        <h2 className="sd-subtitle">Modalidade e Valores</h2>
        <p className="sd-muted">
          Título da seção e valor de cada modalidade. A seção só aparece com pelo menos um valor
          preenchido.
        </p>
      </div>

      <label className="sd-field">
        <span className="sd-label">
          Título da seção de preços <span className="sd-muted">(opcional)</span>
        </span>
        <input
          {...register('pricingTitle')}
          className="sd-input"
          type="text"
          placeholder="Ex: Modalidades de Inscrição"
          maxLength={120}
        />
        {errors.pricingTitle && <span className="sd-error">{errors.pricingTitle.message}</span>}
        <span className="sd-note">Em branco, os cards aparecem sem título acima.</span>
      </label>

      <fieldset className="sda-modality-card">
        <legend className="sd-subtitle">Presencial</legend>
        <PriceField name="priceInPerson" label="Valor Presencial" control={control} errors={errors} watch={watch} />
        <ModalityCardFields
          name="inPersonCard"
          register={register}
          control={control}
          errors={errors}
          defaults={{
            tagLabel: t.site.pricingInPersonBadge,
            subtitle: t.site.pricingInPersonText,
            ctaLabel: t.site.cta,
          }}
          fallbackColor={PRICING_TAG_FALLBACK_COLORS.inPerson}
        />
      </fieldset>

      <fieldset className="sda-modality-card">
        <legend className="sd-subtitle">Online</legend>
        <PriceField name="priceOnline" label="Valor Online" control={control} errors={errors} watch={watch} />
        <ModalityCardFields
          name="onlineCard"
          register={register}
          control={control}
          errors={errors}
          defaults={{
            tagLabel: t.site.pricingOnlineBadge,
            subtitle: t.site.pricingOnlineText,
            ctaLabel: t.site.cta,
          }}
          fallbackColor={PRICING_TAG_FALLBACK_COLORS.online}
        />
      </fieldset>
    </div>
  );
}
