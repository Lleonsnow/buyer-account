import { DEFAULT_STATUS, STATUSES, STATUS_TITLES, transitionsFrom, type Status } from '../status';

interface Props {
  status: Status;
  onChange: (status: Status) => void;
}

export function DemoPanel({ status, onChange }: Props) {
  const [event] = transitionsFrom(status, 'company');
  const waitsForBuyer = transitionsFrom(status, 'buyer').length > 0;

  return (
    <aside className="demo" aria-label="Управление демонстрацией">
      <div className="demo__inner">
        <label className="demo__field">
          <span>Демо: состояние заявки</span>
          <select value={status} onChange={(e) => onChange(e.target.value as Status)}>
            {STATUSES.map((value, index) => (
              <option key={value} value={value}>
                {index + 1}. {STATUS_TITLES[value]}
              </option>
            ))}
          </select>
        </label>
        {waitsForBuyer ? (
          <p className="demo__hint">Дальше решает покупатель: кнопки в блоке статуса</p>
        ) : (
          <button type="button" className="demo__next" onClick={() => onChange(event?.to ?? DEFAULT_STATUS)}>
            {event ? `Дальше: ${event.label.toLowerCase()}` : 'Вернуться к исходному состоянию'}
          </button>
        )}
      </div>
    </aside>
  );
}
