import { useRef, useState, type ReactNode } from 'react';
import {
  Building2,
  Calendar,
  Database,
  Download,
  Dumbbell,
  Heart,
  History,
  Link2,
  Lock,
  Shield,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import { useEvolStore } from '../lib/storage/persistent-store';
import { getLocalDateString } from '../lib/engines/streak-engine';
import type { WorkoutSessionRecord } from '../types/events';
import { SettingsView } from './SettingsView';

function Card({ title, children, tour, extra = '' }: { title: string; children: ReactNode; tour?: string; extra?: string }) {
  return (
    <section className={`card ${extra}`.trim()} data-tour={tour}>
      <div className="card-header">
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Line({ label, value, valueClass = '' }: { label: string; value: ReactNode; valueClass?: string }) {
  return (
    <div className="status-line">
      <span className="grow small">{label}</span>
      <strong className={`small ${valueClass}`.trim()}>{value}</strong>
    </div>
  );
}

function AtomModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="atom-modal-title">
        <div className="modal-head">
          <span className="eyebrow">EVOL · INTEGRATION BOUNDARY</span>
          <button type="button" className="icon-btn" aria-label="Close dialog" onClick={onClose}>
            <X size={16} className="icon" />
          </button>
        </div>
        <h2 id="atom-modal-title">AtomOS integration required</h2>
        <div className="hint crm mb">
          This feature is intentionally not connected. No membership, entry credential, verified attendance, or live rank is created by this local app.
        </div>
        <div className="status-line">
          <div>
            <strong>Agree the identity contract</strong>
            <small>Tenant, gym and external member mapping; server authorization.</small>
          </div>
        </div>
        <div className="status-line">
          <div>
            <strong>Agree versioned events</strong>
            <small>Stable event/record IDs, original occurrence times, corrections and voids.</small>
          </div>
        </div>
        <div className="status-line">
          <div>
            <strong>Verify and persist on the server</strong>
            <small>Source authentication, permission checks, durable acceptance and idempotency.</small>
          </div>
        </div>
        <div className="status-line">
          <div>
            <strong>Enable the member projection</strong>
            <small>Read-only membership/access; EVOL-owned progression and facility-scoped scores.</small>
          </div>
        </div>
        <div className="modal-actions">
          <a href="#blueprint" className="button secondary" onClick={onClose}>
            Open integration blueprint
          </a>
          <button type="button" className="button" onClick={onClose}>
            Understood
          </button>
        </div>
      </section>
    </div>
  );
}

function HistoryView() {
  const records = useEvolStore((s) => s.training.workoutHistory);
  const edit = useEvolStore((s) => s.editWorkout);
  const deleteWorkout = useEvolStore((s) => s.deleteWorkout);
  const [openId, setOpenId] = useState<string | null>(null);
  const [atomOpen, setAtomOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const selected = records.find((r) => r.id === openId);
  const deleteTarget = records.find((r) => r.id === confirmDeleteId);

  const sourceLabel: Record<WorkoutSessionRecord['source'], string> = {
    MANUAL_SELF_REPORTED: 'Self-reported',
    SYSTEM_SIMULATION: 'Simulation',
    ATOM_OS_VERIFIED: 'AtomOS record',
  };

  return (
    <div className="stack">
      {notice && (
        <div role="status" className="status-banner">
          <span>{notice}</span>
          <button type="button" className="banner-dismiss" onClick={() => setNotice('')}>
            Dismiss
          </button>
        </div>
      )}

      <section className="card" data-tour="history">
        <div className="card-header">
          <h2>Your recorded sessions</h2>
          <span className="pill local">Saved on this device</span>
        </div>
        {records.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Session</th>
                  <th>Evidence</th>
                  <th>Volume</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((w) => (
                  <tr key={w.id} data-tour="record">
                    <td>
                      <strong>{w.name}</strong>
                      <br />
                      <small>
                        {new Date(w.date).toLocaleString()} · v{w.version ?? 1}
                      </small>
                    </td>
                    <td>
                      <span className={`pill ${w.source === 'ATOM_OS_VERIFIED' ? 'good' : 'local'}`}>
                        {sourceLabel[w.source]}
                      </span>
                      <br />
                      <small>
                        {w.totalSets} sets · {w.durationMinutes} min
                      </small>
                    </td>
                    <td>{w.totalTonnageKg.toLocaleString()} kg</td>
                    <td>
                      <button
                        type="button"
                        className="button secondary sm"
                        aria-expanded={openId === w.id}
                        onClick={() => setOpenId(openId === w.id ? null : w.id)}
                      >
                        {openId === w.id ? 'Hide' : 'Details'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            <History className="icon" />
            <h3>Your history begins with actual activity.</h3>
            <p>No completed records have been generated from a running timer or an unconfirmed plan.</p>
            <a className="button" href="#workout">
              Log a session
            </a>
          </div>
        )}
      </section>

      {selected && (
        <Card title={selected.name} tour="corrections">
          <div className="row wrap mb">
            <span className={`pill ${selected.source === 'ATOM_OS_VERIFIED' ? 'good' : 'local'}`}>
              {sourceLabel[selected.source]}
            </span>
            <span className="pill">Version {selected.version ?? 1}</span>
          </div>
          <div className="code mb">
            record_id: {selected.id}
            <br />
            occurred_at: {selected.date}
            <br />
            source: {selected.source}
            <br />
            sets: {selected.totalSets} · duration_minutes: {selected.durationMinutes}
            {selected.measuredDurationSeconds != null ? ` · timer_seconds: ${selected.measuredDurationSeconds}` : ''}
          </div>
          <div className="mb">
            {selected.exercises.map((ex, i) => (
              <Line
                key={i}
                label={ex.exerciseName}
                value={ex.sets.map((s) => `${s.reps} × ${s.weightKg} kg${s.rpe ? ` @${s.rpe}` : ''}`).join(' · ')}
              />
            ))}
          </div>
          {selected.source === 'MANUAL_SELF_REPORTED' && (
            <form
              key={selected.id}
              onSubmit={(e) => {
                e.preventDefault();
                const fields = new FormData(e.currentTarget);
                edit(selected.id, {
                  name: String(fields.get('name')).trim(),
                  durationMinutes: Number(fields.get('duration')),
                });
                setNotice('Session correction saved and metrics recalculated.');
              }}
            >
              <div className="form-grid">
                <label className="field">
                  Session name
                  <input name="name" required defaultValue={selected.name} maxLength={90} />
                </label>
                <label className="field">
                  Duration · minutes
                  <input name="duration" type="number" min="1" max="1440" required defaultValue={selected.durationMinutes} />
                </label>
              </div>
              <div className="row wrap between mt">
                <button
                  type="button"
                  className="button danger sm"
                  onClick={() => setConfirmDeleteId(selected.id)}
                >
                  Delete record
                </button>
                <button className="button" type="submit">
                  Save correction
                </button>
              </div>
            </form>
          )}
        </Card>
      )}

      <div className="grid two">
        <Card title="How accepted AtomOS records appear">
          <div className="empty" style={{ padding: '26px 18px' }}>
            <Building2 className="icon" />
            <h3>AtomOS not integrated</h3>
            <p>Verified source label, external session ID, version and occurrence date will appear after backend acceptance.</p>
            <button type="button" className="button secondary" onClick={() => setAtomOpen(true)}>
              View integration contract
            </button>
          </div>
        </Card>
        <Card title="Corrections must stay coherent">
          <p className="small">
            Manual records follow EVOL’s local correction policy. AtomOS-owned records are corrected at their authoritative source and re-ingested by version.
          </p>
          <div className="code">correction → records → metrics → quests → reward reversals → original gym balances</div>
        </Card>
      </div>

      {deleteTarget && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDeleteId(null);
          }}
        >
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="del-modal-title">
            <div className="modal-head">
              <span className="eyebrow">EVOL · CONFIRM DELETION</span>
              <button type="button" className="icon-btn" aria-label="Cancel" onClick={() => setConfirmDeleteId(null)}>
                <X size={16} className="icon" />
              </button>
            </div>
            <h2 id="del-modal-title">Delete “{deleteTarget.name}”?</h2>
            <p>
              EVOL will remove this manual session and recalculate affected volume, PRs, quests, weekly challenge progress, and earned XP.
            </p>
            <div className="modal-actions">
              <button type="button" className="button secondary" onClick={() => setConfirmDeleteId(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="button danger"
                onClick={() => {
                  deleteWorkout(deleteTarget.id);
                  setConfirmDeleteId(null);
                  setOpenId(null);
                  setNotice('Manual session removed and progression reconciled.');
                }}
              >
                Delete record
              </button>
            </div>
          </section>
        </div>
      )}

      <AtomModal open={atomOpen} onClose={() => setAtomOpen(false)} />
    </div>
  );
}

export default function RefAccount({ route }: { route: string }) {
  const { profile, rpg, training, simulateCheckIn, exportStateJson, importStateJson, resetToNewUser, storageWarning } =
    useEvolStore();
  const gym = rpg.gymContext;
  const checkedIn =
    rpg.lastCheckInDate === getLocalDateString() || !!rpg.activityCalendar?.[getLocalDateString()]?.checkedIn;

  const [atomOpen, setAtomOpen] = useState(false);
  const [accountModal, setAccountModal] = useState(false);
  const [conflictModal, setConflictModal] = useState(false);
  const [resetModal, setResetModal] = useState(false);
  const [communityPreview, setCommunityPreview] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (route === 'history') return <HistoryView />;
  if (route === 'setup') {
    return (
      <section className="card" data-tour="profile">
        <div className="embed-flush" style={{ marginTop: 0 }}>
          <SettingsView initialSection="PROFILE" />
        </div>
      </section>
    );
  }

  if (route === 'settings') {
    const handleExport = () => {
      try {
        const json = exportStateJson();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `EVOL_Local_Backup_${getLocalDateString()}.json`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setNotice({ text: 'Local backup JSON downloaded.' });
      } catch {
        setNotice({ text: 'Unable to export backup JSON.', error: true });
      }
    };

    const handleImport = (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const ok = importStateJson(String(reader.result || ''));
        setNotice(
          ok
            ? { text: 'Backup imported and local state restored.' }
            : { text: 'Invalid backup file. Existing records were kept intact.', error: true }
        );
      };
      reader.readAsText(file);
    };

    return (
      <div className="stack">
        {notice && (
          <div role={notice.error ? 'alert' : 'status'} className={`status-banner ${notice.error ? 'error' : ''}`}>
            <span>{notice.text}</span>
            <button type="button" className="banner-dismiss" onClick={() => setNotice(null)}>
              Dismiss
            </button>
          </div>
        )}

        <div className="grid two">
          <Card title="Sharing & privacy" tour="privacy">
            <Line label="Share eligible activity with my gym" value="Awaiting AtomOS" valueClass="amber" />
            <Line label="Optional AI explanation context" value="Local rules only" valueClass="blue" />
            <p className="small mt">
              Your profile and activity stay on this device. No gym CRM or external AI provider receives data.
            </p>
          </Card>

          <Card title="Device & synchronization" tour="sync">
            <div className="status-line">
              <div className="session-symbol">
                <Database size={18} className="icon" />
              </div>
              <div>
                <strong>Local browser storage</strong>
                <small>{storageWarning || `${training.workoutHistory.length} saved workout records on this device`}</small>
              </div>
            </div>
            <div className="status-line">
              <div className="session-symbol">
                <Lock size={18} className="icon" />
              </div>
              <div>
                <strong>No cross-device account</strong>
                <small>Cloud sync requires a future EVOL backend</small>
              </div>
            </div>
            <div className="hint mt">
              Use JSON export below to keep a copy of your local records before switching browsers or devices.
            </div>
          </Card>
        </div>

        <section className="card" data-tour="export">
          <div className="card-header">
            <h2>Your data controls</h2>
            <span className="pill local">Local device storage</span>
          </div>
          <p>
            Export or restore your local EVOL state as JSON. Resetting clears local records on this device only.
          </p>
          <div className="row wrap">
            <button type="button" className="button" onClick={handleExport}>
              <Download size={16} className="icon" /> Export backup JSON
            </button>
            <button type="button" className="button secondary" onClick={() => fileInputRef.current?.click()}>
              <Upload size={16} className="icon" /> Import backup JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="inline-input-file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImport(file);
                e.target.value = '';
              }}
            />
            <button type="button" className="button secondary" onClick={() => setResetModal(true)}>
              Reset local data
            </button>
            <a className="button secondary" href="#setup">
              Edit member preferences
            </a>
          </div>
        </section>

        <details className="card">
          <summary>Audio, adaptive override test and demo dataset</summary>
          <div className="embed-flush">
            <SettingsView initialSection="SYSTEM" />
          </div>
        </details>

        {resetModal && (
          <div
            className="modal-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) setResetModal(false);
            }}
          >
            <section className="modal" role="dialog" aria-modal="true" aria-labelledby="reset-modal-title">
              <div className="modal-head">
                <span className="eyebrow">EVOL · RESET LOCAL DATA</span>
                <button type="button" className="icon-btn" aria-label="Cancel" onClick={() => setResetModal(false)}>
                  <X size={16} className="icon" />
                </button>
              </div>
              <h2 id="reset-modal-title">Reset local records to Level 1?</h2>
              <p>
                This resets your local workouts, recovery logs, profile, and progression on this device. Export a JSON backup first if you want to keep a copy.
              </p>
              <div className="modal-actions">
                <button type="button" className="button secondary" onClick={() => setResetModal(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="button danger"
                  onClick={() => {
                    resetToNewUser();
                    setResetModal(false);
                    setNotice({ text: 'Local profile reset to Level 1.' });
                  }}
                >
                  Reset local data
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }

  if (route === 'account') {
    return (
      <div className="stack">
        <div className="grid two">
          <Card title="EVOL account" tour="account">
            <div className="row wrap mb">
              <span className="pill local">Standalone member</span>
              <span className="pill crm">Cloud sign-in not connected</span>
            </div>
            <h2 style={{ fontSize: '1.7rem' }}>A member before a membership.</h2>
            <p>
              <strong>{profile.name}</strong> · {profile.hunterTitle}. Your personal history and preferences stay independent of any gym connection.
            </p>
            <div className="row wrap">
              <button type="button" className="button" onClick={() => setAccountModal(true)}>
                Sign in / cloud sync status
              </button>
              <a className="button secondary" href="#setup">
                Edit my profile
              </a>
            </div>
            <p className="small mt">No password or cloud authentication token is requested or stored in this local app.</p>
          </Card>

          <Card title="Saved on this device" tour="device-state">
            <div className="status-line">
              <div className="session-symbol">
                <Database size={18} className="icon" />
              </div>
              <div>
                <strong>{training.workoutHistory.length} local workout records</strong>
                <small>Level {rpg.level} · {rpg.xp.toLocaleString()} personal XP</small>
              </div>
            </div>
            <div className="status-line">
              <div className="session-symbol">
                <Lock size={18} className="icon" />
              </div>
              <div>
                <strong>Server acceptance unavailable</strong>
                <small>An EVOL backend is required for cross-device sync</small>
              </div>
            </div>
            <div className="row wrap mt">
              <a href="#history" className="button secondary sm">
                Open activity history
              </a>
              <a href="#settings" className="button secondary sm">
                Data backup controls
              </a>
            </div>
          </Card>
        </div>

        <section className="card" data-tour="conflicts">
          <div className="card-header">
            <h2>When two versions disagree</h2>
            <span className="pill local">Sync interface preview</span>
          </div>
          <p>
            When cloud sync is introduced, EVOL will compare local drafts against accepted server versions, show conflicts, and keep recoverable drafts rather than silently overwriting activity.
          </p>
          <button type="button" className="button secondary" onClick={() => setConflictModal(true)}>
            View conflict resolution example
          </button>
        </section>

        {accountModal && (
          <div
            className="modal-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) setAccountModal(false);
            }}
          >
            <section className="modal" role="dialog" aria-modal="true" aria-labelledby="account-modal-title">
              <div className="modal-head">
                <span className="eyebrow">EVOL · CLOUD ACCOUNT</span>
                <button type="button" className="icon-btn" aria-label="Close" onClick={() => setAccountModal(false)}>
                  <X size={16} className="icon" />
                </button>
              </div>
              <h2 id="account-modal-title">EVOL account backend required</h2>
              <p>
                Cloud sign-in, account recovery, and cross-device synchronization require a deployed EVOL authentication and database service.
              </p>
              <div className="hint">
                Proposed flow: sign in → establish member identity → restore account-scoped data → reconcile device outbox. AtomOS linking is a separate, later step.
              </div>
              <div className="modal-actions">
                <a href="#blueprint" className="button secondary" onClick={() => setAccountModal(false)}>
                  Review database ownership
                </a>
                <button type="button" className="button" onClick={() => setAccountModal(false)}>
                  Understood
                </button>
              </div>
            </section>
          </div>
        )}

        {conflictModal && (
          <div
            className="modal-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) setConflictModal(false);
            }}
          >
            <section className="modal" role="dialog" aria-modal="true" aria-labelledby="conflict-modal-title">
              <div className="modal-head">
                <span className="eyebrow">EVOL · SYNC EXAMPLE</span>
                <button type="button" className="icon-btn" aria-label="Close" onClick={() => setConflictModal(false)}>
                  <X size={16} className="icon" />
                </button>
              </div>
              <h2 id="conflict-modal-title">Resolve a record conflict</h2>
              <div className="hint crm mb">Illustrative state only. No real account record is being changed.</div>
              <div className="grid two">
                <div className="card">
                  <h3>Device draft · v2</h3>
                  <p className="small" style={{ marginBottom: 0 }}>
                    Corrected load: 12.5 kg
                    <br />
                    Pending upload
                  </p>
                </div>
                <div className="card">
                  <h3>Accepted record · v3</h3>
                  <p className="small" style={{ marginBottom: 0 }}>
                    Corrected load: 15 kg
                    <br />
                    Newer server evidence
                  </p>
                </div>
              </div>
              <p className="small mt">
                Compare versions, preserve the device draft, and submit an explicit correction against the latest record. Do not silently accept stale data.
              </p>
              <div className="modal-actions">
                <button type="button" className="button" onClick={() => setConflictModal(false)}>
                  Keep reviewing
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }

  if (route === 'competition') {
    return (
      <div className="stack">
        <div className="hint crm" data-tour="eligibility">
          <Lock size={15} /> Real competition requires AtomOS participation plus an authenticated EVOL backend. No live rank, gym XP, or shared score is active.
        </div>

        <section className="card" data-tour="community">
          <div className="card-header">
            <h2>Your gym community</h2>
            <span className="pill crm">INTEGRATION REQUIRED</span>
          </div>

          {communityPreview ? (
            <>
              <div className="hint mb">
                SYNTHETIC LAYOUT PREVIEW · These challenges, members, and scores are layout examples, not real gym data.
              </div>
              <div className="grid three">
                {[
                  ['Consistency club', '8 / 12 sessions', <Calendar size={18} className="icon" key="c" />],
                  ['Community lifting quest', 'Shared activity goal', <Dumbbell size={18} className="icon" key="d" />],
                  ['Recovery week', 'Healthy participation', <Heart size={18} className="icon" key="h" />],
                ].map(([title, desc, ic]) => (
                  <div key={String(title)} className="achievement">
                    {ic}
                    <h3 style={{ marginTop: 10 }}>{title}</h3>
                    <p style={{ marginBottom: 12 }}>{desc}</p>
                    <button type="button" className="button secondary sm" onClick={() => setAtomOpen(true)}>
                      Eligibility details
                    </button>
                  </div>
                ))}
              </div>
              <div className="table-wrap mt">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Preview position</th>
                      <th>Sample member</th>
                      <th>Example score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {['A', 'B', 'C'].map((n, i) => (
                      <tr key={n}>
                        <td>{i + 1}</td>
                        <td>Sample member {n}</td>
                        <td>{[1240, 1180, 1060][i]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="row mt">
                <button type="button" className="button secondary sm" onClick={() => setCommunityPreview(false)}>
                  Hide preview
                </button>
              </div>
            </>
          ) : (
            <div className="empty">
              <Trophy className="icon" />
              <h3>Your next community chapter is waiting.</h3>
              <p>
                Individual progress works now on this device. Verified gym challenges and rankings begin only when shared participation and server score processing are connected.
              </p>
              <div className="row wrap" style={{ justifyContent: 'center' }}>
                <button type="button" className="button" onClick={() => setCommunityPreview(true)}>
                  Preview community layout
                </button>
                <a className="button secondary" href="#challenges">
                  Open personal challenge
                </a>
              </div>
            </div>
          )}
        </section>

        <Card title="Facility participation (local)">
          <Line label="Saved facility label" value={gym.localGymName || 'Local Gym'} />
          <Line label="Local gym XP" value={gym.localGymXp.toLocaleString()} />
          <Line
            label={gym.isDemoScenario ? 'Simulated facility rank' : 'Live facility rank'}
            value={gym.isDemoScenario ? gym.facilityRank ?? 'Unranked' : 'Awaiting AtomOS'}
            valueClass={gym.isDemoScenario ? '' : 'amber'}
          />
        </Card>

        <Card title="Fairness starts with clear evidence">
          <p className="small">
            Scores use gym-scoped eligible activity, unique grants, correction handling, and explicit sharing choices. Source acceptance validates the record’s origin; it is not proof of the exact physical performance.
          </p>
          <button type="button" className="button secondary" onClick={() => setAtomOpen(true)}>
            Review AtomOS dependencies
          </button>
        </Card>

        <AtomModal open={atomOpen} onClose={() => setAtomOpen(false)} />
      </div>
    );
  }

  // My gym & membership (#gym)
  return (
    <div className="stack">
      <section className="card boundary-card" data-tour="connect">
        <div className="row between wrap mb">
          <span className="pill crm">ATOMOS INTEGRATION REQUIRED</span>
          <Lock size={20} className="icon amber" />
        </div>
        <h2 style={{ fontSize: '1.8rem', maxWidth: 480 }}>
          Your gym is an input.
          <br />
          Your progress is your own.
        </h2>
        <p>
          EVOL does not create memberships, authorize entry, or operate the front desk. Connect AtomOS when its backend and identity contract are ready.
        </p>
        <button type="button" className="button secondary" onClick={() => setAtomOpen(true)}>
          <Link2 size={16} className="icon" /> View connection requirements
        </button>
      </section>

      <div className="grid two">
        <Card title="Membership & access" tour="membership">
          <Line label="Local facility label" value={gym.localGymName || 'Not set'} />
          <Line label="Membership status" value="Awaiting AtomOS" valueClass="amber" />
          <Line label="Access entitlement" value="Unavailable" valueClass="amber" />
          <Line label="Verified attendance" value="No accepted source yet" valueClass="amber" />
          <div className="hint mt">
            A local check-in records participation in EVOL only. Facility entry and verified attendance require AtomOS authorization.
          </div>
          <div className="row wrap mt">
            <button type="button" className="button secondary" disabled={checkedIn} onClick={simulateCheckIn}>
              {checkedIn ? 'Local check-in recorded today' : 'Record local check-in (EVOL only)'}
            </button>
            <button type="button" className="button secondary" onClick={() => setAtomOpen(true)}>
              Membership details
            </button>
          </div>
        </Card>

        <Card title="Your permanent member context" tour="gym-boundary">
          <div className="session-summary">
            <div className="session-symbol">
              <Shield size={18} className="icon" />
            </div>
            <div>
              <strong>{rpg.personalProgress.totalXp.toLocaleString()} personal XP</strong>
              <small>Retained when you change facilities (Level {rpg.level})</small>
            </div>
          </div>
          <div className="session-summary">
            <div className="session-symbol">
              <History size={18} className="icon" />
            </div>
            <div>
              <strong>Personal history and preferences</strong>
              <small>PRs, measurements and character arcs travel with you</small>
            </div>
          </div>
          <div className="hint mt">
            Local gym XP ({gym.localGymXp.toLocaleString()}) stays scoped to its facility. Previous gym participation is archived when switching gyms.
          </div>
        </Card>
      </div>

      <section className="card">
        <div className="card-header">
          <h2>What stays outside the member app</h2>
          <span className="pill crm">AtomOS operational scope</span>
        </div>
        <p className="small" style={{ marginBottom: 0 }}>
          Gym registration · Membership billing · Staff and trainer administration · Access systems · Attendance administration · Operational gym analytics. EVOL exposes only the member-relevant, permission-limited view.
        </p>
      </section>

      <AtomModal open={atomOpen} onClose={() => setAtomOpen(false)} />
    </div>
  );
}
