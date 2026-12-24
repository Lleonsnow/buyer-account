// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { PAYMENT_BY_STATUS, STATUS_TITLES, STATUSES, type Status } from './status';

function openPage(status?: Status) {
  window.history.replaceState(null, '', status ? `/?status=${status}` : '/');
  return render(<App />);
}

const statusTitle = () => document.querySelector('#status-title')?.textContent;
const getRow = (id: number) => screen.getAllByRole('row')[id]!;
const text = (element: Element | null) => element?.textContent?.replace(/\s/g, ' ') ?? '';

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('экран заявки', () => {
  it('без параметра открывает состояние из данных: 9 из 10, не оплачено', () => {
    openPage();
    expect(statusTitle()).toBe('Подбираем товары');
    expect(screen.getByRole('heading', { name: 'Итого по 9 из 10 позиций' })).toBeTruthy();
    expect(text(document.querySelector('.invoice__total'))).toBe('131 786 ₽');
    expect(screen.getByText(/Сумма может измениться/)).toBeTruthy();
  });

  it('позиция без предложения не выглядит бесплатной', () => {
    openPage('matching');
    const row = within(getRow(10));
    expect(row.getByText('Подбираем товар')).toBeTruthy();
    expect(row.getByText('Пока нет цены')).toBeTruthy();
    expect(text(getRow(10))).not.toMatch(/₽/);
  });

  it('показывает запрос покупателя рядом с товаром поставщика', () => {
    openPage('matching');
    const row = text(getRow(1));
    expect(row).toContain('Труба НПВХ для наружной канализации SN4 Ду110, 3 м');
    expect(row).toContain('Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм');
    expect(row).toContain('16 304 ₽');
  });

  it.each(STATUSES)('в статусе %s счёт доступен только после выставления', (status) => {
    openPage(status);
    expect(statusTitle()).toBe(STATUS_TITLES[status]);
    const link = screen.queryByRole('link', { name: /Скачать счёт/ });
    if (PAYMENT_BY_STATUS[status] === 'not_issued') {
      expect(link).toBeNull();
    } else {
      expect(link?.getAttribute('download')).toBe('invoice-demo.pdf');
      expect(link?.getAttribute('href')).toMatch(/invoice-demo.*\.pdf/);
    }
  });

  it.each(STATUSES)('в статусе %s просит о действии, только когда оно нужно', (status) => {
    openPage(status);
    const needsAction = ['decision', 'agreed', 'shipped'].includes(status);
    expect(screen.queryByText('Нужно ваше действие.') !== null).toBe(needsAction);
    expect(screen.queryByText('От вас сейчас ничего не нужно.') !== null).toBe(!needsAction);
  });

  it.each<[Status, string]>([
    ['received', 'Оплата: счёт ещё не выставлен'],
    ['matching', 'Оплата: счёт не оплачен'],
    ['decision', 'Оплата: счёт не оплачен'],
    ['agreed', 'Оплата: ожидается'],
    ['assembling', 'Оплата: получена'],
  ])('в статусе %s пишет «%s»', (status, payment) => {
    openPage(status);
    expect(text(document.querySelector('.payment'))).toBe(payment);
    expect(screen.queryByText(/Платить сейчас не обязательно/) !== null).toBe(payment.includes('не оплачен'));
  });

  it('просит сверить класс жёсткости до оплаты, но не после неё', () => {
    openPage('agreed');
    expect(text(getRow(8))).toContain('Проверьте до оплаты, подходит ли он вам');
    expect(text(document.body)).not.toMatch(/менеджер/i);
    cleanup();
    openPage('assembling');
    expect(text(getRow(8))).toContain('предложен SN4');
    expect(text(getRow(8))).not.toContain('до оплаты');
  });
});

describe('действия', () => {
  it('покупатель убирает позицию: заявка согласована, сумма прежняя, фокус на статусе', async () => {
    openPage('decision');
    await userEvent.click(screen.getByRole('button', { name: 'Убрать позицию' }));
    expect(statusTitle()).toBe('Заявка согласована');
    expect(window.location.search).toBe('?status=agreed');
    expect(text(document.querySelector('.invoice__total'))).toBe('131 786 ₽');
    expect(within(getRow(10)).getByText('Убрана по вашему решению')).toBeTruthy();
    expect(document.activeElement?.id).toBe('status-title');
  });

  it('покупатель просит искать дальше: заявка возвращается в подбор', async () => {
    openPage('decision');
    await userEvent.click(screen.getByRole('button', { name: 'Искать дальше' }));
    expect(statusTitle()).toBe('Подбираем товары');
  });

  it('кнопка «Дальше» проводит по всему пути и возвращает к исходному состоянию', async () => {
    openPage('received');
    const seen = [statusTitle()];
    for (let step = 1; step < STATUSES.length; step += 1) {
      await userEvent.click(screen.getByRole('button', { name: /^Дальше:/ }));
      seen.push(statusTitle());
    }
    expect(seen).toEqual(STATUSES.map((status) => STATUS_TITLES[status]));
    await userEvent.click(screen.getByRole('button', { name: 'Вернуться к исходному состоянию' }));
    expect(statusTitle()).toBe('Подбираем товары');
  });

  it('быстрые клики подряд не теряются', () => {
    openPage('received');
    const button = screen.getByRole('button', { name: /^Дальше:/ });
    for (let step = 0; step < 6; step += 1) act(() => button.click());
    expect(statusTitle()).toBe('Заявка завершена');
    expect(window.location.search).toBe('?status=completed');
  });

  it('номера есть только у этапов шкалы, в списке состояний их нет', () => {
    openPage('decision');
    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(STATUSES.map((status) => STATUS_TITLES[status]));
    expect(text(document.querySelector('[aria-current="step"]'))).toBe('2ПодборЖдём вас');
  });

  it('список состояний и переход по истории меняют экран', async () => {
    openPage('matching');
    await userEvent.selectOptions(screen.getByRole('combobox'), 'shipped');
    expect(statusTitle()).toBe('Заказ отгружен');
    act(() => {
      window.history.replaceState(null, '', '/?status=received');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(statusTitle()).toBe('Заявка получена');
    expect(screen.getByText('Суммы пока нет')).toBeTruthy();
  });
});
