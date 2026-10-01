// src/features/academy/components/steps/AcademyStep3.jsx
import { PRESENTATION_ICONS as AVAILABLE_ICONS } from '../../../../utils/constants.js';
import TextBlockFields from '../../../events/components/steps/TextBlockFields.jsx';

export default function AcademyStep3({ register, errors, watch }) {
  const presentation = watch('presentation') || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div>
        <h2 className="sd-subtitle">Apresentação Visual</h2>
        <p className="sd-muted">
          Seção opcional com 3 cards. Ou os 3 ficam completos (ícone, título e descrição), ou os 3
          ficam em branco e a seção não aparece.
        </p>
      </div>

      <div className="sd-card" style={{ padding: 'var(--space-6)' }}>
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <h3 className="sd-subtitle">Título da seção</h3>
          <p className="sd-note">
            Aparece acima dos cards. Obrigatório quando os cards estão preenchidos. O subtítulo é
            opcional: em branco, usa o texto padrão do site.
          </p>
        </div>

        <label className="sd-field">
          <span className="sd-label">Título</span>
          <input
            {...register('presentationTitle')}
            className="sd-input"
            type="text"
            placeholder="Ex: Por que fazer a Academy"
            maxLength={120}
          />
          {errors.presentationTitle && (
            <span className="sd-error">{errors.presentationTitle.message}</span>
          )}
          <span className="sd-note">
            Até 120 caracteres. Escrever &ldquo;Scoliosis Day&rdquo; no meio da frase aplica
            automaticamente a tipografia da marca.
          </span>
        </label>

        <label className="sd-field">
          <span className="sd-label">Subtítulo</span>
          <input
            {...register('presentationSubtitle')}
            className="sd-input"
            type="text"
            placeholder="Linha de apoio exibida abaixo do título."
            maxLength={200}
          />
          {errors.presentationSubtitle && (
            <span className="sd-error">{errors.presentationSubtitle.message}</span>
          )}
          <span className="sd-note">Até 200 caracteres.</span>
        </label>
      </div>

      <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
        {[0, 1, 2].map((index) => (
          <div key={index} className="sd-card" style={{ padding: 'var(--space-6)' }}>
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <h3 className="sd-subtitle">Card {index + 1}</h3>
            </div>

            <label className="sd-field">
              <span className="sd-label">
                Ícone
              </span>
              <span className="sd-select-wrap">
                <select {...register(`presentation.${index}.icon`)} className="sd-select">
                  <option value="">Selecione um ícone...</option>
                  {AVAILABLE_ICONS.map((icon) => (
                     <option key={icon} value={icon}>
                       {icon}
                     </option>
                  ))}
                </select>
              </span>
              {errors.presentation?.[index]?.icon && (
                <span className="sd-error">{errors.presentation[index].icon.message}</span>
              )}
            </label>

            <label className="sd-field">
              <span className="sd-label">
                Título
              </span>
              <input
                {...register(`presentation.${index}.title`)}
                className="sd-input"
                type="text"
                placeholder="Ex: Networking"
                maxLength={60}
              />
              {errors.presentation?.[index]?.title && (
                <span className="sd-error">{errors.presentation[index].title.message}</span>
              )}
              <span className="sd-note">Até 60 caracteres</span>
            </label>

            <label className="sd-field">
              <span className="sd-label">
                Descrição
              </span>
              <textarea
                {...register(`presentation.${index}.description`)}
                className="sd-textarea"
                placeholder="Descreva este aspecto da Academy"
                maxLength={200}
                rows={3}
              />
              {errors.presentation?.[index]?.description && (
                <span className="sd-error">{errors.presentation[index].description.message}</span>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="sd-note">Até 200 caracteres</span>
                <span className="sd-small" style={{ color: 'var(--text-muted)' }}>
                  {(presentation[index]?.description || '').length}/200
                </span>
              </div>
            </label>
          </div>
        ))}
      </div>

      {errors.presentation && typeof errors.presentation === 'object' && !Array.isArray(errors.presentation) && (
        <div style={{ color: 'var(--danger)', fontSize: 'var(--text-sm)' }}>
          {errors.presentation.message}
        </div>
      )}

      <TextBlockFields register={register} errors={errors} />
    </div>
  );
}
