import { useState, type ReactNode } from 'react';
import {
  Activity,
  Building2,
  Calendar,
  Check,
  Clock,
  Dumbbell,
  Heart,
  HelpCircle,
  Leaf,
  Lock,
  MessageCircle,
  Moon,
  Play,
  Plus,
  Shield,
  Sparkles,
  TrendingUp,
  Trophy,
  User,
} from 'lucide-react';
import { useEvolStore } from '../lib/storage/persistent-store';
import { getLocalDateString } from '../lib/engines/streak-engine';
import { HunterProfileCard } from './HunterProfileCard';
import { BiometricsPanel } from './BiometricsPanel';
import { CalendarWidget } from './CalendarWidget';
import { DungeonRaidSection } from './DungeonRaidSection';

function formatEnum(value: string) {
  return value.toLowerCase().replace(/_/g, ' ');
}

function Panel({ title, children, tour, extra = '' }: { title: string; children: ReactNode; tour?: string; extra?: string }) {
  return (
    <section className={`card ${extra}`.trim()} data-tour={tour}>
      <div className="card-header">
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Summary({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="session-summary">
      <div className="session-symbol">{icon}</div>
      <div>
        <strong>{title}</strong>
        <small>{children}</small>
      </div>
    </div>
  );
}

function Metric({ title, value, foot, icon }: { title: string; value: ReactNode; foot: string; icon: ReactNode }) {
  return (
    <div className="card metric">
      <div className="row between">
        <span className="eyebrow">{title}</span>
        {icon}
      </div>
      <div className="number">{value}</div>
      <p>{foot}</p>
    </div>
  );
}

function HeroArt() {
  return (
    <div className="hero-art">
      <svg viewBox="0 0 210 250" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeOpacity=".14">
          <circle cx="105" cy="130" r="88" />
          <circle cx="105" cy="130" r="69" />
        </g>
        <path
          d="M90 70a17 17 0 1 0 34 0 17 17 0 0 0-34 0Zm-7 32-31 27 8 13 30-20-9 49-20 57h23l23-53 20 53h24l-19-60-9-47 25 21 10-16-30-25Z"
          fill="currentColor"
          fillOpacity=".75"
        />
        <path d="M36 49h18m-9-9v18m113 151h18m-9-9v18" stroke="currentColor" strokeWidth="2" />
        <path d="m58 178 20 8m59-68 18-6" stroke="#101310" strokeWidth="6" />
      </svg>
    </div>
  );
}

function TrendChart({ points, unit, label }: { points: Array<{ label: string; value: number }>; unit: string; label: string }) {
  if (points.length < 2) return null;
  const values = points.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = Math.max(1, maxVal - minVal);
  const pad = span * 0.15;
  const low = Math.max(0, minVal - pad);
  const high = maxVal + pad;
  const range = Math.max(1, high - low);
  const xStart = 44;
  const xStep = points.length > 1 ? 455 / (points.length - 1) : 0;
  const coords = points.map((p, i) => ({
    x: xStart + i * xStep,
    y: 168 - ((p.value - low) / range) * 124,
    label: p.label,
    value: p.value,
  }));
  const poly = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const area = `M${coords[0].x.toFixed(1)} 172 ${coords.map((c) => `L${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')} L${coords[coords.length - 1].x.toFixed(1)} 172 Z`;

  return (
    <>
      <svg className="chart" viewBox="0 0 540 205" role="img" aria-label={`${label} trend from saved local records (${unit})`}>
        <defs>
          <linearGradient id="evolChartFade" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#d8ff65" stopOpacity=".18" />
            <stop offset="1" stopColor="#d8ff65" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[44, 86, 128, 170].map((y) => (
          <line key={y} x1="35" y1={y} x2="515" y2={y} className="chart-grid" />
        ))}
        <path d={area} fill="url(#evolChartFade)" />
        <polyline points={poly} className="chart-line" />
        {coords.map((c, i) => (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r="4.5" fill="#d8ff65" stroke="#1b2414" strokeWidth="3">
              <title>{`${c.label}: ${c.value.toLocaleString()} ${unit}`}</title>
            </circle>
            <text x={c.x} y="197" textAnchor="middle">
              {c.label}
            </text>
          </g>
        ))}
      </svg>
      <div className="legend">
        <span>Calculated from {points.length} saved local records</span>
      </div>
    </>
  );
}

function Today() {
  const store = useEvolStore();
  const { profile, readiness, rpg, nutrition, training } = store;
  const plan = store.assignedSessionPlan ?? store.getSynthesizedState().nextSessionPlan;
  const today = new Date();
  const weekday = (today.getDay() + 6) % 7;
  const [selected, setSelected] = useState(weekday);
  const week = Array.from({ length: 7 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - weekday + i));
  const selectedDate = week[selected];
  const selectedKey = getLocalDateString(selectedDate);
  const selectedWorkouts = training.workoutHistory.filter((w) => w.date && getLocalDateString(new Date(w.date)) === selectedKey);
  const selectedPlanned = profile.preferredTrainingDays.includes(selectedDate.getDay());
  const measured = !!readiness.isCalibrated;
  const latestLog = nutrition.recentLogs[0];

  return (
    <>
      <div className="greeting mb">
        <span /> YOUR PERSONAL CONTEXT · {profile.name}
      </div>

      <div className="grid split">
        <section className="card hero" data-tour="hero">
          <div className="hero-content">
            <span className="pill good">TODAY · ASSIGNED SESSION</span>
            <h2>{plan?.sessionName || 'Your training plan'}</h2>
            <p>
              {plan ? (
                <>
                  {plan.plannedDurationMinutes} minutes · {plan.exercises.length} movements ·{' '}
                  {plan.exercises.reduce((n, e) => n + e.targetSets, 0)} working sets.
                  <br />
                </>
              ) : null}
              Built around your available equipment.
            </p>
            <a className="button" href="#plan">
              <Play size={16} className="icon" /> View today’s plan
            </a>
          </div>
          <HeroArt />
        </section>

        <Panel title="How are you arriving?" tour="readiness">
          <div className="readiness-ring">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#333e2b" strokeWidth="6" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke={measured ? '#d8ff65' : '#68765b'}
                strokeWidth="6"
                strokeDasharray={`${(measured ? readiness.score : 35) * 3.267} 327`}
                strokeLinecap="round"
              />
            </svg>
            <div className="ring-value">
              <strong>{measured ? readiness.score : '—'}</strong>
              <small>{measured ? 'READINESS / 100' : 'CHECK-IN NEEDED'}</small>
            </div>
          </div>
          <div className="row between mb">
            <span className="small">
              {measured
                ? `Sleep ${readiness.sleepHoursLastNight}h${latestLog?.subjectiveReadiness ? ` · Energy ${latestLog.subjectiveReadiness}/10` : ''}`
                : 'No recent recovery check-in yet'}
            </span>
            <span className={`pill ${measured ? 'good' : ''}`}>{measured ? 'Estimated' : 'Unmeasured'}</span>
          </div>
          <a className="button secondary" href="#recovery">
            Log recovery check-in
          </a>
        </Panel>
      </div>

      <div className="grid four mt">
        <Metric
          title="SESSIONS LOGGED"
          icon={<Dumbbell size={18} className="icon" />}
          value={training.workoutHistory.length}
          foot="Saved locally on this device"
        />
        <Metric
          title="PERSONAL XP"
          icon={<Sparkles size={18} className="icon" />}
          value={rpg.personalProgress.totalXp.toLocaleString()}
          foot="Travels with you across gyms"
        />
        <Metric
          title="PROTEIN TODAY"
          icon={<Leaf size={18} className="icon" />}
          value={
            <>
              {nutrition.todayProteinGrams}
              <small> / {nutrition.targetProteinGrams} g</small>
            </>
          }
          foot="Target from your member profile"
        />
        <Metric
          title="GYM CONNECTION"
          icon={<Building2 size={18} className="icon" />}
          value="—"
          foot="AtomOS integration required"
        />
      </div>

      <div className="grid two mt">
        <Panel title="Your weekly rhythm">
          <div className="week-strip" data-tour="week">
            {week.map((date, i) => {
              const planned = profile.preferredTrainingDays.includes(date.getDay());
              return (
                <button
                  key={i}
                  type="button"
                  className={`day ${selected === i ? 'active' : ''} ${planned ? '' : 'rest'}`}
                  aria-label={`${date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}, ${planned ? 'training' : 'rest'} day`}
                  aria-pressed={i === selected}
                  onClick={() => setSelected(i)}
                >
                  {date.toLocaleDateString(undefined, { weekday: 'short' })}
                  <strong>{date.getDate()}</strong>
                  {planned ? <Dumbbell size={16} className="icon" /> : <Moon size={16} className="icon" />}
                </button>
              );
            })}
          </div>
          <p className="small mt">
            Week of {week[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} –{' '}
            {week[6].toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · Local schedule
          </p>
          <Summary
            icon={<Calendar size={18} className="icon" />}
            title={selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          >
            {selectedWorkouts.length > 0
              ? `${selectedWorkouts.length} session${selectedWorkouts.length > 1 ? 's' : ''} logged on this day`
              : selectedPlanned
              ? 'Preferred training day · Scheduled in your plan'
              : 'Recovery / rest day in your preferred schedule'}
          </Summary>
        </Panel>

        <Panel title="What changes next?" tour="next">
          <Summary icon={<TrendingUp size={18} className="icon" />} title="Actual performance drives progression">
            Load, reps and effort inform progress / hold / regress.
          </Summary>
          <Summary icon={<Heart size={18} className="icon" />} title="Recovery can change the recommendation">
            Completed assignments stay intact in your record.
          </Summary>
          <Summary icon={<Shield size={18} className="icon" />} title="Personal growth stays personal">
            Gym rankings wait for a connected AtomOS backend.
          </Summary>
        </Panel>
      </div>
    </>
  );
}

function Character() {
  const { profile, rpg, training, allocateStat } = useEvolStore();
  const levelSpan = Math.max(1, rpg.nextLevelXp - rpg.currentLevelBaseXp);
  const levelPct = Math.max(0, Math.min(100, Math.round(((rpg.xp - rpg.currentLevelBaseXp) * 100) / levelSpan)));

  const milestones = [
    {
      title: 'First honest session',
      desc:
        training.workoutHistory.length > 0
          ? `Unlocked · ${training.workoutHistory.length} local session${training.workoutHistory.length > 1 ? 's' : ''} recorded`
          : 'Log a performed session to unlock',
      icon: <Dumbbell size={20} className="icon" />,
      unlocked: training.workoutHistory.length > 0,
    },
    {
      title: 'Foundation builder',
      desc:
        rpg.personalProgress.achievementsUnlocked.length > 0
          ? `${rpg.personalProgress.achievementsUnlocked.length} earned milestone${rpg.personalProgress.achievementsUnlocked.length > 1 ? 's' : ''}`
          : 'Build a consistent routine across sessions',
      icon: <Shield size={20} className="icon" />,
      unlocked: rpg.personalProgress.achievementsUnlocked.length > 0,
    },
    {
      title: 'Gym community contributor',
      desc: 'AtomOS participation + shared backend required',
      icon: <Trophy size={20} className="icon" />,
      unlocked: false,
      crm: true,
    },
  ];

  return (
    <>
      <div className="grid split">
        <section className="card" data-tour="character">
          <div className="row between wrap">
            <span className="pill good">PERSONAL CONTEXT</span>
            <span className="pill local">{rpg.hunterRank}</span>
          </div>
          <div className="badge-art">
            <Shield className="icon" />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="eyebrow">{profile.hunterTitle}</div>
            <h2 style={{ fontSize: '2rem', margin: '10px 0' }}>{profile.name}</h2>
            <p>Level {rpg.level} · Your journey travels with you</p>
          </div>
          <div className="row between mb">
            <span className="small">{rpg.xp.toLocaleString()} personal XP</span>
            <span className="small">Next level: {rpg.nextLevelXp.toLocaleString()} XP</span>
          </div>
          <div className="progress-bar">
            <span style={{ width: `${levelPct}%` }} />
          </div>
          <p className="small mt">
            Derived deterministically from locally accepted activity and reward ledger records. Does not measure medical fitness.
          </p>
        </section>

        <Panel title="Allocate earned points" tour="stats">
          <div className="row between mb">
            <p className="small" style={{ margin: 0 }}>
              Points available
            </p>
            <span className="number">{rpg.unallocatedStatPoints}</span>
          </div>
          {(Object.keys(rpg.stats) as Array<keyof typeof rpg.stats>).map((stat) => (
            <div className="status-line" key={stat}>
              <span className="grow" style={{ textTransform: 'capitalize' }}>
                {stat}
              </span>
              <strong>{rpg.stats[stat]}</strong>
              <button
                type="button"
                className="icon-btn"
                disabled={!rpg.unallocatedStatPoints}
                onClick={() => allocateStat(stat)}
                aria-label={`Allocate one ${stat} point`}
              >
                <Plus size={16} className="icon" />
              </button>
            </div>
          ))}
          <div className="hint mt">
            Allocations spend earned points from your progression balance. If a workout is corrected or removed, points stay reconciled against earned levels.
          </div>
        </Panel>
      </div>

      <section className="card mt" data-tour="achievements">
        <div className="card-header">
          <h2>Milestones with evidence</h2>
          <span className="pill local">Local progress</span>
        </div>
        <div className="grid three">
          {milestones.map((m) => (
            <div key={m.title} className="achievement">
              <div className="row between" style={{ marginBottom: 12 }}>
                <span className={m.unlocked ? 'lime' : 'muted'}>{m.icon}</span>
                <span className={`pill ${m.crm ? 'crm' : m.unlocked ? 'good' : ''}`}>
                  {m.crm ? 'AtomOS' : m.unlocked ? 'Unlocked' : 'In progress'}
                </span>
              </div>
              <h3>{m.title}</h3>
              <p>{m.desc}</p>
            </div>
          ))}
        </div>
        {rpg.personalProgress.achievementsUnlocked.length > 0 && (
          <div className="grid three mt">
            {rpg.personalProgress.achievementsUnlocked.map((a) => (
              <div key={a} className="achievement">
                <Shield size={18} className="icon lime" />
                <h3 style={{ marginTop: 10 }}>{a}</h3>
                <p>Earned in local progression ledger</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <details className="card mt">
        <summary>Detailed profile, streaks and measurements</summary>
        <div className="embed-flush">
          <HunterProfileCard
            onNavigate={(tab) => {
              const map: Record<string, string> = {
                HUNTER: 'character',
                QUESTS: 'quests',
                CALENDAR: 'calendar',
                DUNGEON: 'challenges',
                LOG_WORKOUT: 'workout',
                RECOVERY: 'recovery',
                SYSTEM: 'coach',
                SETTINGS: 'settings',
              };
              window.location.hash = map[tab] || 'today';
            }}
          />
        </div>
      </details>
    </>
  );
}

function Coach() {
  const { profile, training, readiness, coachMessages, sendCoachPrompt } = useEvolStore();
  const [question, setQuestion] = useState('');
  const [persona, setPersona] = useState<'SYSTEM_ADMIN' | 'SHADOW_BERU' | 'ARCHITECT'>('SYSTEM_ADMIN');

  return (
    <div className="grid split">
      <section className="card chat-box" data-tour="chat">
        <div className="row between wrap mb">
          <h2 style={{ margin: 0 }}>EVOL Coach</h2>
          <span className="pill local">Rules-based local coach</span>
        </div>
        <div className="messages" role="log" aria-live="polite">
          {coachMessages.map((m) => (
            <div key={m.id} className={'message ' + (m.sender === 'SYSTEM' ? '' : 'user')}>
              {m.sender === 'SYSTEM' && <span className="eyebrow">EVOL · COACH</span>}
              {m.content}
            </div>
          ))}
        </div>
        <div className="suggestions">
          {['Check readiness', 'Next session plan', 'Injury checks', 'Protein deficit', 'Weekly challenge'].map((q) => (
            <button key={q} type="button" onClick={() => sendCoachPrompt(q, persona)}>
              {q}
            </button>
          ))}
        </div>
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (question.trim()) {
              sendCoachPrompt(question.trim(), persona);
              setQuestion('');
            }
          }}
        >
          <input
            aria-label="Question for EVOL coach"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about your next step…"
            required
            maxLength={300}
          />
          <button className="button" type="submit">
            <MessageCircle size={17} className="icon" />
            <span>Ask coach</span>
          </button>
        </form>
      </section>

      <div className="stack">
        <Panel title="What the explanation uses" tour="reasons">
          <Summary icon={<Check size={18} className="icon" />} title="Goal and equipment">
            {formatEnum(profile.fitnessGoal)} · {formatEnum(profile.availableEquipment)}
          </Summary>
          <Summary icon={<Heart size={18} className="icon" />} title="Recovery confidence">
            {readiness.isCalibrated ? 'Recent local observation available' : 'Waiting for a recent check-in'}
          </Summary>
          <Summary icon={<Activity size={18} className="icon" />} title="Performance evidence">
            {training.workoutHistory.length} local workout record{training.workoutHistory.length === 1 ? '' : 's'}
          </Summary>
        </Panel>

        <Panel title="Coaching style">
          <div className="choice-row">
            {(
              [
                ['SYSTEM_ADMIN', 'Direct coach'],
                ['SHADOW_BERU', 'Motivator'],
                ['ARCHITECT', 'Data analyst'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === persona}
                className={'choice ' + (value === persona ? 'selected' : '')}
                onClick={() => setPersona(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </Panel>

        <Panel title="Engine first. Language second." tour="coach-boundary">
          <p className="small">
            Responses here are generated by the local deterministic coach. An optional Gemini backend can later explain these same structured decisions without granting rewards or overriding constraints.
          </p>
          <div className="hint">Logging, planning and progression always work without an AI API connection.</div>
        </Panel>
      </div>
    </div>
  );
}

function Progress() {
  const { training, profile } = useEvolStore();
  const [metric, setMetric] = useState<'Strength' | 'Volume' | 'Body measurements'>('Strength');

  const volumeSeries = [...training.workoutHistory]
    .filter((w) => w.date)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-8)
    .map((w) => ({
      label: new Date(w.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      value: Math.round(w.totalTonnageKg),
    }));

  const bodySeries = [...profile.measurementHistory]
    .filter((m) => m.date && Number.isFinite(m.weightKg))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-8)
    .map((m) => ({
      label: new Date(m.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      value: m.weightKg,
    }));

  const strengthBars = training.recentPRs.map((r) => ({
    label: r.exerciseName,
    value: Math.round(r.oneRepMaxKg * 10) / 10,
    sub: r.achievedAt ? new Date(r.achievedAt).toLocaleDateString() : '',
  }));
  const maxPr = Math.max(1, ...strengthBars.map((b) => b.value));

  const headline =
    metric === 'Strength'
      ? strengthBars.length
        ? `${Math.max(...strengthBars.map((b) => b.value))}`
        : '—'
      : metric === 'Volume'
      ? `${Math.round(training.rollingVolume7dKg).toLocaleString()}`
      : profile.currentWeightKg
      ? `${profile.currentWeightKg}`
      : '—';
  const headlineUnit =
    metric === 'Strength' ? 'kg peak est. 1RM' : metric === 'Volume' ? 'kg / 7 days' : 'kg current weight';

  return (
    <>
      <div className="toolbar mb" data-tour="signals">
        {(['Strength', 'Volume', 'Body measurements'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setMetric(k)}
            aria-pressed={metric === k}
            className={'filter ' + (metric === k ? 'active' : '')}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="grid split">
        <Panel title={`${metric} trend`} tour="trend">
          <div className="row between wrap mb">
            <div className="number">
              {headline} <small>{headlineUnit}</small>
            </div>
            <span className="pill local">Local records</span>
          </div>

          {metric === 'Strength' ? (
            strengthBars.length ? (
              <div>
                {strengthBars.map((b, i) => (
                  <div key={i} className="chart-bar-row">
                    <div className="chart-bar-head">
                      <strong>{b.label}</strong>
                      <span className="muted">
                        {b.value.toLocaleString()} kg est. 1RM{b.sub ? ` · ${b.sub}` : ''}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <span style={{ width: `${(b.value * 100) / maxPr}%` }} />
                    </div>
                  </div>
                ))}
                <p className="small mt">
                  Exercises are compared individually so unrelated lifts are not plotted as one time series.
                </p>
              </div>
            ) : (
              <div className="empty" style={{ padding: '28px 18px' }}>
                <Dumbbell className="icon" />
                <h3>No PR estimates yet</h3>
                <p>Record performed lifting sets to compute estimated 1RM per movement.</p>
                <a className="button secondary sm" href="#workout">
                  Open workout logger
                </a>
              </div>
            )
          ) : metric === 'Volume' ? (
            volumeSeries.length >= 2 ? (
              <>
                <TrendChart points={volumeSeries} unit="kg" label="Session volume" />
                <p className="small mt">
                  Past 28 days total: {Math.round(training.rollingVolume28dKg).toLocaleString()} kg · Trend:{' '}
                  {training.volumeTrend.toLowerCase()}.
                </p>
              </>
            ) : (
              <div className="empty" style={{ padding: '28px 18px' }}>
                <Activity className="icon" />
                <h3>{volumeSeries.length === 1 ? '1 session recorded so far' : 'No sessions recorded yet'}</h3>
                <p>
                  {volumeSeries.length === 1
                    ? `${volumeSeries[0].value.toLocaleString()} kg logged on ${volumeSeries[0].label}. Log another session to see a trend.`
                    : 'Record workouts to plot your rolling training volume from real data.'}
                </p>
                <a className="button secondary sm" href="#workout">
                  Open workout logger
                </a>
              </div>
            )
          ) : bodySeries.length >= 2 ? (
            <>
              <TrendChart points={bodySeries} unit="kg" label="Body weight" />
              <p className="small mt">Only member-entered body weight measurements are plotted.</p>
            </>
          ) : (
            <div className="empty" style={{ padding: '28px 18px' }}>
              <User className="icon" />
              <h3>{bodySeries.length === 1 ? '1 measurement logged' : 'No measurements logged yet'}</h3>
              <p>
                {bodySeries.length === 1
                  ? `${bodySeries[0].value} kg recorded on ${bodySeries[0].label}. Add future check-ins in Member setup to chart a trend.`
                  : 'Log dated measurements in Member setup. Unmeasured body composition stays blank.'}
              </p>
              <a className="button secondary sm" href="#setup">
                Edit member profile
              </a>
            </div>
          )}
        </Panel>

        <Panel title="What the engine explains" tour="insight">
          <Summary icon={<TrendingUp size={18} className="icon" />} title="Comparable movements">
            Strength records use estimated maximum lifts keyed by exercise identity.
          </Summary>
          <Summary icon={<Clock size={18} className="icon" />} title="Actual observation windows">
            7-day and 28-day rolling volume recalculates as dates roll forward.
          </Summary>
          <Summary icon={<HelpCircle size={18} className="icon" />} title="Enough history to conclude">
            {training.acwr.recommendation}
          </Summary>
          <div className="hint mt">
            Progression is evaluated from real performed sets, not inferred from avatar level or unconfirmed plans.
          </div>
        </Panel>
      </div>

      <div className="grid three mt">
        <Metric
          title="SAVED WORKOUTS"
          value={training.workoutHistory.length}
          foot="Inspect the source activity in History"
          icon={<Dumbbell size={18} className="icon" />}
        />
        <Metric
          title="WORKLOAD BASELINE"
          value={training.acwr.isCalibrated ? 'Ready' : 'Calibrating'}
          foot={
            training.acwr.isCalibrated
              ? `ACWR ratio ${training.acwr.ratio.toFixed(2)}`
              : 'Needs more dated training history'
          }
          icon={<Activity size={18} className="icon" />}
        />
        <Metric
          title="BODY WEIGHT"
          value={profile.currentWeightKg ? `${profile.currentWeightKg} kg` : '—'}
          foot={profile.bodyFatPct != null ? `Body fat ${profile.bodyFatPct}%` : 'Body composition unmeasured'}
          icon={<User size={18} className="icon" />}
        />
      </div>

      <details className="card mt">
        <summary>Training metrics, nutrition targets and joint protection</summary>
        <div className="embed-flush">
          <BiometricsPanel />
        </div>
      </details>
    </>
  );
}

function Challenges() {
  const { dungeonGate: g } = useEvolStore();
  const complete = Math.max(0, g.bossMaxHp - g.bossCurrentHp);
  const pct = Math.min(100, Math.round((complete * 100) / Math.max(1, g.bossMaxHp)));

  return (
    <>
      <div className="grid split">
        <section className="card hero" data-tour="gate">
          <div className="hero-content">
            <span className="pill good">PERSONAL CHALLENGE</span>
            <h2>{g.name}</h2>
            <p>Log lifting volume toward the {g.bossName} challenge.</p>
            <div className="number mb">
              {complete.toLocaleString()}
              <small> / {g.bossMaxHp.toLocaleString()} kg</small>
            </div>
            <div className="progress-bar">
              <span style={{ width: `${pct}%` }} />
            </div>
          </div>
          <HeroArt />
        </section>

        <Panel title="What counts?" tour="challenge-evidence">
          <Summary icon={<Dumbbell size={18} className="icon" />} title="Confirmed lifting volume">
            Your recorded weight and repetitions contribute to the weekly gate.
          </Summary>
          <Summary icon={<Shield size={18} className="icon" />} title="Unique challenge reward">
            {g.rewards.title} · +{g.rewards.xp} XP
          </Summary>
          <div className="hint mt">
            Corrections or deletions in Activity history reconcile challenge volume and granted rewards deterministically.
          </div>
        </Panel>
      </div>

      <section className="card mt" data-tour="challenge-reward">
        <div className="row between wrap">
          <div>
            <h2>{g.cleared ? 'Challenge cleared' : 'Continue the challenge'}</h2>
            <p className="small" style={{ margin: 0 }}>
              {g.rewards.item} · Personal reward · No gym rank implied
            </p>
          </div>
          {g.cleared ? (
            <span className="pill good">CLEARED</span>
          ) : (
            <a href="#workout" className="button secondary">
              Log a workout
            </a>
          )}
        </div>
      </section>

      <details className="card mt" open={g.cleared || undefined}>
        <summary>Raid controls and quick volume session</summary>
        <div className="embed-flush">
          <DungeonRaidSection />
        </div>
      </details>
    </>
  );
}

export default function RefGrowth({ route }: { route: string }) {
  switch (route) {
    case 'today':
      return <Today />;
    case 'character':
      return <Character />;
    case 'coach':
      return <Coach />;
    case 'progress':
      return <Progress />;
    case 'challenges':
      return <Challenges />;
    case 'calendar':
      return (
        <div className="embed-flush" style={{ marginTop: 0 }}>
          <CalendarWidget />
        </div>
      );
    default:
      return null;
  }
}
