import order from '../materials/order.json';

export function App() {
  const { filename } = order.invoice;

  return (
    <main>
      <h1>Заявка № {order.number}</h1>
      <a href={`${import.meta.env.BASE_URL}${filename}`} download={filename}>
        Скачать счёт
      </a>
    </main>
  );
}
