import invoiceUrl from '../../materials/invoice-demo.pdf?url';
import { countPositions, formatMoney } from '../format';
import { order } from '../order';
import type { OrderView } from '../orderView';
import { PAYMENT_TITLES, type OrderState } from '../status';

interface Props {
  state: OrderState;
  view: OrderView;
}

export function InvoiceSection({ state, view }: Props) {
  const { payment } = state;
  const isPartial = view.unmatched.length > 0;

  if (payment === 'not_issued') {
    return (
      <section className="invoice" aria-labelledby="invoice-title">
        <h2 id="invoice-title">Сумма и счёт</h2>
        <p className="invoice__empty">Суммы пока нет</p>
        <p>Посчитаем её, когда подберём товары. Тогда же здесь появится счёт.</p>
        <PaymentStatusRow state={state} />
      </section>
    );
  }

  return (
    <section className="invoice" aria-labelledby="invoice-title">
      <h2 id="invoice-title">
        {isPartial
          ? `Итого по ${view.pricedCount} из ${view.activeCount} позиций`
          : `Итого за ${countPositions(view.pricedCount)}`}
      </h2>
      <p className="invoice__total">{formatMoney(view.totalKopecks)}</p>
      {isPartial && (
        <p className="invoice__warning">
          Сумма может измениться: позиция {view.unmatched.map((item) => item.id).join(', ')} ещё без цены и сюда не
          входит.
        </p>
      )}
      <PaymentStatusRow state={state} />
      <a className="button invoice__download" href={invoiceUrl} download={order.invoice.filename}>
        Скачать счёт (PDF)
      </a>
      <p className="invoice__note" data-fade>
        {isPartial
          ? `Счёт ${order.invoice.number} только на ${countPositions(view.pricedCount)}. Платить сейчас не обязательно: можно дождаться конца подбора.`
          : `Счёт ${order.invoice.number} выставлен во время подбора: состав и сумма верны, но в примечаниях остались прежние статусы позиции 10 и оплаты.`}
      </p>
      <p className="invoice__note">Счёт учебный, настоящие деньги по нему не переводите.</p>
    </section>
  );
}

function PaymentStatusRow({ state }: { state: OrderState }) {
  return (
    <p className={`payment payment--${state.payment}`} data-fade>
      Оплата: <strong>{PAYMENT_TITLES[state.payment].toLowerCase()}</strong>
    </p>
  );
}
