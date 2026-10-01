// src/services/academy.js
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase.js';
import { translateRootFields, translateArrayFields } from '../utils/writeTimeTranslation.js';
import { normalizeTextBlock, normalizeVideoBlock } from '../utils/contentBlocks.js';
import { normalizePricingCard, PRICING_CARD_TRANSLATABLE_FIELDS } from '../utils/pricingCards.js';
import { deepNullifyUndefined } from '../utils/firestoreSanitize.js';

const SETTINGS_COLLECTION = 'settings';
const ACADEMY_DOC_ID = 'academy';

// Campos de texto livre traduzidos ao salvar
const ACADEMY_ROOT_TRANSLATABLE_FIELDS = [
  'headline', 'subtitle', 'cta', 'pricingTitle',
  'presentationTitle', 'presentationSubtitle'
];
const PRESENTATION_TRANSLATABLE_FIELDS = ['title', 'description'];
const TEXT_BLOCK_TRANSLATABLE_FIELDS = ['title', 'body'];
const VIDEO_BLOCK_TRANSLATABLE_FIELDS = ['title', 'subtitle'];

function normalizeContentBlocks(data) {
  const result = { ...data };
  if ('textBlock' in data) result.textBlock = normalizeTextBlock(data.textBlock);
  if ('videoBlock' in data) result.videoBlock = normalizeVideoBlock(data.videoBlock);
  if ('inPersonCard' in data) result.inPersonCard = normalizePricingCard(data.inPersonCard);
  if ('onlineCard' in data) result.onlineCard = normalizePricingCard(data.onlineCard);
  return result;
}

function sanitizeWrite(data) {
  return deepNullifyUndefined(normalizeContentBlocks(data));
}

async function translateAcademyFields(data, previous) {
  const result = await translateRootFields(data, previous, ACADEMY_ROOT_TRANSLATABLE_FIELDS);

  if (Array.isArray(data.presentation)) {
    result.presentation = await translateArrayFields(
      data.presentation,
      previous?.presentation,
      PRESENTATION_TRANSLATABLE_FIELDS,
    );
  }

  const textBlock = normalizeTextBlock(data.textBlock);
  if (textBlock) {
    result.textBlock = {
      ...textBlock,
      ...(await translateRootFields(textBlock, previous?.textBlock, TEXT_BLOCK_TRANSLATABLE_FIELDS)),
    };
  }

  const videoBlock = normalizeVideoBlock(data.videoBlock);
  if (videoBlock) {
    result.videoBlock = {
      ...videoBlock,
      ...(await translateRootFields(videoBlock, previous?.videoBlock, VIDEO_BLOCK_TRANSLATABLE_FIELDS)),
    };
  }

  for (const key of ['inPersonCard', 'onlineCard']) {
    const card = normalizePricingCard(data[key]);
    if (!card) continue;
    result[key] = {
      ...card,
      ...(await translateRootFields(card, previous?.[key], PRICING_CARD_TRANSLATABLE_FIELDS)),
    };
  }

  return result;
}

export async function fetchAcademyPage() {
  const docRef = doc(db, SETTINGS_COLLECTION, ACADEMY_DOC_ID);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
}

export async function saveAcademyPage(data) {
  const docRef = doc(db, SETTINGS_COLLECTION, ACADEMY_DOC_ID);
  const snapshot = await getDoc(docRef);
  const previous = snapshot.exists() ? snapshot.data() : null;
  const now = new Date();

  const translations = await translateAcademyFields(data, previous);

  const payload = deepNullifyUndefined({
    ...sanitizeWrite(data),
    ...translations,
    updatedAt: now,
  });

  if (import.meta.env.DEV) console.debug('[academy] saveAcademyPage payload', payload);

  await setDoc(docRef, payload, { merge: true });
}
