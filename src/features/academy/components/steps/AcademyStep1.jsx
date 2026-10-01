// src/features/academy/components/steps/AcademyStep1.jsx
import { Controller } from 'react-hook-form';
import ImageUploader from '../../../../components/form/ImageUploader.jsx';
import ColorPicker from '../../../../components/form/ColorPicker.jsx';
import { UPLOAD_PRESETS } from '../../../../services/storageService.js';
import { CTA_BUTTON_FALLBACK, SEPARATOR_FALLBACK } from '../../../events/constants/defaultPalette.js';

const BANNER_FIELDS = [
  { name: 'bannerDesktopUrl', slug: 'banner-desktop', label: 'Banner Desktop', size: '1920×1080px', ratio: '16 / 9' },
  { name: 'bannerTabletUrl',  slug: 'banner-tablet',  label: 'Banner Tablet',  size: '1024×768px',  ratio: '4 / 3' },
  { name: 'bannerMobileUrl',  slug: 'banner-mobile',  label: 'Banner Mobile',  size: '640×960px',   ratio: '2 / 3' },
];

export default function AcademyStep1({ register, control, errors, watch }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div>
        <h2 className="sd-subtitle">Identidade da Academy</h2>
        <p className="sd-muted">Configure banners, chamadas e visibilidade da página</p>
      </div>

      <div className="sd-field">
        <label className="sd-checkbox">
          <input {...register('isVisible')} type="checkbox" />
          <span className="sd-checkbox__box" aria-hidden="true" />
          <span>Ativar página Academy e exibir no menu</span>
        </label>
        <span className="sd-note">
          Desmarcado, o link some do menu e do rodapé, e quem acessar /academy é levado para a
          home. Quem está logado no painel continua vendo a página, com um aviso de que ela está
          oculta — dá para revisar antes de publicar.
        </span>
      </div>

      {BANNER_FIELDS.map(({ name, slug, label, size, ratio }) => (
        <div className="sd-field" key={name}>
          <span className="sd-label">
            {label} <span className="sd-muted">({size})</span>
          </span>
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <ImageUploader
                value={field.value || ''}
                onChange={(url) => field.onChange(url)}
                path={`academy/${slug}`}
                label={label}
                aspectRatio={ratio}
                {...UPLOAD_PRESETS.eventBanner}
              />
            )}
          />
          {errors[name] && <span className="sd-error">{errors[name].message}</span>}
          <span className="sd-note">Tamanho recomendado: {size}.</span>
        </div>
      ))}

      <label className="sd-field">
        <span className="sd-label">
          Headline <span style={{ color: 'var(--danger)' }}>*</span>
        </span>
        <input
          {...register('headline')}
          className="sd-input"
          type="text"
          placeholder="Ex: Scoliosis Day Academy"
          maxLength={120}
        />
        {errors.headline && <span className="sd-error">{errors.headline.message}</span>}
        <span className="sd-note">5 a 120 caracteres. Obrigatória para publicar a página.</span>
      </label>

      <label className="sd-field">
        <span className="sd-label">
          Subtítulo <span className="sd-muted">(opcional)</span>
        </span>
        <textarea
          {...register('subtitle')}
          className="sd-textarea"
          placeholder="Descrição breve da Academy"
          maxLength={200}
          rows={3}
        />
        {errors.subtitle && <span className="sd-error">{errors.subtitle.message}</span>}
        <span className="sd-note">Até 200 caracteres</span>
      </label>

      <label className="sd-field">
        <span className="sd-label">
          Texto do botão <span className="sd-muted">(opcional)</span>
        </span>
        <input
          {...register('cta')}
          className="sd-input"
          type="text"
          placeholder="Ex: Saiba mais"
          maxLength={40}
        />
        {errors.cta && <span className="sd-error">{errors.cta.message}</span>}
        <span className="sd-note">Até 40 caracteres. Em branco, o botão usa &ldquo;Inscreva-se&rdquo;.</span>
      </label>

      <label className="sd-field">
        <span className="sd-label">
          Link de inscrição <span className="sd-muted">(opcional)</span>
        </span>
        <input
          {...register('ctaLink')}
          className="sd-input"
          type="url"
          placeholder="https://exemplo.com/acao"
        />
        {errors.ctaLink && <span className="sd-error">{errors.ctaLink.message}</span>}
        <span className="sd-note">
          URL completa (com https://), usada no botão do banner e nos cards de preço. Sem link,
          nenhum botão aparece na página.
        </span>
      </label>

      <div className="sd-field">
        <span className="sd-label">
          🎨 Cor do botão <span className="sd-muted">(opcional)</span>
        </span>
        <div style={{ display: 'flex', gap: 'var(--space-5)', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Controller
              name="ctaButtonBg"
              control={control}
              render={({ field }) => (
                <ColorPicker
                  value={field.value}
                  onChange={field.onChange}
                  fallback={CTA_BUTTON_FALLBACK.bg}
                  label="Cor de fundo do botão"
                />
              )}
            />
            <span className="sd-small">Background</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Controller
              name="ctaButtonText"
              control={control}
              render={({ field }) => (
                <ColorPicker
                  value={field.value}
                  onChange={field.onChange}
                  fallback={CTA_BUTTON_FALLBACK.text}
                  label="Cor do texto do botão"
                />
              )}
            />
            <span className="sd-small">Texto</span>
          </div>
        </div>
        {(errors.ctaButtonBg || errors.ctaButtonText) && (
          <span className="sd-error">
            {errors.ctaButtonBg?.message || errors.ctaButtonText?.message}
          </span>
        )}
        <span className="sd-note">Sem cor definida, o botão usa o laranja padrão do site.</span>
      </div>

      <div className="sd-field">
        <span className="sd-label">
          🎨 Cor do separador <span className="sd-muted">(opcional)</span>
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <Controller
            name="separatorColor"
            control={control}
            render={({ field }) => (
              <ColorPicker
                value={field.value}
                onChange={field.onChange}
                fallback={SEPARATOR_FALLBACK}
                label="Cor do separador"
              />
            )}
          />
          <span className="sd-small">Separador</span>
        </div>
        {errors.separatorColor && (
          <span className="sd-error">{errors.separatorColor.message}</span>
        )}
        <span className="sd-note">Sem cor definida, o separador usa o laranja padrão do site.</span>
      </div>

      <div className="sd-field">
        <span className="sd-label">Prévia</span>
        <div className="sda-colorpreview">
          <div
            className="sd-rule"
            aria-hidden="true"
            style={{ '--rule-color': watch('separatorColor') || undefined }}
          >
            <i /><i /><i /><i /><i />
          </div>
          <span
            className="sd-btn sd-btn--primary"
            style={{
              backgroundColor: watch('ctaButtonBg') || CTA_BUTTON_FALLBACK.bg,
              borderColor: watch('ctaButtonBg') || CTA_BUTTON_FALLBACK.bg,
              color: watch('ctaButtonText') || CTA_BUTTON_FALLBACK.text,
            }}
          >
            {watch('cta')?.trim() || 'Call-to-Action'}
          </span>
        </div>
      </div>
    </div>
  );
}
