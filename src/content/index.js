import { herramientas } from './herramientas.js';
import { casos } from './casos.js';
import { conceptos } from './conceptos.js';

export const DOMAINS = {
  1: { name: 'Fundamentos de IA y ML', weight: 0.2 },
  2: { name: 'Fundamentos de IA generativa', weight: 0.24 },
  3: { name: 'Aplicaciones de modelos fundacionales', weight: 0.28 },
  4: { name: 'IA responsable', weight: 0.14 },
  5: { name: 'Seguridad, cumplimiento y gobernanza', weight: 0.14 },
};

const build = (topic) => ({
  ...topic,
  questions: topic.questions.map((q, i) => ({
    ...q,
    id: `${topic.id}-${i + 1}`,
    topicId: topic.id,
    d: q.d || topic.d,
    type: q.type || (q.ok.length > 1 ? 'multi' : 'single'),
  })),
  cards: topic.cards.map(([front, back, tip]) => ({ front, back, tip, topic: topic.title })),
});

export const GROUPS = [
  { id: 'herramientas', title: '¿Qué herramienta uso?', topics: [...casos, ...herramientas].map(build) },
  { id: 'conceptos', title: 'Conceptos', topics: conceptos.map(build) },
];
export const TOPICS = GROUPS.flatMap((g) => g.topics);
export const QUESTIONS = TOPICS.flatMap((t) => t.questions);
export const BY_ID = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
export const TOOL_QUESTIONS = GROUPS[0].topics.flatMap((t) => t.questions);
