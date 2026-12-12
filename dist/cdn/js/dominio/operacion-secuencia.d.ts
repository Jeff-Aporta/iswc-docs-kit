/**
 * operacion-secuencia.ts — el flujo de cada endpoint, como diagrama de secuencia.
 *
 * El JSON es el que entiende el motor de diagramas del kit (`iswd-sequence-diagram`, plugin del
 * `iswc-data-kit`): actores, mensajes y fragmentos. Lo arma el dominio (sin DOM) y lo pinta quien
 * tenga el tag definido; si el plugin no está en la página, la ficha sigue valiendo.
 *
 * Dueño: este repo (iswc-docs-kit) es el único dueño del visor de API; el flujo va con él.
 */
export type SequenceActor = {
    id: string;
    label: string;
    icon: string;
    kind: string;
};
export type SequenceMessage = {
    id: string;
    from: string;
    to: string;
    label: string;
    kind: string;
    step: number;
    stepLabel: string;
};
export type SequenceFragment = {
    id: string;
    name: string;
    kind: string;
    messages: string[];
    span: string;
    condition: string;
};
export type SequenceDiagram = {
    title: string;
    actors: SequenceActor[];
    messages: SequenceMessage[];
    fragments: SequenceFragment[];
};
export type OperationSequence = {
    sequence: SequenceDiagram;
};
/** La operación, en lo que el diagrama necesita saber de ella. */
export type SequenceOperation = {
    method: string;
    path: string;
    summary?: string;
    controller?: string;
    session?: boolean;
    permission?: string;
    responses?: Record<string, {
        description?: string;
    }>;
};
/**
 * Flujo de una operación: cliente → server → permiso → controller → respuestas.
 * Las fallas van en un fragmento `alt`; las exitosas, en línea recta.
 */
export declare function buildOperationSequence(op: SequenceOperation, server?: string): OperationSequence;
