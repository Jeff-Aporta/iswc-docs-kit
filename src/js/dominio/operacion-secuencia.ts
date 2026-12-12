/**
 * operacion-secuencia.ts — el flujo de cada endpoint, como diagrama de secuencia.
 *
 * El JSON es el que entiende el motor de diagramas del kit (`iswd-sequence-diagram`, plugin del
 * `iswc-data-kit`): actores, mensajes y fragmentos. Lo arma el dominio (sin DOM) y lo pinta quien
 * tenga el tag definido; si el plugin no está en la página, la ficha sigue valiendo.
 *
 * Dueño: este repo (iswc-docs-kit) es el único dueño del visor de API; el flujo va con él.
 */

export type SequenceActor = { id: string; label: string; icon: string; kind: string };

export type SequenceMessage = { id: string; from: string; to: string; label: string; kind: string; step: number; stepLabel: string };

export type SequenceFragment = { id: string; name: string; kind: string; messages: string[]; span: string; condition: string };

export type SequenceDiagram = { title: string; actors: SequenceActor[]; messages: SequenceMessage[]; fragments: SequenceFragment[] };

export type OperationSequence = { sequence: SequenceDiagram };

/** La operación, en lo que el diagrama necesita saber de ella. */
export type SequenceOperation = {
  method: string;
  path: string;
  summary?: string;
  controller?: string;
  session?: boolean;
  permission?: string;
  responses?: Record<string, { description?: string }>;
};

/** Respuesta concreta del diagrama: código y su descripción. */
function respuestasDe(op: SequenceOperation): Array<{ code: string; description: string }> {
  const out = Object.entries(op.responses ?? {}).map(([code, r]) => ({ code, description: String(r?.description ?? '') }));
  return out.length ? out : [{ code: '200', description: 'OK' }];
}

/**
 * Flujo de una operación: cliente → server → permiso → controller → respuestas.
 * Las fallas van en un fragmento `alt`; las exitosas, en línea recta.
 */
export function buildOperationSequence(op: SequenceOperation, server = 'API'): OperationSequence {
  const [clase, metodo] = String(op.controller ?? '').split('.');
  const actors: SequenceActor[] = [
    { id: 'C', label: 'Cliente', icon: 'mdi:monitor-cellphone', kind: 'participant' },
    { id: 'S', label: server, icon: 'mdi:server', kind: 'participant' },
    ...(clase ? [{ id: 'K', label: clase, icon: 'mdi:cog-outline', kind: 'participant' }] : []),
  ];
  const messages: SequenceMessage[] = [];
  const msg = (from: string, to: string, label: string, kind: string): string => {
    const id = `m${messages.length + 1}`;
    messages.push({ id, from, to, label, kind, step: messages.length + 1, stepLabel: String(messages.length + 1) });
    return id;
  };
  msg('C', 'S', `${op.method.toUpperCase()} ${op.path}${op.session ? ' · Bearer JWT' : ''}`, 'sync');
  if (op.session) msg('S', 'S', op.permission ? `Permiso ${op.permission}` : 'Valida la sesión', 'self');
  if (clase) {
    msg('S', 'K', `${metodo || 'atender'}()`, 'sync');
    msg('K', 'S', 'resultado', 'reply');
  }
  const respuestas = respuestasDe(op);
  const exito = respuestas.filter((r) => /^2/.test(r.code));
  for (const r of exito.length ? exito : [{ code: '200', description: 'OK' }]) msg('S', 'C', `${r.code} ${r.description}`, 'reply');
  const errores = respuestas.filter((r) => !/^2/.test(r.code)).map((r) => msg('S', 'C', `${r.code} ${r.description}`, 'reply'));
  const fragments: SequenceFragment[] = errores.length
    ? [{ id: 'f1', name: 'alt', kind: 'alt', messages: errores, span: 'actors', condition: 'si falla' }]
    : [];
  return { sequence: { title: `${op.summary ?? op.path} (${op.method.toUpperCase()} ${op.path})`, actors, messages, fragments } };
}
