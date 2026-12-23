// Una respuesta siempre es una lista de índices ORIGINALES (sin barajar):
//   single / multi → opciones elegidas · order → elementos en el orden tocado · match → elección para cada pareja
// "order" es la permutación con la que se muestran las opciones.

export function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Textos que se muestran como opciones, en su orden original. */
export function optionsOf(q) {
  if (q.type === 'order') return q.items;
  if (q.type === 'match') return q.pairs.map(([task]) => task);
  return [...q.ok, ...q.no];
}

export function makeOrder(q) {
  const idx = optionsOf(q).map((_, i) => i);
  let order = shuffle(idx);
  // Un ejercicio de ordenar no debe aparecer ya resuelto.
  while (q.type === 'order' && order.every((v, i) => v === i)) order = shuffle(idx);
  return order;
}

export function correctAnswer(q) {
  if (q.type === 'order') return q.items.map((_, i) => i);
  if (q.type === 'match') return q.pairs.map(([, choice]) => choice);
  return q.ok.map((_, i) => i);
}

export function isComplete(q, answer = []) {
  if (q.type === 'match') return q.pairs.every((_, i) => answer[i] != null);
  return answer.length === correctAnswer(q).length;
}

export function isCorrect(q, answer = []) {
  if (!isComplete(q, answer)) return false;
  const right = correctAnswer(q);
  if (q.type === 'order' || q.type === 'match') return right.every((v, i) => answer[i] === v);
  return right.every((v) => answer.includes(v));
}

/** Respuesta en texto, para la corrección. */
export function answerText(q, answer = []) {
  if (q.type === 'match') return q.pairs.map(([task], i) => `${task} → ${q.choices[answer[i]] ?? 'sin responder'}`);
  const texts = optionsOf(q);
  if (q.type === 'order') return answer.map((v, i) => `${i + 1}. ${texts[v]}`);
  return answer.map((v) => texts[v]);
}
