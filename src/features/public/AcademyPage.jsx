// src/features/public/AcademyPage.jsx
// Página pública /academy. O conteúdo vem de um documento único,
// settings/academy, editado em /painel/academy.
//
// Não há componentes próprios: os dados da Academy são entregues aos
// componentes da página de edição como um "pseudo-evento" (mesmos nomes de
// campo — headline, presentation, videoBlock, priceInPerson…). Cada seção
// só aparece quando tem dado, igual em /edicoes. Não há seção de pessoas
// (palestrantes/curadoria): a Academy não usa — campos antigos com esses
// dados no documento são ignorados aqui.
//
// Visibilidade (isVisible):
//   • ligada   → qualquer visitante vê, e o link aparece no menu/rodapé;
//   • desligada → visitante é levado para a home (links já divulgados não
//     caem num 404), mas quem está logado no painel vê a página com uma
//     faixa de prévia, para revisar antes de publicar.

import { Navigate } from 'react-router-dom';
import { useLanguage } from '../../hooks/useLanguage.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useAcademy } from '../../hooks/useAcademy.js';
import { useStoredTranslation } from '../../hooks/useStoredTranslation.js';

import EditionHero from './components/editions/EditionHero.jsx';
import EditionPricing from './components/editions/EditionPricing.jsx';
import EditionPresentation from './components/editions/EditionPresentation.jsx';
import EditionTextBlock from './components/editions/EditionTextBlock.jsx';
import EditionVideo from './components/editions/EditionVideo.jsx';

/** Título de seção próprio da Academy, traduzido na escrita (services/academy.js). */
const SECTION_TITLE_FIELDS = ['pricingTitle'];

function isPanelUser(userData) {
  return userData?.status === 'approved' && (userData.role === 'admin' || userData.role === 'staff');
}

export default function AcademyPage() {
  const { t } = useLanguage();
  const { userData, initializing, loading: authLoading } = useAuth();
  const { data: academyData, isLoading } = useAcademy();
  const titles = useStoredTranslation(academyData, SECTION_TITLE_FIELDS);

  const isVisible = academyData?.isVisible === true;
  const isPreview = !isVisible && isPanelUser(userData);

  // Página oculta: só decide depois de saber quem está logado, senão o
  // admin seria mandado para a home antes de a sessão carregar.
  if (isLoading || (!isVisible && (initializing || authLoading))) {
    return (
      <section className="sdp-placeholder">
        <p className="sd-lead sd-muted">{t.common.loading}</p>
      </section>
    );
  }

  if (!academyData || (!isVisible && !isPreview)) {
    return <Navigate to="/" replace />;
  }

  // isCurrent garante que o hero exiba o botão de CTA (EditionHero só o
  // mostra para a edição atual).
  const pseudoEvent = { ...academyData, isCurrent: true };

  const hasPricing =
    typeof academyData.priceInPerson === 'number' || typeof academyData.priceOnline === 'number';
  const pricingTitle = titles.pricingTitle?.trim();

  return (
    <>
      {isPreview && (
        <p className="sdp-preview-notice" role="status">
          Prévia: esta página está oculta no site. Só quem está logado no painel consegue vê-la.
        </p>
      )}

      <div className="sdp-dotted-fade">
        <EditionHero event={pseudoEvent} />
      </div>

      <EditionTextBlock event={pseudoEvent} />

      <EditionPresentation event={pseudoEvent} />

      <EditionVideo event={pseudoEvent} />

      {hasPricing && (
        <>
          {pricingTitle && (
            <section className="sd-section" style={{ paddingBottom: 0 }}>
              <div className="sd-container">
                <h2 className="sd-display sd-display--md sd-display--upright sd-display--teal sdp-heading--regular" style={{ textAlign: 'center' }}>
                  {pricingTitle}
                </h2>
              </div>
            </section>
          )}
          <EditionPricing event={pseudoEvent} />
        </>
      )}
    </>
  );
}
