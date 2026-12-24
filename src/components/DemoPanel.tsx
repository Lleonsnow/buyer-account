import { DEFAULT_STATUS, STATUSES, STATUS_TITLES, TRANSITIONS, type Status } from '../status';

interface Props {
  status: Status;
  onChange: (status: Status) => void;
}

export function DemoPanel({ status, onChange }: Props) {
  const next = TRANSITIONS.find((transition) => transition.from === status);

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
        <button type="button" className="demo__next" onClick={() => onChange(next?.to ?? DEFAULT_STATUS)}>
          {next ? `Дальше: ${next.label.toLowerCase()}` : 'Вернуться к исходному состоянию'}
        </button>
      </div>
    </aside>
  );
}
