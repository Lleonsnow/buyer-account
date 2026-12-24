export const STATUSES = [
  'received',
  'matching',
  'decision',
  'agreed',
  'assembling',
  'shipped',
  'completed',
] as const;

export type Status = (typeof STATUSES)[number];
export type PaymentStatus = 'not_issued' | 'unpaid' | 'awaiting' | 'paid';

export const DEFAULT_STATUS: Status = 'matching';

export const STATUS_TITLES: Record<Status, string> = {
  received: 'Заявка получена',
  matching: 'Подбираем товары',
  decision: 'Нужно ваше решение',
  agreed: 'Заявка согласована',
  assembling: 'Собираем заказ',
  shipped: 'Заказ отгружен',
  completed: 'Заявка завершена',
};

export const PAYMENT_TITLES: Record<PaymentStatus, string> = {
  not_issued: 'Счёт ещё не выставлен',
  unpaid: 'Счёт не оплачен',
  awaiting: 'Ожидается',
  paid: 'Получена',
};

export interface OrderState {
  status: Status;
  payment: PaymentStatus;
}

// Единственная допустимая оплата для каждого статуса: собрать неоплаченный заказ нельзя.
// До согласования счёт просто не оплачен (unpaid), оплату ждём только после него (awaiting).
export const PAYMENT_BY_STATUS: Record<Status, PaymentStatus> = {
  received: 'not_issued',
  matching: 'unpaid',
  decision: 'unpaid',
  agreed: 'awaiting',
  assembling: 'paid',
  shipped: 'paid',
  completed: 'paid',
};

export interface Transition {
  from: Status;
  to: Status;
  actor: 'company' | 'buyer';
  label: string;
}

export const TRANSITIONS: readonly Transition[] = [
  { from: 'received', to: 'matching', actor: 'company', label: 'Подобрали 9 позиций' },
  { from: 'matching', to: 'decision', actor: 'company', label: 'Последний товар не нашёлся' },
  { from: 'decision', to: 'agreed', actor: 'buyer', label: 'Убрать позицию' },
  { from: 'decision', to: 'matching', actor: 'buyer', label: 'Искать дальше' },
  { from: 'agreed', to: 'assembling', actor: 'company', label: 'Поступила оплата' },
  { from: 'assembling', to: 'shipped', actor: 'company', label: 'Заказ передан в доставку' },
  { from: 'shipped', to: 'completed', actor: 'buyer', label: 'Подтвердить получение' },
];

export function transitionsFrom(status: Status, actor: Transition['actor']): Transition[] {
  return TRANSITIONS.filter((transition) => transition.from === status && transition.actor === actor);
}

export function getState(status: Status): OrderState {
  return { status, payment: PAYMENT_BY_STATUS[status] };
}

export function parseStatus(value: string | null): Status {
  return STATUSES.find((status) => status === value) ?? DEFAULT_STATUS;
}

// «Нужно ваше решение» — остановка внутри подбора, поэтому отдельного этапа у неё нет.
export const STAGES: readonly { label: string; statuses: readonly Status[] }[] = [
  { label: 'Получена', statuses: ['received'] },
  { label: 'Подбор', statuses: ['matching', 'decision'] },
  { label: 'Согласована', statuses: ['agreed'] },
  { label: 'Сборка', statuses: ['assembling'] },
  { label: 'Отгружена', statuses: ['shipped'] },
  { label: 'Завершена', statuses: ['completed'] },
];

export type StageProgress = 'done' | 'current' | 'upcoming';

export function getStageProgress(status: Status): StageProgress[] {
  const current = STAGES.findIndex((stage) => stage.statuses.includes(status));
  return STAGES.map((_, index) => {
    if (index < current || status === 'completed') return 'done';
    return index === current ? 'current' : 'upcoming';
  });
}
