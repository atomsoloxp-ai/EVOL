import { useEffect, useState } from 'react';
import {
  Dumbbell,
  Moon,
  Leaf,
  Droplet,
  Target,
  Play,
  Pause,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useEvolStore } from '../lib/storage/persistent-store';
import { getLocalDateString } from '../lib/engines/streak-engine';
import type { WorkoutExercise, WorkoutSet } from '../types/events';
import type { RewardGrantRecord, SystemQuest } from '../types/rpg';
import { WorkoutLoggerModal } from './WorkoutLoggerModal';
import { QuestSection } from './QuestSection';
import { RecoveryLoggerModal } from './RecoveryLoggerModal';

function formatEnum(value: string) {
  return value.replace(/_/g, ' ');
}

const percentage = (value: number, target: number) =>
  Math.max(0, Math.min(100, Math.round((100 * value) / Math.max(1, target))));

function Bar({ value, target, blue = false }: { value: number; target: number; blue?: boolean }) {
  return (
    <div className={'progress-bar' + (blue ? ' blue' : '')}>
      <span style={{ width: percentage(value, target) + '%' }} />
    </div>
  );
}

function Plan() {
  const store = useEvolStore();
  const ctx = store.getSynthesizedState();
  const plan = ctx.assignedSessionPlan ?? ctx.nextSessionPlan;
  const today = new Date();
  const current = (today.getDay() + 6) % 7;
  const [selected, choose] = useState(current);
  const [reason, showReason] = useState(false);
  const days = Array.from(
    { length: 7 },
    (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - current + i)
  );
  const preferred = (date: Date) => store.profile.preferredTrainingDays.includes(date.getDay());
  const selectedDate = days[selected];
  const selectedKey = getLocalDateString(selectedDate);
  const selectedWorkouts = store.training.workoutHistory.filter(
    (w) => w.date && getLocalDateString(new Date(w.date)) === selectedKey
  );

  const nextTrainingIdx = days.findIndex((d, i) => i > selected && preferred(d));
  const fallbackTrainingIdx = days.findIndex((d) => preferred(d));

  return (
    <>
      <div className="card mb">
        <div className="week-strip" data-tour="week">
          {days.map((date, i) => (
            <button
              key={i}
              type="button"
              className={'day ' + (selected === i ? 'active ' : '') + (!preferred(date) ? 'rest' : '')}
              aria-label={`${date.toLocaleDateString(undefined, { weekday: 'long' })}, ${preferred(date) ? 'training' : 'rest'} day`}
              aria-pressed={selected === i}
              onClick={() => choose(i)}
            >
              {date.toLocaleDateString(undefined, { weekday: 'short' })}
              <strong>{date.getDate()}</strong>
              {preferred(date) ? <Dumbbell size={16} className="icon" /> : <Moon size={16} className="icon" />}
            </button>
          ))}
        </div>
        <p className="small mt">
          Week of {days[0].toLocaleDateString(undefined, { month: 'long', day: 'numeric' })} · Based on your preferred training days
        </p>
      </div>

      {!preferred(selectedDate) && selected !== current ? (
        <section className="card" data-tour="prescription">
          <div className="card-header">
            <h2>A deliberate rest day</h2>
          </div>
          <div className="row wrap mb">
            <span className="pill good">REST DAY</span>
            <span className="pill local">No mandatory lifting quest</span>
          </div>
          <p>
            There is no assigned strength session on{' '}
            {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}. Keep your routine flexible; a missed training day can be rescheduled explicitly.
          </p>
          <div className="hint mb">
            Rest is part of adherence. You do not need to log a fake workout to protect a fitness streak.
          </div>
          <div className="row wrap">
            <a className="button" href="#recovery">
              Log your recovery
            </a>
            <button
              type="button"
              className="button secondary"
              onClick={() => choose(nextTrainingIdx >= 0 ? nextTrainingIdx : fallbackTrainingIdx >= 0 ? fallbackTrainingIdx : current)}
            >
              Choose next training day
            </button>
          </div>
        </section>
      ) : selected !== current || !plan ? (
        <section className="card" data-tour="prescription">
          <div className="card-header">
            <h2>{preferred(selectedDate) ? 'Scheduled training day' : 'A deliberate rest day'}</h2>
          </div>
          <div className="row wrap mb">
            <span className={`pill ${selectedWorkouts.length > 0 ? 'good' : 'local'}`}>
              {selectedWorkouts.length > 0
                ? `${selectedWorkouts.length} session${selectedWorkouts.length > 1 ? 's' : ''} logged`
                : selected < current
                ? 'Past date'
                : 'Upcoming'}
            </span>
          </div>
          <p>
            {selectedWorkouts.length > 0
              ? `You recorded ${selectedWorkouts.length} session${selectedWorkouts.length > 1 ? 's' : ''} on this day. Open Activity history to inspect details.`
              : preferred(selectedDate)
              ? 'This is a preferred training day. Today’s assigned prescription stays linked to today.'
              : 'No strength session assigned today. Use this day for recovery or review your history.'}
          </p>
          <div className="row wrap">
            <a className="button" href={selectedWorkouts.length > 0 ? '#history' : '#calendar'}>
              {selectedWorkouts.length > 0 ? 'View activity history' : 'Open activity calendar'}
            </a>
            <button type="button" className="button secondary" onClick={() => choose(current)}>
              Return to today
            </button>
          </div>
        </section>
      ) : (
        <div className="grid split">
          <section className="card" data-tour="prescription">
            <div className="row between wrap mb">
              <span className="pill good">ASSIGNED · VERSION {plan.version ?? 1}</span>
              <span className="pill local">Self-reported activity accepted</span>
            </div>
            <h2>{plan.sessionName}</h2>
            <p>
              {plan.plannedDurationMinutes} minutes · {formatEnum(plan.focus.toLowerCase())}
            </p>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Movement</th>
                    <th>Prescription</th>
                    <th>Effort</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.exercises.map((ex, i) => (
                    <tr key={ex.exerciseId || i}>
                      <td>
                        <strong>{ex.exerciseName}</strong>
                        <span className="source-note">{ex.muscleGroup}</span>
                      </td>
                      <td>
                        {ex.targetSets} × {ex.targetRepRange.join('–')}
                        <br />
                        <small>
                          {ex.isBodyweight
                            ? 'Bodyweight'
                            : ex.suggestedWeightKg != null
                            ? `${ex.suggestedWeightKg} kg estimate`
                            : 'Calibrate load'}
                        </small>
                      </td>
                      <td>
                        RPE {ex.rpeTarget}
                        <br />
                        <small>{ex.restSeconds} s rest</small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="row wrap mt" data-tour="start-session">
              <a href="#workout" className="button">
                <Play size={16} className="icon" /> Open workout draft
              </a>
              <button
                type="button"
                className="button secondary"
                onClick={() => showReason(!reason)}
                aria-expanded={reason}
              >
                Why this session?
              </button>
            </div>
            {reason && <p className="hint mt">{plan.rationale}</p>}
          </section>

          <div className="stack">
            <section className="card">
              <div className="card-header">
                <h2>Why this plan?</h2>
              </div>
              <p>{plan.rationale}</p>
              <div className="stack" style={{ gap: 10 }}>
                {plan.adjustmentNotes.map((n, i) => (
                  <div key={i} className="hint">
                    {n}
                  </div>
                ))}
              </div>
            </section>
            <section className="card flat">
              <div className="card-header">
                <h2>Assignment vs recommendation</h2>
              </div>
              <p className="small">
                Today’s assigned prescription is a stable record. A later recovery check-in can update the next recommendation without rewriting what you completed.
              </p>
              <span className="pill good">{ctx.nextSessionPlan?.sessionName ?? 'Awaiting next recommendation'}</span>
            </section>
          </div>
        </div>
      )}
    </>
  );
}

function Workout() {
  const s = useEvolStore();
  const ctx = s.getSynthesizedState();
  const plan = ctx.assignedSessionPlan ?? ctx.nextSessionPlan;
  const pending = s.pendingTimerReview;
  const timer = s.activeWorkoutTimer;
  const key = [
    'evol_performed_draft',
    s.profile.id,
    plan?.dateKey ?? new Date().toDateString(),
    plan?.planId ?? plan?.sessionName,
    plan?.version,
  ].join(':');

  const [entries, setEntries] = useState<WorkoutExercise[]>(() => {
    const initial =
      pending?.exercises ??
      (plan?.exercises ?? []).map((ex) => ({
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        muscleGroup: ex.muscleGroup,
        sets: Array.from({ length: ex.targetSets }, () => ({
          weightKg: ex.isBodyweight ? 0 : ex.suggestedWeightKg ?? 0,
          reps: ex.targetRepRange[0],
          rpe: ex.rpeTarget,
          confirmed: false,
        })),
      }));
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (
        Array.isArray(saved) &&
        saved.length === initial.length &&
        saved.every(
          (e, i) =>
            e?.exerciseId === initial[i].exerciseId &&
            Array.isArray(e.sets) &&
            e.sets.length === initial[i].sets.length &&
            e.sets.every((v: WorkoutSet) => v && Number.isFinite(v.reps) && Number.isFinite(v.weightKg))
        )
      ) {
        return saved;
      }
    } catch {
      /* Draft storage is optional. */
    }
    return initial;
  });

  const [sessionName, setSessionName] = useState(pending?.sessionName ?? plan?.sessionName ?? 'Daily Workout');
  const [duration, setDuration] = useState(pending?.measuredDurationMinutes ?? 1);
  const [note, setNote] = useState('');
  const [warn, setWarn] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [, tick] = useState(0);

  useEffect(() => {
    if (!timer?.isRunning) return;
    const id = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [timer?.isRunning]);

  function update(i: number, j: number, patch: Partial<WorkoutSet>) {
    const next = entries.map((e, k) => (k !== i ? e : { ...e, sets: e.sets.map((v, k) => (k === j ? { ...v, ...patch } : v)) }));
    setEntries(next);
    setWarn('');
    setSavedNotice('');
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* Still editable in memory. */
    }
  }

  const seconds =
    pending?.elapsedSeconds ??
    Math.floor(((timer?.elapsedMs ?? 0) + (timer?.isRunning && timer.startedAt ? Math.max(0, Date.now() - timer.startedAt) : 0)) / 1000);
  const confirmedSets = entries.flatMap((e) => e.sets.filter((v) => v.confirmed));
  const count = confirmedSets.length;
  const questId = timer?.questId ?? s.quests.find((q) => q.category === 'MAIN_QUEST')?.id ?? 'manual-session';

  function review() {
    if (!count) {
      setWarn('Confirm at least one performed set. A running timer alone is not activity evidence.');
      return;
    }
    const invalid = confirmedSets.some(
      (v) =>
        !Number.isFinite(v.weightKg) ||
        v.weightKg < 0 ||
        !Number.isInteger(v.reps) ||
        v.reps < 1 ||
        v.reps > 100 ||
        (v.rpe != null && (!Number.isFinite(v.rpe) || v.rpe < 1 || v.rpe > 10))
    );
    if (invalid) {
      setWarn('Check load (≥ 0), whole repetitions (1–100), and RPE (1–10) on confirmed sets.');
      return;
    }
    const p = s.finishWorkoutTimerForReview(questId);
    if (p) {
      setSessionName(p.sessionName);
      setDuration(p.measuredDurationMinutes);
      setWarn('');
    }
  }

  function save() {
    if (!pending || !count) return;
    s.submitTimerWorkoutReview({
      name: sessionName.trim() || pending.sessionName,
      durationMinutes: duration,
      durationEditedReason: note.trim() || undefined,
      exercises: entries,
    });
    if (!useEvolStore.getState().pendingTimerReview) {
      setEntries(entries.map((ex) => ({ ...ex, sets: ex.sets.map((v) => ({ ...v, confirmed: false })) })));
      try {
        localStorage.removeItem(key);
      } catch {
        /* ignore */
      }
      setNote('');
      setSavedNotice('Self-reported session saved. View it in Activity history.');
    }
  }

  return (
    <>
      {savedNotice && (
        <div role="status" className="status-banner">
          <span>{savedNotice}</span>
          <a href="#history" className="text-link">
            Open history
          </a>
        </div>
      )}

      {warn && (
        <div role="alert" className="status-banner error">
          <span>{warn}</span>
          <button type="button" className="banner-dismiss" onClick={() => setWarn('')}>
            Dismiss
          </button>
        </div>
      )}

      <section className="card mb" data-tour="timer">
        <div className="row between wrap">
          <div>
            <div className="eyebrow">SESSION TIMER · DRAFT</div>
            <div className="timer">
              {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
            </div>
          </div>
          <div className="row wrap">
            <button
              type="button"
              className="button secondary"
              disabled={!!pending}
              onClick={() =>
                timer?.isRunning
                  ? s.pauseWorkoutTimer()
                  : timer?.isPaused
                  ? s.resumeWorkoutTimer()
                  : s.startWorkoutTimer(questId)
              }
            >
              {timer?.isRunning ? <Pause size={16} className="icon" /> : <Play size={16} className="icon" />}{' '}
              {timer?.isRunning ? 'Pause' : timer?.isPaused ? 'Resume' : 'Start timer'}
            </button>
            <button type="button" className="button" disabled={!!pending} onClick={review}>
              Review performed sets
            </button>
          </div>
        </div>
        <p className="small mt" style={{ marginBottom: 0 }}>
          The timer measures duration only. It does not confirm lifts, award PRs, or verify attendance.
        </p>
      </section>

      <div className="stack" data-tour="sets">
        {entries.length === 0 ? (
          <section className="card">
            <div className="empty">
              <Dumbbell className="icon" />
              <h3>No assigned exercises loaded</h3>
              <p>Use the manual logger below to record custom exercises and sets.</p>
            </div>
          </section>
        ) : (
          entries.map((ex, i) => (
            <section className="card" key={ex.exerciseId + i}>
              <div className="exercise-head">
                <div>
                  <h2>{ex.exerciseName}</h2>
                  <p className="small">
                    {ex.muscleGroup} · Suggested inputs are editable · {ex.sets.length} draft sets
                  </p>
                </div>
                <span className="pill local">Manual</span>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Performed</th>
                      <th>Set</th>
                      <th>Load · kg</th>
                      <th>Reps</th>
                      <th>RPE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ex.sets.map((v, j) => (
                      <tr key={j} className={v.confirmed ? 'checked-row' : ''}>
                        <td>
                          <input
                            type="checkbox"
                            aria-label={`${ex.exerciseName}, set ${j + 1} performed`}
                            checked={!!v.confirmed}
                            onChange={(e) => update(i, j, { confirmed: e.target.checked })}
                          />
                        </td>
                        <td>{j + 1}</td>
                        {(['weightKg', 'reps', 'rpe'] as const).map((k) => (
                          <td key={k}>
                            <input
                              aria-label={`${ex.exerciseName}, set ${j + 1} ${k}`}
                              type="number"
                              min={k === 'weightKg' ? 0 : 1}
                              max={k === 'rpe' ? 10 : k === 'reps' ? 100 : 500}
                              step={k === 'reps' ? 1 : 0.5}
                              value={v[k] ?? ''}
                              onChange={(e) => {
                                if (e.target.validity.valid && e.target.value !== '') {
                                  update(i, j, { [k]: Number(e.target.value) });
                                }
                              }}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))
        )}
      </div>

      <section className="card mt" data-tour="review">
        <div className="row between wrap">
          <div>
            <strong>
              {count} performed set{count === 1 ? '' : 's'}
            </strong>
            <p className="small" style={{ margin: '6px 0 0' }}>
              Draft saved on this device · No completed activity saved until confirmed
            </p>
          </div>
          {!pending && (
            <button type="button" className="button" onClick={review}>
              Review and save session
            </button>
          )}
        </div>
      </section>

      {pending && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) s.cancelTimerReview();
          }}
        >
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="review-modal-title">
            <div className="modal-head">
              <span className="eyebrow">EVOL · SESSION REVIEW</span>
              <button type="button" className="icon-btn" aria-label="Keep editing" onClick={s.cancelTimerReview}>
                <X size={16} className="icon" />
              </button>
            </div>
            <h2 id="review-modal-title">Review your actual session</h2>
            <div className="row wrap mb">
              <span className="pill local">SELF-REPORTED</span>
              <span className="pill good">
                {count} confirmed set{count === 1 ? '' : 's'}
              </span>
            </div>
            <p>
              Only checked sets will be recorded. Measured time:{' '}
              <strong>
                {String(Math.floor(pending.elapsedSeconds / 60)).padStart(2, '0')}:
                {String(pending.elapsedSeconds % 60).padStart(2, '0')}
              </strong>
              . Manual duration is separate and editable.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <label className="field mb">
                Session name
                <input
                  value={sessionName}
                  maxLength={90}
                  required
                  onChange={(e) => setSessionName(e.target.value)}
                />
              </label>
              <div className="form-grid">
                <label className="field">
                  Actual duration · minutes
                  <input
                    type="number"
                    required
                    min={1}
                    max={1440}
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                  />
                </label>
                <label className="field">
                  Duration note {duration !== pending.measuredDurationMinutes ? '(required)' : '(optional)'}
                  <input
                    value={note}
                    placeholder="e.g. timer started late"
                    required={duration !== pending.measuredDurationMinutes}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </label>
              </div>
              <div className="hint mt">
                Saves a self-reported session locally. XP and PR calculations run through the deterministic engines.
              </div>
              <div className="modal-actions">
                <button type="button" className="button secondary" onClick={s.cancelTimerReview}>
                  Keep editing
                </button>
                <button type="submit" className="button" disabled={!count}>
                  Save confirmed session
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <details className="card mt">
        <summary>Manual logger, templates and previous workouts</summary>
        <div className="embed-flush">
          <WorkoutLoggerModal />
        </div>
      </details>
    </>
  );
}

function Recovery() {
  const s = useEvolStore();
  const last = s.nutrition.recentLogs[0];
  const calibrated = !!s.readiness.isCalibrated;
  const score = s.readiness.score;
  const [savedMsg, setSavedMsg] = useState('');
  const lastIsToday = last?.date && getLocalDateString(new Date(last.date)) === getLocalDateString();

  return (
    <>
      {savedMsg && (
        <div role="status" className="status-banner">
          <span>{savedMsg}</span>
          <button type="button" className="banner-dismiss" onClick={() => setSavedMsg('')}>
            Dismiss
          </button>
        </div>
      )}

      <div className="grid split">
        <form
          className="card"
          data-tour="sleep"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const hrvRaw = String(f.get('hrv') ?? '').trim();
            s.logRecovery({
              sleepHours: Number(f.get('sleep')),
              subjectiveReadiness: Number(f.get('energy')),
              hrvMs: hrvRaw !== '' ? Number(hrvRaw) : undefined,
              proteinGrams: s.nutrition.todayProteinGrams,
            });
            setSavedMsg('Recovery observation saved locally. Repeat saves for the same day replace that observation.');
          }}
        >
          <h2>Your recovery check-in</h2>
          <p className="small">
            This observation describes the preceding night. It does not erase strain from exercise performed later today.
          </p>
          <div className="form-grid">
            <label className="field">
              Sleep last night · hours
              <input name="sleep" type="number" min="0" max="16" step=".1" defaultValue={last?.sleepHours} required />
            </label>
            <label className="field">
              How do you feel? · 1–10
              <input
                name="energy"
                type="number"
                min="1"
                max="10"
                step="1"
                defaultValue={last?.subjectiveReadiness}
                required
              />
            </label>
            <label className="field">
              HRV · ms · optional
              <input
                name="hrv"
                type="number"
                min="1"
                max="300"
                defaultValue={last?.hrvMs ?? ''}
                placeholder="Unmeasured"
              />
              <small>Leave blank if unmeasured.</small>
            </label>
            <div className="field">
              <label>Observation date</label>
              <div className="hint">
                {new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}
                <br />
                <small>Today, local time ({Intl.DateTimeFormat().resolvedOptions().timeZone})</small>
              </div>
            </div>
          </div>
          <div className="separator" />
          <button type="submit" className="button" data-tour="save-recovery">
            Save recovery check-in
          </button>
        </form>

        <section className="card" data-tour="confidence">
          <div className="card-header">
            <h2>Confidence comes first</h2>
          </div>
          <div className="readiness-ring">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#333e2b" strokeWidth="6" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke={calibrated ? '#d8ff65' : '#68765b'}
                strokeWidth="6"
                strokeDasharray={`${(calibrated ? score : 35) * 3.267} 327`}
                strokeLinecap="round"
              />
            </svg>
            <div className="ring-value">
              <strong>{calibrated ? score : '—'}</strong>
              <small>{calibrated ? 'READINESS / 100' : 'CHECK-IN NEEDED'}</small>
            </div>
          </div>
          <div className="row between wrap mb">
            <span className="pill local">
              {lastIsToday ? 'Fresh observation (today)' : calibrated ? 'Recent observation' : 'No observation'}
            </span>
            <span className="pill">Heuristic, not diagnosis</span>
          </div>
          <p className="small">{s.readiness.readinessExplanation}</p>
          <div className="hint">
            Repeatedly saving the same night updates that observation without awarding duplicate recovery XP.
          </div>
        </section>
      </div>

      <details className="card mt">
        <summary>Detailed recovery controls and recent check-ins</summary>
        <div className="embed-flush">
          <RecoveryLoggerModal />
        </div>
      </details>
    </>
  );
}

function Nutrition() {
  const s = useEvolStore();
  const protein = s.nutrition.todayProteinGrams;
  const water = s.nutrition.todayHydrationMl ?? 0;
  const goal = s.nutrition.targetProteinGrams;
  const waterGoal = s.quests.find((q) => q.id.includes('hydration'))?.requirements[0]?.targetCount;
  const [notice, setNotice] = useState('');

  return (
    <>
      {notice && (
        <div role="status" className="status-banner">
          <span>{notice}</span>
          <button type="button" className="banner-dismiss" onClick={() => setNotice('')}>
            Dismiss
          </button>
        </div>
      )}

      <div className="grid two">
        <section className="card" data-tour="targets">
          <div className="card-header">
            <h2>Protein</h2>
            <Leaf size={20} className="icon" />
          </div>
          <div className="number mb">
            {protein}
            <small> / {goal} g</small>
          </div>
          <Bar value={protein} target={goal} />
          <p className="small mt">Target from your current member profile · Editable in Progress metrics</p>
          <div className="row wrap">
            {[25, 50].map((v, i) => (
              <button
                key={v}
                type="button"
                className={'button ' + (i ? 'secondary' : 'subtle')}
                onClick={() => {
                  s.logQuickProtein(v);
                  setNotice(`Added +${v} g protein locally. Recovery observations are unchanged.`);
                }}
              >
                +{v} g
              </button>
            ))}
            <a className="button secondary" href="#progress">
              View targets
            </a>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2>Hydration</h2>
            <Droplet size={20} className="icon" />
          </div>
          <div className="number mb">
            {(water / 1000).toFixed(2)}
            <small>{waterGoal ? ` / ${(waterGoal / 1000).toFixed(1)} L` : ' L'}</small>
          </div>
          <Bar value={water} target={waterGoal ?? Math.max(water, 1)} blue />
          <p className="small mt">
            {waterGoal ? 'Tracked against today’s daily hydration objective.' : 'No daily hydration quest target active.'}
          </p>
          <div className="row wrap">
            {[250, 500, 1000].map((v, i) => (
              <button
                key={v}
                type="button"
                className={'button ' + (i === 0 ? 'subtle' : 'secondary')}
                onClick={() => {
                  s.logQuickHydration(v);
                  setNotice(`Added +${v} ml water locally. Recovery observations are unchanged.`);
                }}
              >
                +{v} ml
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="grid two mt">
        <section className="card" data-tour="intake">
          <div className="card-header">
            <h2>Today’s intake</h2>
          </div>
          <div className="session-summary">
            <div className="session-symbol">
              <Leaf size={18} className="icon" />
            </div>
            <div className="grow">
              <strong>{protein} g protein logged</strong>
              <small>Contributes to daily protein objective</small>
            </div>
          </div>
          <div className="session-summary">
            <div className="session-symbol">
              <Droplet size={18} className="icon" />
            </div>
            <div>
              <strong>{water} ml water logged</strong>
              <small>Daily totals are computed from local intake records</small>
            </div>
          </div>
        </section>

        <section className="card" data-tour="habits">
          <div className="card-header">
            <h2>Build the habit, keep the context</h2>
          </div>
          <p>
            Nutrition entries support your training context. They do not create a new sleep observation or clear workout strain.
          </p>
          <div className="hint mb">
            Meeting a habit objective unlocks a claim; repeated taps never duplicate a reward grant.
          </div>
          <a href="#quests" className="button secondary">
            Review nutrition quests
          </a>
        </section>
      </div>
    </>
  );
}

function questIcon(q: SystemQuest) {
  if (q.category === 'PENALTY_QUEST') return <ShieldAlert size={20} className="icon" />;
  if (q.category === 'MAIN_QUEST') return <Dumbbell size={20} className="icon" />;
  if (q.id.includes('hydration')) return <Droplet size={20} className="icon" />;
  if (q.id.includes('protein')) return <Leaf size={20} className="icon" />;
  if (q.id.includes('sleep') || q.id.includes('recovery')) return <Moon size={20} className="icon" />;
  return <Target size={20} className="icon" />;
}

function Quests() {
  const s = useEvolStore();
  const [receipt, setReceipt] = useState<{ quest: SystemQuest; grant?: RewardGrantRecord } | null>(null);
  const grants = Object.values(s.rpg.grantLedger ?? {});

  return (
    <>
      <div className="hint mb" data-tour="objectives">
        Objectives follow your assigned plan. Rewards follow accepted local evidence, and deterministic grant IDs prevent duplicate claims.
      </div>

      <div className="stack" data-tour="claim">
        {s.quests.map((q) => {
          const matchingGrant = grants.find((g) => !g.revokedAt && g.cause === 'QUEST_CLAIM' && g.sourceId === q.id);
          return (
            <section key={q.id} className="quest">
              <div className="quest-icon">{questIcon(q)}</div>
              <div className="quest-body">
                <div className="row between wrap mb">
                  <h3>{q.title}</h3>
                  <span className={'pill ' + (q.status === 'CLAIMED' || q.status === 'OBJECTIVES_MET' ? 'good' : '')}>
                    {formatEnum(q.status)}
                  </span>
                </div>
                <p>{q.subTitle}</p>
                {q.requirements.map((r, i) => (
                  <div key={r.id || i} style={{ marginBottom: i < q.requirements.length - 1 ? 10 : 0 }}>
                    <div className="row between wrap mb" style={{ marginBottom: 6 }}>
                      <span className="small">
                        {r.description} · {r.currentCount} / {r.targetCount} {r.unit}
                      </span>
                      {i === 0 && <span className="lime small">+{q.rewards.xp} XP</span>}
                    </div>
                    <Bar value={r.currentCount} target={r.targetCount} />
                  </div>
                ))}
                <div className="quest-bottom">
                  <span className="micro-label">Expires in {q.deadlineHoursRemaining} h · Local ledger</span>
                  {q.status === 'CLAIMED' ? (
                    <button
                      type="button"
                      className="button secondary sm"
                      onClick={() => setReceipt({ quest: q, grant: matchingGrant })}
                    >
                      View reward receipt
                    </button>
                  ) : q.category === 'PENALTY_QUEST' ? (
                    <button type="button" className="button secondary sm" onClick={s.openApologyModal}>
                      Open check-in
                    </button>
                  ) : q.status === 'OBJECTIVES_MET' ? (
                    <button type="button" className="button sm" onClick={() => s.setPendingHonestyCheck(q.id)}>
                      Claim reward
                    </button>
                  ) : (
                    <a
                      className="button secondary sm"
                      href={
                        q.category === 'MAIN_QUEST'
                          ? '#workout'
                          : q.id.includes('sleep') || q.id.includes('recovery')
                          ? '#recovery'
                          : '#nutrition'
                      }
                    >
                      Open{' '}
                      {q.category === 'MAIN_QUEST'
                        ? 'logger'
                        : q.id.includes('sleep') || q.id.includes('recovery')
                        ? 'recovery'
                        : 'nutrition'}
                    </a>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <section className="card mt" data-tour="ledger">
        <div className="card-header">
          <h2>A reward is an auditable record</h2>
        </div>
        <p className="small">
          Workout events, quest claims, and gym scores are separate causes. Local grant IDs prevent duplicate or reopened rewards; corrections reconcile the ledger.
        </p>
        <div className="code">accepted evidence → validated objective → unique grant → personal / gym deltas</div>
      </section>

      <details className="card mt">
        <summary>Detailed objectives, quick logs and timer controls</summary>
        <div className="embed-flush">
          <QuestSection />
        </div>
      </details>

      {receipt && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReceipt(null);
          }}
        >
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="receipt-title">
            <div className="modal-head">
              <span className="eyebrow">EVOL · REWARD RECEIPT</span>
              <button type="button" className="icon-btn" aria-label="Close receipt" onClick={() => setReceipt(null)}>
                <X size={16} className="icon" />
              </button>
            </div>
            <h2 id="receipt-title">{receipt.quest.title}</h2>
            <div className="code">
              grant_id: {receipt.grant?.grantId || `quest-claim-${receipt.quest.id}`}
              <br />
              cause: {receipt.grant?.cause || 'QUEST_CLAIM'}
              <br />
              personal_xp: +{receipt.grant?.personalXp ?? receipt.quest.rewards.xp}
              <br />
              gym_xp: +{receipt.grant?.gymXp ?? 0}
              <br />
              source: local EVOL ledger
              {receipt.grant?.timestamp ? (
                <>
                  <br />
                  recorded_at: {new Date(receipt.grant.timestamp).toLocaleString()}
                </>
              ) : null}
            </div>
            <p className="small mt">
              Shared gym competition requires server-confirmed receipts and AtomOS participation.
            </p>
            <div className="modal-actions">
              <button type="button" className="button" onClick={() => setReceipt(null)}>
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export default function RefTraining({ route }: { route: string }) {
  const profile = useEvolStore((s) => s.profile.id);
  switch (route) {
    case 'plan':
      return <Plan />;
    case 'workout':
      return <Workout key={profile} />;
    case 'recovery':
      return <Recovery />;
    case 'nutrition':
      return <Nutrition />;
    case 'quests':
      return <Quests />;
    default:
      return null;
  }
}
