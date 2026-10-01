// src/features/academy/schemas/academySchema.js
// Validação do wizard da Academy (/painel/academy).
//
// Diferente de uma edição atual, quase tudo aqui é opcional: cada seção da
// página pública só aparece quando tem dado (ver AcademyPage.jsx). O que é
// obrigatório é o mínimo para a página não abrir quebrada:
//
//   • headline — o hero sempre a exibe. Só é exigida com a página ativa,
//     para dar pra salvar rascunho com isVisible desligado.
//   • blocos all-or-nothing — texto, vídeo e os 3 cards de apresentação
//     ou estão inteiros ou inteiramente vazios; meio bloco não renderiza
//     no site (ver utils/contentBlocks.js e hasValidPresentation), então
//     o schema não deixa o admin salvar algo que ele acha que vai aparecer.
//
// Os dois botões do wizard ("Salvar" em qualquer passo e o do último passo)
// passam por este schema — não existe gravação sem validação.
//
// A Academy não tem seção de pessoas (palestrantes/curadoria) — foi
// removida. Documentos antigos podem ainda ter starSpeakerIds, curatorIds,
// starsTitle e curatorsTitle: o schema descarta essas chaves ao validar e a
// gravação é com merge, então o dado fica no Firestore, só não é mais
// exibido nem editado.

import { z } from 'zod';
import { isPlatformVideoUrl } from '../../../utils/videoEmbed.js';
import { VIDEO_TYPES } from '../../../utils/contentBlocks.js';

const trimmed = (value) => value?.trim() ?? '';
const HEX = /^#[0-9A-F]{6}$/i;

const textBlockSchema = z
  .object({
    title: z.string().max(120, 'Máximo 120 caracteres').optional().default(''),
    body: z.string().optional().default(''),
  })
  .superRefine((block, ctx) => {
    const title = trimmed(block.title);
    const body = trimmed(block.body);
    if (!title && !body) return;

    if (!title) {
      ctx.addIssue({ code: 'custom', path: ['title'], message: 'Título obrigatório quando há texto' });
    }
    if (!body) {
      ctx.addIssue({ code: 'custom', path: ['body'], message: 'Texto obrigatório quando há título' });
    }
  });

const videoBlockSchema = z
  .object({
    title: z.string().max(120, 'Máximo 120 caracteres').optional().default(''),
    subtitle: z.string().max(200, 'Máximo 200 caracteres').nullable().optional().default(''),
    videoType: z.enum([VIDEO_TYPES.URL, VIDEO_TYPES.UPLOAD]).optional(),
    videoUrl: z.string().optional().default(''),
    videoStoragePath: z.string().nullable().optional(),
  })
  .superRefine((block, ctx) => {
    const title = trimmed(block.title);
    const videoUrl = trimmed(block.videoUrl);
    if (!title && !videoUrl) return;

    if (!title) {
      ctx.addIssue({ code: 'custom', path: ['title'], message: 'Título obrigatório quando há vídeo' });
    }

    if (!videoUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['videoUrl'],
        message: block.videoType === VIDEO_TYPES.UPLOAD
          ? 'Envie um arquivo de vídeo quando há título'
          : 'Vídeo obrigatório quando há título',
      });
      return;
    }

    if (block.videoType !== VIDEO_TYPES.UPLOAD && !isPlatformVideoUrl(videoUrl)) {
      ctx.addIssue({
        code: 'custom',
        path: ['videoUrl'],
        message: 'Use um link do YouTube ou do Vimeo',
      });
    }
  });

const pricingCardSchema = z.object({
  tagLabel: z.string().max(30, 'Máximo 30 caracteres').nullable().optional().default(''),
  tagColor: z.string().regex(HEX, 'Hex válido obrigatório').nullable().optional(),
  subtitle: z.string().max(300, 'Máximo 300 caracteres').nullable().optional().default(''),
  ctaLabel: z.string().max(40, 'Máximo 40 caracteres').nullable().optional().default(''),
});

// Campos soltos: a obrigatoriedade de cada card é decidida no superRefine
// do schema raiz, porque depende dos OUTROS cards (all-or-nothing).
const presentationItemSchema = z.object({
  icon: z.string().optional().default(''),
  title: z.string().max(60, 'Máximo 60 caracteres').optional().default(''),
  description: z.string().max(200, 'Máximo 200 caracteres').optional().default(''),
});

const priceSchema = z
  .number({ error: 'Valor inválido' })
  .min(0, 'Preço não pode ser negativo')
  .nullable()
  .optional();

const optionalUrl = z
  .string()
  .optional()
  .default('')
  .refine((value) => !trimmed(value) || z.url().safeParse(trimmed(value)).success, {
    message: 'URL válida obrigatória (com https://)',
  });

export const academySchema = z
  .object({
    isVisible: z.boolean().default(false),

    // Identidade / Banner
    headline: z.string().max(120, 'Máximo 120 caracteres').optional().default(''),
    subtitle: z.string().max(200, 'Máximo 200 caracteres').optional().default(''),
    cta: z.string().max(40, 'Máximo 40 caracteres').optional().default(''),
    ctaLink: optionalUrl,
    bannerDesktopUrl: z.string().optional(),
    bannerTabletUrl: z.string().optional(),
    bannerMobileUrl: z.string().optional(),
    ctaButtonBg: z.string().regex(HEX, 'Hex válido obrigatório').nullable().optional(),
    ctaButtonText: z.string().regex(HEX, 'Hex válido obrigatório').nullable().optional(),
    separatorColor: z.string().regex(HEX, 'Hex válido obrigatório').nullable().optional(),

    textBlock: textBlockSchema.nullable().optional(),

    // Apresentação (3 cards, all-or-nothing — ver superRefine)
    presentationTitle: z.string().max(120, 'Máximo 120 caracteres').optional().default(''),
    presentationSubtitle: z.string().max(200, 'Máximo 200 caracteres').optional().default(''),
    presentation: z.array(presentationItemSchema).length(3).optional(),

    videoBlock: videoBlockSchema.nullable().optional(),

    // Preços — valor em branco esconde o card daquela modalidade
    pricingTitle: z.string().max(120, 'Máximo 120 caracteres').optional().default(''),
    priceInPerson: priceSchema,
    priceOnline: priceSchema,
    inPersonCard: pricingCardSchema.nullable().optional(),
    onlineCard: pricingCardSchema.nullable().optional(),
  })
  .superRefine((data, ctx) => {
    const headline = trimmed(data.headline);
    if (data.isVisible && !headline) {
      ctx.addIssue({ code: 'custom', path: ['headline'], message: 'Headline obrigatória para publicar a página' });
    } else if (headline && headline.length < 5) {
      ctx.addIssue({ code: 'custom', path: ['headline'], message: 'Mínimo 5 caracteres' });
    }

    // Botão sem link não aparece no site (EditionHero/EditionPricing só
    // renderizam o CTA com ctaLink) — avisa em vez de deixar sumir calado.
    if (trimmed(data.cta) && !trimmed(data.ctaLink)) {
      ctx.addIssue({ code: 'custom', path: ['ctaLink'], message: 'Informe o link para o botão aparecer' });
    }

    const cards = data.presentation ?? [];
    const anyCardFilled = cards.some(
      (card) => trimmed(card.icon) || trimmed(card.title) || trimmed(card.description),
    );
    if (anyCardFilled) {
      cards.forEach((card, index) => {
        if (!trimmed(card.icon)) {
          ctx.addIssue({ code: 'custom', path: ['presentation', index, 'icon'], message: 'Ícone obrigatório' });
        }
        if (!trimmed(card.title)) {
          ctx.addIssue({ code: 'custom', path: ['presentation', index, 'title'], message: 'Título obrigatório' });
        }
        if (!trimmed(card.description)) {
          ctx.addIssue({ code: 'custom', path: ['presentation', index, 'description'], message: 'Descrição obrigatória' });
        }
      });
      // Sem título próprio a seção cairia no padrão do site ("O que é o
      // Scoliosis Day"), que não descreve a Academy.
      if (!trimmed(data.presentationTitle)) {
        ctx.addIssue({ code: 'custom', path: ['presentationTitle'], message: 'Título obrigatório quando há cards' });
      }
    }
  });

export const ACADEMY_STEP_FIELDS = {
  step1: [
    'isVisible', 'headline', 'subtitle',
    'bannerDesktopUrl', 'bannerTabletUrl', 'bannerMobileUrl',
    'cta', 'ctaLink', 'ctaButtonBg', 'ctaButtonText', 'separatorColor',
  ],
  step2: ['pricingTitle', 'priceInPerson', 'priceOnline', 'inPersonCard', 'onlineCard'],
  step3: ['presentation', 'presentationTitle', 'presentationSubtitle', 'textBlock'],
  stepVideo: ['videoBlock'],
};
