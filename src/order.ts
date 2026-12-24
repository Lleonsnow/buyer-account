import data from '../materials/order.json';

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
}

export const order = data;
export const orderItems: OrderItem[] = data.items;

export const itemNotes: Record<number, string> = {
  8: 'Класс жёсткости в заявке не указан, предложен SN4.',
};
