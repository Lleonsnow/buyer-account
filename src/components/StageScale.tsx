import { getStageProgress, STAGES, type StageProgress, type Status } from '../status';

const PROGRESS_LABELS: Record<StageProgress, string> = {
  done: 'Пройден',
  current: 'Сейчас',
  upcoming: 'Впереди',
};

export function StageScale({ status }: { status: Status }) {
  const progress = getStageProgress(status);

  return (
    <ol className="stages" aria-label="Этапы заявки">
      {STAGES.map(({ label }, index) => {
        const state = progress[index] ?? 'upcoming';
        const note = status === 'decision' && state === 'current' ? 'Ждём вас' : PROGRESS_LABELS[state];
        return (
          <li key={label} className={`stage stage--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="stage__joint" aria-hidden="true">
              {state === 'done' ? '✓' : index + 1}
            </span>
            <span className="stage__label">{label}</span>
            <span className="stage__note">{note}</span>
          </li>
        );
      })}
    </ol>
  );
}
