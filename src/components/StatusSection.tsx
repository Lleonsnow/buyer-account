import { useRef } from 'react';
import { countPositions, formatEta } from '../format';
import { groupByEta, type OrderView } from '../orderView';
import { STATUS_TITLES, transitionsFrom, type Status } from '../status';
import { getStatusText } from '../statusText';
import { StageScale } from './StageScale';

interface Props {
  status: Status;
  view: OrderView;
  onChange: (status: Status) => void;
}

export function StatusSection({ status, view, onChange }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const text = getStatusText(status, view);
  const buyerActions = transitionsFrom(status, 'buyer');

  function handleAction(next: Status) {
    onChange(next);
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: 'nearest' });
  }

  return (
    <section className="status" aria-labelledby="status-title">
      <div aria-live="polite" data-fade>
        <h2 id="status-title" ref={headingRef} tabIndex={-1}>
          {STATUS_TITLES[status]}
        </h2>
        <p className="status__now">{text.now}</p>
        <div className={text.action ? 'todo todo--required' : 'todo'}>
          <p>
            {text.action ? (
              <>
                <strong>Нужно ваше действие.</strong> {text.action}.
              </>
            ) : (
              'От вас сейчас ничего не нужно.'
            )}
          </p>
          {buyerActions.length > 0 && (
            <div className="todo__buttons">
              {buyerActions.map((action, index) => (
                <button
                  key={action.to}
                  type="button"
                  className={index === 0 ? 'button' : 'button button--secondary'}
                  onClick={() => handleAction(action.to)}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="status__next">
          <strong>Что дальше.</strong> {text.next}
        </p>
        {status === 'agreed' && (
          <ul className="status__eta">
            {groupByEta(view.items).map(({ eta, count }) => (
              <li key={eta}>
                {countPositions(count)} отгрузим через {formatEta(eta)}
              </li>
            ))}
          </ul>
        )}
      </div>
      <StageScale status={status} />
    </section>
  );
}
