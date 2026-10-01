// src/features/academy/AcademyPanelPage.jsx
import { ExternalLink } from 'lucide-react';
import AppShell from '../../app/AppShell.jsx';
import t from '../../i18n/pt-BR.js';
import { useAcademy } from '../../hooks/useAcademy.js';
import AcademyForm from './components/AcademyForm.jsx';

export default function AcademyPanelPage() {
  const { data: academyData, isLoading, isError, refetch } = useAcademy();

  return (
    <AppShell activeNav="academy" breadcrumb={t.nav.academy}>
      <div className="sda-content">
        <header className="sda-pagehead">
          <div className="sda-pagehead__meta">
            <h1 className="sd-display sd-display--sm sd-display--upright">
              Scoliosis Day Academy
            </h1>
            <p className="sd-muted sd-small">
              Gerencie o conteúdo da página pública Academy
              {academyData && (
                <>
                  {' · '}
                  <span>{academyData.isVisible ? 'Publicada' : 'Oculta no site'}</span>
                </>
              )}
            </p>
          </div>
          <a className="sd-btn sd-btn--outline sd-btn--sm" href="/academy" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} aria-hidden="true" />
            Ver página
          </a>
        </header>

        {isLoading ? (
          <p className="sd-muted">{t.common.loading}</p>
        ) : isError ? (
          // Sem o documento carregado, o formulário abriria com os padrões e
          // um "Salvar" sobrescreveria o conteúdo real — melhor não abrir.
          <div className="sd-card" style={{ padding: 'var(--space-6)' }}>
            <p className="sd-error">Não foi possível carregar o conteúdo da Academy.</p>
            <button type="button" className="sd-btn sd-btn--outline sd-btn--sm" onClick={() => refetch()}>
              Tentar de novo
            </button>
          </div>
        ) : (
          <AcademyForm initialData={academyData || {}} />
        )}
      </div>
    </AppShell>
  );
}
