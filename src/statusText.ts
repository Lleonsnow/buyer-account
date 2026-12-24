import { countPositions } from './format';
import type { OrderView } from './orderView';
import type { Status } from './status';

export interface StatusText {
  now: string;
  next: string;
  action: string | null;
}

export function getStatusText(status: Status, view: OrderView): StatusText {
  const missing = view.unmatched.map((item) => `№ ${item.id} «${item.clientName}»`).join(', ');

  switch (status) {
    case 'received':
      return {
        now: `Приняли ${countPositions(view.activeCount)} и начинаем искать товары у поставщиков.`,
        next: 'Покажем подобранные товары, цены и сроки, затем выставим счёт.',
        action: null,
      };
    case 'matching':
      return {
        now: `Подобрали ${view.pricedCount} из ${view.activeCount} позиций. Ищем товар для позиции ${missing}.`,
        next: 'Найдём товар\u00a0— обновим сумму и счёт. Не найдём\u00a0— спросим, что делать с этой позицией.',
        action: null,
      };
    case 'decision':
      return {
        now: `Не нашли товар для позиции ${missing}. Остальные ${view.pricedCount}\u00a0готовы.`,
        next: 'Уберёте позицию\u00a0— согласуем заявку без неё, сумма останется прежней. Продолжите поиск\u00a0— вернёмся к подбору.',
        action: `Решите, что делать с позицией ${view.unmatched.map((item) => item.id).join(', ')}`,
      };
    case 'agreed':
      return {
        now: `Состав и сумма окончательные: ${countPositions(view.pricedCount)}.`,
        next: 'Получим оплату и начнём собирать заказ.',
        action: 'Скачайте счёт и оплатите его',
      };
    case 'assembling':
      return {
        now: 'Оплату получили, готовим товары к отгрузке.',
        next: 'Передадим заказ в доставку. Сроки по каждой позиции указаны в таблице.',
        action: null,
      };
    case 'shipped':
      return {
        now: 'Все товары отгружены и едут к вам.',
        next: 'Подтвердите получение, и мы завершим заявку.',
        action: 'Примите товар и сверьте его с заявкой',
      };
    case 'completed':
      return {
        now: 'Вы подтвердили получение заказа.',
        next: 'По этой заявке всё сделано. Счёт по-прежнему можно скачать.',
        action: null,
      };
  }
}
