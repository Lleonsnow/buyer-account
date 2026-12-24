import { useRef } from 'react';
import { DemoPanel } from './components/DemoPanel';
import { InvoiceSection } from './components/InvoiceSection';
import { ItemsSection } from './components/ItemsSection';
import { PayerSection } from './components/PayerSection';
import { StatusSection } from './components/StatusSection';
import { order, orderItems } from './order';
import { buildOrderView } from './orderView';
import { getState } from './status';
import { useSmoothChange } from './useSmoothChange';
import { useStatus } from './useStatus';

export function App() {
  const [status, setStatus] = useStatus();
  const sheetRef = useRef<HTMLElement>(null);
  useSmoothChange(sheetRef, status);
  const state = getState(status);
  const view = buildOrderView(orderItems, status);

  return (
    <>
      <DemoPanel status={status} onChange={setStatus} />
      <div className="page">
        <header className="header">
          <h1>Заявка № {order.number}</h1>
          <p>Покупатель: {order.payer.name}. Все данные учебные.</p>
        </header>
        <main className="sheet" ref={sheetRef}>
          <StatusSection status={status} view={view} onChange={setStatus} />
          <InvoiceSection state={state} view={view} />
          <ItemsSection status={status} view={view} />
          <PayerSection />
        </main>
      </div>
    </>
  );
}
