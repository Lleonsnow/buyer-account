import type { OrderItem } from './order';
import type { Status } from './status';

export interface Offer {
  name: string;
  sku: string | null;
  unitPriceKopecks: number;
  lineTotalKopecks: number;
  shippingEta: string | null;
}

export interface ItemView {
  id: number;
  clientName: string;
  quantity: number;
  unit: string;
  offer: Offer | null;
  isRemoved: boolean;
}

export interface OrderView {
  items: ItemView[];
  pricedCount: number;
  activeCount: number;
  unmatched: ItemView[];
  totalKopecks: number;
}

const AFTER_DECISION: readonly Status[] = ['agreed', 'assembling', 'shipped', 'completed'];

function getOffer(item: OrderItem): Offer | null {
  if (item.supplierName === null || item.unitPriceKopecks === null) return null;
  return {
    name: item.supplierName,
    sku: item.supplierSku,
    unitPriceKopecks: item.unitPriceKopecks,
    lineTotalKopecks: item.unitPriceKopecks * item.quantity,
    shippingEta: item.shippingEta,
  };
}

export function buildOrderView(items: readonly OrderItem[], status: Status): OrderView {
  const views = items.map((item): ItemView => {
    const offer = status === 'received' ? null : getOffer(item);
    return {
      id: item.id,
      clientName: item.clientName,
      quantity: item.quantity,
      unit: item.unit,
      offer,
      isRemoved: offer === null && AFTER_DECISION.includes(status),
    };
  });
  const active = views.filter((item) => !item.isRemoved);

  return {
    items: views,
    pricedCount: active.filter((item) => item.offer !== null).length,
    activeCount: active.length,
    unmatched: active.filter((item) => item.offer === null),
    totalKopecks: active.reduce((sum, item) => sum + (item.offer?.lineTotalKopecks ?? 0), 0),
  };
}

export function groupByEta(items: readonly ItemView[]): { eta: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const { offer } of items) {
    if (offer?.shippingEta) counts.set(offer.shippingEta, (counts.get(offer.shippingEta) ?? 0) + 1);
  }
  return Array.from(counts, ([eta, count]) => ({ eta, count }));
}
