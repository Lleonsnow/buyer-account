const NBSP = '\u00a0';
const WORD_JOINER = '\u2060';

export function formatMoney(kopecks: number): string {
  const hasKopecks = kopecks % 100 !== 0;
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: hasKopecks ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(kopecks / 100);
}

const pluralRules = new Intl.PluralRules('ru-RU');

export function countPositions(count: number): string {
  const forms: Partial<Record<Intl.LDMLPluralRule, string>> = {
    one: 'позиция',
    few: 'позиции',
  };
  return `${count}${NBSP}${forms[pluralRules.select(count)] ?? 'позиций'}`;
}

export function formatName(name: string): string {
  return name.replace(/(\d) (мм|м)(?![а-яё])/g, `$1${NBSP}$2`);
}

export function formatEta(eta: string): string {
  return eta.replace(/(\d)-(\d)/, `$1${WORD_JOINER}–${WORD_JOINER}$2`).replace(/ (?=рабоч)/, NBSP);
}
