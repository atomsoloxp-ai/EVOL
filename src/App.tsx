import React, { useEffect, useState, useRef } from 'react';
import {
  Home,
  User,
  Calendar,
  Dumbbell,
  Heart,
  Leaf,
  ChartNoAxesCombined,
  Check,
  Shield,
  MessageCircle,
  History,
  Building,
  Trophy,
  Sparkles,
  Lock,
  Settings,
  Search,
  CircleHelp,
  Menu,
  X,
  Volume2,
  VolumeX,
  Layers,
} from 'lucide-react';
import { reference } from './reference-data';
import RefTraining from './components/RefTraining';
import RefGrowth from './components/RefGrowth';
import RefAccount from './components/RefAccount';
import { SystemAlertModal } from './components/SystemAlertModal';
import { OnboardingModal } from './components/OnboardingModal';
import { HonestyCheckModal } from './components/HonestyCheckModal';
import { ApologyModal } from './components/ApologyModal';
import { sound } from './lib/audio/sound-fx';
import { useEvolStore } from './lib/storage/persistent-store';

const icons: Record<string, typeof Home> = {
  home: Home,
  user: User,
  calendar: Calendar,
  dumbbell: Dumbbell,
  heart: Heart,
  leaf: Leaf,
  chart: ChartNoAxesCombined,
  check: Check,
  shield: Shield,
  chat: MessageCircle,
  history: History,
  building: Building,
  trophy: Trophy,
  spark: Sparkles,
  lock: Lock,
  settings: Settings,
};

const GROUP_ORDER = ['YOUR FITNESS', 'YOUR GROWTH', 'YOUR GYM', 'YOUR RECORDS', 'ACCOUNT'] as const;

const pages = [
  ...reference.pages,
  {
    id: 'calendar',
    group: 'YOUR RECORDS',
    name: 'Activity calendar',
    icon: 'calendar',
    eyebrow: 'YOUR RECORD OF EFFORT',
    title: 'Your activity calendar.',
    description: 'Review training days, daily check-ins, recovery rewards, and streak history.',
    tag: 'EVOL',
    steps: [
      ['Daily check-in slots', 'Verify your check-in, recovery reward, daily goals, and workout XP caps for today.', 'calendar-slots'],
      ['Browse past days', 'Select any date to inspect the recorded sessions, recovery observation, and claimed goals.', 'calendar-grid'],
      ['Protect your streak', 'Use a streak freeze when you need planned time off instead of logging fake activity.', 'calendar-streak'],
    ],
    data: 'EVOL derives calendar summaries from locally saved workouts, recovery observations, and reward ledger records. Daily check-ins here are local only.',
    action: 'history',
  },
];

const aliases: Record<string, string> = {
  hunter: 'character',
  system: 'coach',
  dungeon: 'challenges',
};

function currentRoute() {
  const key = location.hash.slice(1).toLowerCase();
  return aliases[key] || (pages.some((p) => p.id === key) || ['journey', 'blueprint'].includes(key) ? key : 'today');
}

function JourneyView() {
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">THE MEMBER LIFECYCLE</div>
          <h1>One connected progression loop.</h1>
          <p>Explore the eight phases. Each phase links to the member screen and identifies its data dependency.</p>
        </div>
        <div className="heading-side">
          <span className="page-label">PRODUCT WALKTHROUGH</span>
        </div>
      </div>
      <div className="hint mb">
        Profile + activity + recovery → current context → next actions → accepted evidence → personal growth. AtomOS is a future input adapter; the standalone loop remains useful today.
      </div>
      <div className="flow-rail">
        {reference.phases.map(([title, id, desc, owner], i) => {
          const targetPage = pages.find((p) => p.id === id);
          return (
            <a className="phase" key={id + i} href={'#' + id}>
              <div className="eyebrow">PHASE {i + 1}</div>
              <h2>{title}</h2>
              <p>{desc}</p>
              <small>{owner}</small>
              <div className="phase-link">
                <span className="text-link">Explore {targetPage?.name || id}</span>
              </div>
            </a>
          );
        })}
      </div>
      <div className="grid two mt">
        <section className="card">
          <div className="card-header">
            <h2>First-day flow</h2>
          </div>
          <p>
            Set up your member profile, review your assigned session, record actual performance, check recovery, and see the next recommendation. Claim eligible rewards after objectives are met.
          </p>
          <a className="button" href="#setup">
            Begin member setup
          </a>
        </section>
        <section className="card">
          <div className="card-header">
            <h2>Connected-gym flow</h2>
          </div>
          <p>
            Link identity and consent, read membership from AtomOS, accept versioned activity events, then enable gym-scoped challenges. Changing gyms preserves personal history.
          </p>
          <a className="button secondary" href="#gym">
            Explore gym connection
          </a>
        </section>
      </div>
    </>
  );
}

function BlueprintView() {
  const [blueprintTab, setBlueprintTab] = useState<'ownership' | 'storage' | 'integration' | 'reliability'>('ownership');
  const [dataFilter, setDataFilter] = useState<'ALL' | 'EVOL' | 'AtomOS' | 'DEVICE'>('ALL');

  const rows = reference.tables.filter((t) =>
    dataFilter === 'ALL' ? true : dataFilter === 'EVOL' ? t[0].includes('EVOL') : t[0] === dataFilter
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">THE DATA BEHIND THE EXPERIENCE</div>
          <h1>One member. Clear ownership.</h1>
          <p>Reference architecture separating EVOL personal records, future AtomOS gym operations, and device storage. This app currently saves member progress locally on this device.</p>
        </div>
        <div className="heading-side">
          <span className="page-label">REFERENCE ARCHITECTURE</span>
        </div>
      </div>

      <nav className="blueprint-nav" aria-label="Data blueprint sections">
        {(
          [
            ['ownership', 'Ownership matrix'],
            ['storage', 'Database vs device'],
            ['integration', 'AtomOS contracts'],
            ['reliability', 'Trust & corrections'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={'filter ' + (blueprintTab === id ? 'active' : '')}
            onClick={() => setBlueprintTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      {blueprintTab === 'ownership' && (
        <>
          <div className="toolbar mb">
            {(
              [
                ['ALL', 'All data'],
                ['EVOL', 'EVOL'],
                ['AtomOS', 'AtomOS'],
                ['DEVICE', 'On device'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={'filter ' + (dataFilter === val ? 'active' : '')}
                onClick={() => setDataFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="card table-wrap">
            <table className="table matrix-table">
              <thead>
                <tr>
                  <th>Owner</th>
                  <th>Proposed entity</th>
                  <th>Core fields</th>
                  <th>Boundary / rule</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([owner, entity, fields, rule]) => (
                  <tr key={entity}>
                    <td>
                      <span className={'pill ' + (owner === 'AtomOS' ? 'crm' : owner === 'DEVICE' ? 'local' : 'good')}>
                        {owner}
                      </span>
                    </td>
                    <td>
                      <strong>{entity}</strong>
                    </td>
                    <td>{fields}</td>
                    <td className="muted">{rule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small mt">
            Logical ownership stays separate even if future services share a physical database. Keep APIs, permissions, and correction authority explicit.
          </p>
        </>
      )}

      {blueprintTab === 'storage' && (
        <>
          <div className="grid two">
            <section className="card">
              <div className="card-header">
                <h2>EVOL production database</h2>
              </div>
              <p>
                Canonical personal profile, preferences, measurements, plans, recovery/intake records, accepted manual activity, progression ledger, and consents.
              </p>
              <div className="hint">
                Authenticated member access, server-side reward authority, audited versioned corrections, and scoped gym projections.
              </div>
            </section>
            <section className="card">
              <div className="card-header">
                <h2>AtomOS operational authority</h2>
              </div>
              <p>
                Tenant/gym identity, operational member mapping, membership/entitlements, access/attendance, and authoritative workout records.
              </p>
              <div className="hint crm">
                EVOL stores references or an accepted projection. It does not administer the gym or independently overwrite AtomOS records.
              </div>
            </section>
            <section className="card">
              <div className="card-header">
                <h2>Device drafts &amp; cache</h2>
              </div>
              <p>
                Workout/recovery drafts, timer state, pending operations, reference catalog cache, and accepted read cache.
              </p>
              <div className="code">
                account_id + device_id + operation_id
                <br />
                pending | accepted | rejected | conflict
                <br />
                schema_version + last_server_ack
              </div>
              <p className="small mt">
                Currently EVOL stores its standalone member records locally in browser storage with validation and JSON export/import backup.
              </p>
            </section>
            <section className="card">
              <div className="card-header">
                <h2>Small localStorage preferences</h2>
              </div>
              <p>Theme, tutorial completion, selected screen, audio mute, and other small UI preferences.</p>
              <div className="hint">
                For production cloud accounts, move canonical health and workout history out of a single browser blob into an authenticated backend + account-scoped IndexedDB outbox.
              </div>
            </section>
          </div>
          <section className="card mt">
            <h2>What should not live in member-readable storage?</h2>
            <p>
              Gemini API keys, AtomOS OAuth secrets, privileged access tokens, payment details, gym staff/admin records, or unsigned “verified” activity claims. Use server-held secrets, minimum necessary projections, and authenticated authorization.
            </p>
          </section>
        </>
      )}

      {blueprintTab === 'integration' && (
        <>
          <div className="card boundary-card mb">
            <h2>Future adapter, explicit contract.</h2>
            <p>
              AtomOS is not connected in this app. Event names below are proposed interfaces to agree with its team, not existing live endpoints.
            </p>
          </div>
          <div className="card table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Member feature</th>
                  <th>AtomOS input</th>
                  <th>EVOL responsibility</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Link my gym', 'Tenant/member mapping + granted scopes', 'Associate identities after server authorization'],
                  ['Membership & access', 'Membership/entitlement state', 'Show read-only member projection; no billing authority'],
                  ['Verified check-in', 'MEMBER_CHECKED_IN / corrected / voided', 'Attendance context, eligible habit/gym grants'],
                  ['Workout progression', 'WORKOUT_COMPLETED with atomic sets/version', 'Normalize, derive metrics, decide next session'],
                  ['Workout correction', 'WORKOUT_CORRECTED or newer record version', 'Recompute dependent metrics and compensate grants'],
                  ['Change facility', 'Participation joined/ended', 'Archive gym context; retain personal progress'],
                  ['Gym community', 'Eligible participation + accepted activity', 'Own challenge rules, score ledger and ranking cache'],
                ].map((r) => (
                  <tr key={r[0]}>
                    {r.map((cell) => (
                      <td key={cell}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid two mt">
            <section className="card">
              <div className="card-header">
                <h2>Required event envelope</h2>
              </div>
              <div className="code">
                event_id · event_type · schema_version
                <br />
                tenant_id · gym_id · external_member_id
                <br />
                record_id · record_version · occurred_at
                <br />
                received_at · source · payload
                <br />
                correlation / original operation reference
              </div>
              <p className="small mt">
                Transport authentication and signature verification happen on the server. Preserve original timestamps and reject unknown member/facility mappings.
              </p>
            </section>
            <section className="card">
              <div className="card-header">
                <h2>One ingestion path</h2>
              </div>
              <p>
                Validate → persist accepted version → derive metrics → reconcile assignment evidence → apply idempotent grants → publish post-commit notification.
              </p>
              <div className="hint">
                Duplicates do not re-award. Older versions do not roll back newer data. Invalid/rejected writes remain retryable. A tombstone revokes evidence explicitly.
              </div>
            </section>
          </div>
        </>
      )}

      {blueprintTab === 'reliability' && (
        <>
          <div className="grid two">
            <section className="card">
              <div className="card-header">
                <h2>Identity &amp; permissions</h2>
              </div>
              <p>
                Every personal row is scoped to its authenticated member. Every facility row is additionally scoped to tenant/gym. A client-supplied member ID is not authorization.
              </p>
              <p className="small">
                Gym staff access needs explicit product scope and consent. Never give a member app general CRM administrative access.
              </p>
            </section>
            <section className="card">
              <div className="card-header">
                <h2>Corrections &amp; point spending</h2>
              </div>
              <p>
                Reward grants reference evidence versions and gym ownership. Append a compensating entry when evidence changes. Point allocations spend an earned budget and reconcile on level rollback.
              </p>
              <div className="code">
                grant_id + cause + evidence_ref + gym_id
                <br />
                personal_delta / gym_delta / stat_delta
                <br />
                reversal_of + reason + processed_at
              </div>
            </section>
            <section className="card">
              <div className="card-header">
                <h2>Time, freshness &amp; uncertainty</h2>
              </div>
              <p>
                Store UTC timestamps plus the member’s day/timezone policy. Record recovery intervals; recompute rolling windows on resume and day transitions.
              </p>
              <p className="small">
                Missing HRV and body composition stay unmeasured. Calibrating workload must not be displayed as a measured optimum.
              </p>
            </section>
            <section className="card">
              <div className="card-header">
                <h2>Privacy &amp; lifecycle</h2>
              </div>
              <p>
                Keep consent versions, revocation, and retention policies. Give members authenticated export/deletion workflows, integration disconnect, and account-scoped cache cleanup.
              </p>
              <p className="small">
                Local JSON export and reset controls are available under Settings &amp; data for this standalone build.
              </p>
            </section>
          </div>
          <div className="hint mt">
            Before cloud launch: validate migrations, malformed data, quota failure, duplicate/out-of-order events, invalid dates, source corrections, cross-gym changes, logout isolation, and real Android/iPhone install/offline/update behavior.
          </div>
        </>
      )}
    </>
  );
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);
  const [menu, setMenu] = useState(false);
  const [guide, setGuide] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 1250 : false));
  const [step, setStep] = useState(-1);
  const [query, setQuery] = useState('');
  const [muted, setMuted] = useState(() => sound.isMuted());
  const searchRef = useRef<HTMLDivElement>(null);

  const name = useEvolStore((s) => s.profile.name) || 'Member';
  const {
    pendingHonestyCheckQuestId,
    confirmHonestyQuestClaim,
    setPendingHonestyCheck,
    isApologyModalOpen,
    completePenaltyOath,
    quests,
    storageWarning,
    dismissStorageWarning,
    refreshDailyStateIfNeeded,
  } = useEvolStore();

  useEffect(() => {
    const clearHighlights = () => {
      document.querySelectorAll('.highlight').forEach((el) => el.classList.remove('highlight'));
    };
    const change = () => {
      clearHighlights();
      setRoute(currentRoute());
      setMenu(false);
      setStep(-1);
      setQuery('');
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false);
        setQuery('');
        if (window.innerWidth <= 1250) {
          setGuide(false);
        }
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setQuery('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  // Refresh date-aware metrics & daily rollover on mount and window focus/visibility resume
  useEffect(() => {
    refreshDailyStateIfNeeded();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshDailyStateIfNeeded();
      }
    };
    window.addEventListener('focus', handleVisibility);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('focus', handleVisibility);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshDailyStateIfNeeded]);

  const page = pages.find((p) => p.id === route) || pages[0];
  const review = ['journey', 'blueprint'].includes(route);
  const pendingQuest = quests.find((q) => q.id === pendingHonestyCheckQuestId) || null;
  const searchMatches = query.trim()
    ? pages.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6)
    : [];

  function navLink(p: typeof page) {
    const Icon = icons[p.icon] || Home;
    return (
      <a
        key={p.id}
        className={'nav-link ' + (route === p.id ? 'active' : '')}
        href={'#' + p.id}
        aria-current={route === p.id ? 'page' : undefined}
        onClick={() => {
          setMenu(false);
          setQuery('');
        }}
      >
        <Icon size={20} className="icon" />
        {p.name}
      </a>
    );
  }

  function handleTourStep(idx: number, targetKey: string) {
    setStep(idx);
    document.querySelectorAll('.highlight').forEach((x) => x.classList.remove('highlight'));
    const target = document.getElementById(targetKey) || document.querySelector(`[data-tour="${targetKey}"]`);
    if (target) {
      target.classList.add('highlight');
      target.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
      });
    }
    if (window.innerWidth <= 1250) {
      setGuide(false);
    }
  }

  return (
    <>
      <aside className={'sidebar ' + (menu ? 'open' : '')} aria-label="Primary sidebar">
        <a href="#today" className="brand" onClick={() => setMenu(false)}>
          <span className="brandmark">E</span>EVOL<em>.</em>
        </a>
        <div className="brand-sub">BECOME YOUR NEXT LEVEL</div>
        <nav className="nav-scroll" aria-label="Member navigation">
          {GROUP_ORDER.map((group) => {
            const groupPages = pages.filter((p) => p.group === group);
            if (!groupPages.length) return null;
            return (
              <React.Fragment key={group}>
                <div className="nav-group">{group}</div>
                {groupPages.map(navLink)}
              </React.Fragment>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <div className="avatar">{name.slice(0, 1).toUpperCase()}</div>
          <div>
            <strong>{name}</strong>
            <small>Local member profile</small>
          </div>
        </div>
      </aside>

      {menu && <button type="button" className="rail-dismiss" aria-label="Close navigation" onClick={() => setMenu(false)} />}

      <div className="workspace">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn mobile-menu"
            aria-label="Open navigation"
            aria-expanded={menu}
            onClick={() => {
              const next = !menu;
              setMenu(next);
              if (next && window.innerWidth <= 1250) setGuide(false);
            }}
          >
            <Menu size={19} className="icon" />
          </button>

          <nav className="mode-tabs" aria-label="View mode">
            {(
              [
                ['today', 'Member app', 'App'],
                ['journey', 'User journey', 'Journey'],
                ['blueprint', 'Data blueprint', 'Data'],
              ] as const
            ).map(([id, title, short]) => (
              <button
                key={id}
                type="button"
                className={(id === 'today' ? !review : route === id) ? 'active' : ''}
                onClick={() => {
                  location.hash = id;
                }}
                aria-label={title}
              >
                <span className="mode-long">{title}</span>
                <span className="mode-short">{short}</span>
              </button>
            ))}
          </nav>

          <div className="top-actions">
            <div className="search-wrap" ref={searchRef}>
              <Search className="icon" size={18} />
              <input
                className="search"
                type="search"
                aria-label="Find a screen"
                placeholder="Find a screen"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query.trim() && (
                <div className="search-results">
                  {searchMatches.length ? (
                    searchMatches.map(navLink)
                  ) : (
                    <div className="empty-search">No matching screen</div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="icon-btn"
              aria-label={muted ? 'Enable sound' : 'Mute sound'}
              onClick={() => {
                sound.setMuted(!muted);
                setMuted(!muted);
              }}
            >
              {muted ? <VolumeX size={18} className="icon" /> : <Volume2 size={18} className="icon" />}
            </button>

            {!review && (
              <button
                type="button"
                className="help-btn"
                aria-expanded={guide}
                aria-label="Page tutorial"
                onClick={() => {
                  const next = !guide;
                  setGuide(next);
                  if (next) setMenu(false);
                }}
              >
                <CircleHelp size={17} className="icon" />
                Page tutorial
              </button>
            )}
          </div>
        </header>

        <div className="prototype-banner">
          <span>
            <b>LOCAL MEMBER WORKSPACE</b> · Saved on this device · No live AtomOS connection
          </span>
          <a href="#gym">Gym connection</a>
        </div>

        <div className={'layout ' + (!guide || review ? 'no-guide' : '')}>
          <main className="content" id="main">
            {storageWarning && (
              <div role="alert" className="status-banner error">
                <span>{storageWarning}</span>
                <button type="button" className="banner-dismiss" onClick={dismissStorageWarning}>
                  Dismiss
                </button>
              </div>
            )}

            {review ? (
              route === 'journey' ? (
                <JourneyView />
              ) : (
                <BlueprintView />
              )
            ) : (
              <>
                <div className="page-heading">
                  <div>
                    <div className="eyebrow">{page.eyebrow}</div>
                    <h1>{page.title}</h1>
                    <p>{page.description}</p>
                  </div>
                  <div className="heading-side">
                    <span className={'page-label ' + (page.tag.includes('ATOMOS') ? 'crm' : '')}>{page.tag}</span>
                  </div>
                </div>

                {['plan', 'workout', 'quests', 'recovery', 'nutrition'].includes(route) ? (
                  <RefTraining key={route} route={route} />
                ) : ['today', 'progress', 'character', 'coach', 'challenges', 'calendar'].includes(route) ? (
                  <RefGrowth key={route} route={route} />
                ) : (
                  <RefAccount key={route} route={route} />
                )}

                <footer className="page-footer">
                  <span className="small">
                    <Layers size={16} className="icon" /> EVOL member experience · Local records
                  </span>
                  <a className="button secondary sm" href={'#' + page.action}>
                    Continue: {pages.find((p) => p.id === page.action)?.name || 'Data blueprint'}
                  </a>
                </footer>
              </>
            )}

            <div className="version-note">
              EVOL standalone app · Progress &amp; history saved locally on this device · AtomOS gym features require future integration
            </div>
          </main>

          {guide && !review && (
            <>
              <button
                type="button"
                className="guide-dismiss"
                aria-label="Close page walkthrough"
                onClick={() => setGuide(false)}
              />
              <aside className="guide" aria-label="Page tutorial">
                <div className="guide-title">
                  <h2>
                    <CircleHelp size={18} className="icon" /> Page walkthrough
                  </h2>
                  <button type="button" className="icon-btn" aria-label="Close tutorial" onClick={() => setGuide(false)}>
                    <X size={15} className="icon" />
                  </button>
                </div>
                <div className="eyebrow">{page.name}</div>
                <p>A guided look at what this screen does, why it exists, and what it stores.</p>
                {page.steps.map(([title, desc, target], i) => (
                  <button
                    key={title}
                    type="button"
                    className={'guide-step ' + (i === step ? 'selected' : '')}
                    onClick={() => handleTourStep(i, target)}
                  >
                    <strong>{title}</strong>
                    <span>{desc}</span>
                  </button>
                ))}
                <div className="data-note">
                  <div className="eyebrow">Behind this screen</div>
                  <p>{page.data}</p>
                  <a href="#blueprint" className="text-link">
                    Explore data ownership
                  </a>
                </div>
                <div className="data-note">
                  <small>Gold labels identify future AtomOS dependencies. Local records stay on this device.</small>
                </div>
              </aside>
            </>
          )}
        </div>
      </div>

      <nav className="mobile-nav" aria-label="Quick navigation">
        {(
          [
            ['today', 'Today'],
            ['plan', 'Plan'],
            ['workout', 'Log'],
            ['quests', 'Quests'],
            ['gym', 'My gym'],
          ] as const
        ).map(([id, label]) => {
          const Icon = icons[pages.find((p) => p.id === id)!.icon];
          return (
            <a href={'#' + id} key={id} className={route === id ? 'active' : ''} aria-current={route === id ? 'page' : undefined}>
              <Icon size={20} className="icon" />
              {label}
            </a>
          );
        })}
      </nav>

      <SystemAlertModal />

      {/* Player Awakening & Setup Wizard */}
      <OnboardingModal />

      {/* Honesty Confirmation Modal */}
      <HonestyCheckModal
        isOpen={!!pendingHonestyCheckQuestId}
        questTitle={pendingQuest?.title || 'Daily Quest'}
        rewardsSummary={
          pendingQuest
            ? `+${pendingQuest.rewards.xp} XP ${
                pendingQuest.rewards.statPoints
                  ? Object.entries(pendingQuest.rewards.statPoints)
                      .map(([k, v]) => `• +${v} ${k.toUpperCase()}`)
                      .join(' ')
                  : ''
              }`
            : undefined
        }
        onConfirm={() => {
          if (pendingHonestyCheckQuestId) {
            confirmHonestyQuestClaim(pendingHonestyCheckQuestId);
          }
        }}
        onCancel={() => setPendingHonestyCheck(null)}
      />

      {/* Arrogance Check / Anti-Cheat Apology Oath Modal */}
      <ApologyModal isOpen={isApologyModalOpen} onSuccess={() => completePenaltyOath()} />
    </>
  );
}
