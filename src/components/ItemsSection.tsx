import { formatEta, formatMoney, formatName } from '../format';
import { itemNotes } from '../order';
import type { ItemView, OrderView } from '../orderView';
import { getState, type Status } from '../status';

interface Props {
  status: Status;
  view: OrderView;
}

export function ItemsSection({ status, view }: Props) {
  return (
    <section className="items" aria-labelledby="items-title">
      <h2 id="items-title">Позиции заявки</h2>
      <p className="items__hint">
        Названия в заявке и у поставщика могут отличаться. Например, Ду110 и DN110 — это один и тот же диаметр.
      </p>
      {/* Роли заданы явно: на узком экране display: grid убирает у таблицы встроенную семантику. */}
      <table role="table" aria-labelledby="items-title">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader">№</th>
            <th role="columnheader">Вы запросили</th>
            <th role="columnheader">Мы предлагаем</th>
            <th role="columnheader" className="num">Количество</th>
            <th role="columnheader" className="num">Цена</th>
            <th role="columnheader" className="num">Сумма</th>
            <th role="columnheader">Отгрузка</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {view.items.map((item) => (
            <ItemRow key={item.id} item={item} status={status} />
          ))}
        </tbody>
      </table>
    </section>
  );
}

function ItemRow({ item, status }: { item: ItemView; status: Status }) {
  const { offer, isRemoved } = item;
  const modifier = isRemoved ? 'item--removed' : offer ? '' : 'item--pending';
  const noPrice = isRemoved ? 'Не входит в заказ' : 'Пока нет цены';
  const note = offer && itemNotes[item.id];

  return (
    <tr role="row" className={`item ${modifier}`}>
      <td role="cell" className="item__id">{item.id}</td>
      <td role="cell" className="item__client" data-label="Вы запросили">{formatName(item.clientName)}</td>
      <td role="cell" className="item__offer" data-label="Мы предлагаем">
        {offer ? (
          <>
            <span className="item__name">{formatName(offer.name)}</span>
            <span className="item__sku">Артикул {offer.sku}</span>
            {note && (
              <span className="item__note">
                {note}
                {getState(status).payment === 'awaiting' && ' Если нужен другой, сообщите менеджеру до оплаты.'}
              </span>
            )}
          </>
        ) : (
          <NoOffer isRemoved={isRemoved} status={status} />
        )}
      </td>
      <td role="cell" className="num" data-label="Кол-во">
        {item.quantity} {item.unit}
      </td>
      {offer ? (
        <>
          <td role="cell" className="num" data-label="Цена">{formatMoney(offer.unitPriceKopecks)}</td>
          <td role="cell" className="num item__total" data-label="Сумма">{formatMoney(offer.lineTotalKopecks)}</td>
        </>
      ) : (
        <td role="cell" className="num item__no-price" colSpan={2} data-label="Цена и сумма">{noPrice}</td>
      )}
      <td role="cell" className="item__eta" data-label="Отгрузка">{getShippingText(item, status)}</td>
    </tr>
  );
}

function NoOffer({ isRemoved, status }: { isRemoved: boolean; status: Status }) {
  if (isRemoved) return <strong>Убрана по вашему решению</strong>;
  if (status === 'decision') return <strong>Товар не нашли, ждём вашего решения</strong>;
  return <strong>Подбираем товар</strong>;
}

function getShippingText({ offer, isRemoved }: ItemView, status: Status): string {
  if (isRemoved) return 'Не отгружается';
  if (!offer?.shippingEta) return 'Срок назовём после подбора';
  if (status === 'shipped') return 'Отгружена';
  if (status === 'completed') return 'Получена';
  return formatEta(offer.shippingEta);
}
