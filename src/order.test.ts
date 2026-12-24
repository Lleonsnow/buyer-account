import { describe, expect, it } from 'vitest';
import { countPositions, formatMoney } from './format';
import { order, orderItems } from './order';
import { buildOrderView, groupByEta } from './orderView';
import {
  getStageProgress,
  getState,
  parseStatus,
  STATUSES,
  TRANSITIONS,
  type Status,
} from './status';

describe('суммы и позиции', () => {
  it('сумма каждой строки совпадает с количеством на цену', () => {
    for (const item of orderItems) {
      const expected = item.unitPriceKopecks === null ? null : item.unitPriceKopecks * item.quantity;
      expect(item.lineTotalKopecks).toBe(expected);
    }
  });

  it('исходное состояние совпадает с данными заявки', () => {
    const view = buildOrderView(orderItems, 'matching');
    expect(view.totalKopecks).toBe(order.totalKopecks);
    expect(view.pricedCount).toBe(order.processedCount);
    expect(view.activeCount).toBe(order.totalCount);
    expect(view.unmatched.map((item) => item.id)).toEqual([10]);
  });

  it('до подбора предложений и суммы нет', () => {
    const view = buildOrderView(orderItems, 'received');
    expect(view.pricedCount).toBe(0);
    expect(view.unmatched).toHaveLength(10);
  });

  it.each<Status>(['agreed', 'assembling', 'shipped', 'completed'])(
    'в статусе %s позиция 10 убрана, а сумма равна счёту',
    (status) => {
      const view = buildOrderView(orderItems, status);
      expect(view.items.filter((item) => item.isRemoved).map((item) => item.id)).toEqual([10]);
      expect(view.activeCount).toBe(9);
      expect(view.unmatched).toEqual([]);
      expect(view.totalKopecks).toBe(order.totalKopecks);
    },
  );

  it('группирует позиции по сроку отгрузки', () => {
    const groups = groupByEta(buildOrderView(orderItems, 'agreed').items);
    expect(groups.map((group) => group.count)).toEqual([7, 2]);
  });

  it('форматирует деньги и число позиций', () => {
    expect(formatMoney(13178600).replace(/\s/g, ' ')).toBe('131 786 ₽');
    expect(formatMoney(150).replace(/\s/g, ' ')).toBe('1,50 ₽');
    expect([1, 2, 9].map((n) => countPositions(n).replace(/\s/g, ' '))).toEqual([
      '1 позиция',
      '2 позиции',
      '9 позиций',
    ]);
  });
});

describe('статусы и переходы', () => {
  it('исходный статус оплаты совпадает с данными заявки', () => {
    expect(order.paymentStatus).toBe('unpaid');
    expect(getState('matching').payment).toBe('unpaid');
  });

  it('оплату ждём только после согласования', () => {
    expect(STATUSES.filter((status) => getState(status).payment === 'awaiting')).toEqual(['agreed']);
    expect(STATUSES.filter((status) => getState(status).payment === 'unpaid')).toEqual(['matching', 'decision']);
  });

  it('сборка начинается только после оплаты', () => {
    const paid = STATUSES.filter((status) => getState(status).payment === 'paid');
    expect(paid).toEqual(['assembling', 'shipped', 'completed']);
    expect(TRANSITIONS.filter((t) => t.to === 'assembling').map((t) => t.from)).toEqual(['agreed']);
  });

  it('решение покупателя ведёт к согласованию или обратно к подбору', () => {
    const targets = TRANSITIONS.filter((t) => t.from === 'decision').map((t) => t.to);
    expect(targets).toEqual(['agreed', 'matching']);
  });

  it('из начального статуса достижимы все остальные, завершённый конечен', () => {
    const reached = new Set<Status>(['received']);
    for (const status of reached) {
      TRANSITIONS.filter((t) => t.from === status).forEach((t) => reached.add(t.to));
    }
    expect(reached.size).toBe(STATUSES.length);
    expect(TRANSITIONS.some((t) => t.from === 'completed')).toBe(false);
  });

  it('неизвестный статус в адресе заменяется исходным', () => {
    expect(parseStatus('paid-by-magic')).toBe('matching');
    expect(parseStatus(null)).toBe('matching');
    expect(parseStatus('shipped')).toBe('shipped');
  });

  it('шкала: решение остаётся на этапе подбора, завершённая заявка пройдена целиком', () => {
    expect(getStageProgress('decision')).toEqual(getStageProgress('matching'));
    expect(getStageProgress('matching').slice(0, 3)).toEqual(['done', 'current', 'upcoming']);
    expect(getStageProgress('completed').every((stage) => stage === 'done')).toBe(true);
  });
});
