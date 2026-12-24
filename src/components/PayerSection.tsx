import { useState } from 'react';
import { order } from '../order';

export function PayerSection() {
  const [isOpen] = useState(() => window.matchMedia('(min-width: 640px)').matches);
  const { name, inn, kpp, address, email } = order.payer;

  return (
    <section className="payer">
      <details open={isOpen}>
        <summary>
          <h2>Реквизиты плательщика</h2>
        </summary>
        <dl>
          <div><dt>Плательщик</dt><dd>{name}</dd></div>
          <div><dt>ИНН</dt><dd>{inn}</dd></div>
          <div><dt>КПП</dt><dd>{kpp}</dd></div>
          <div><dt>Адрес</dt><dd>{address}</dd></div>
          <div><dt>Почта</dt><dd>{email}</dd></div>
        </dl>
      </details>
    </section>
  );
}
