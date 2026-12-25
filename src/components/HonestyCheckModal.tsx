import React from 'react';
import { AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { sound } from '../lib/audio/sound-fx';

interface HonestyCheckModalProps {
  isOpen: boolean;
  questTitle: string;
  rewardsSummary?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const HonestyCheckModal: React.FC<HonestyCheckModalProps> = ({
  isOpen,
  questTitle,
  rewardsSummary,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(3, 7, 2, 0.82)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        className="system-card"
        style={{
          width: '100%',
          maxWidth: '420px',
          background: 'var(--bg-surface-1)',
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 16px 60px rgba(0,0,0,.36)',
          padding: '22px 20px',
          position: 'relative',
        }}
      >
        <div className="hud-corner-tl" />
        <div className="hud-corner-tr" />
        <div className="hud-corner-bl" />
        <div className="hud-corner-br" />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <div
            style={{
              background: 'var(--bg-surface-2)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--neon-cyan)',
            }}
          >
            <AlertTriangle size={20} />
          </div>
          <div>
            <span
              style={{
                fontFamily: 'var(--font-system)',
                fontSize: '0.68rem',
                color: 'var(--neon-cyan)',
                letterSpacing: '0.12em',
                fontWeight: 800,
              }}
            >
              QUICK CONFIRMATION
            </span>
            <h3 className="cinzel-title" style={{ fontSize: '1.15rem', color: '#fff', margin: 0 }}>
              Confirm goal completion
            </h3>
          </div>
        </div>

        {/* Goal Info */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '6px',
            padding: '10px 12px',
            marginBottom: '14px',
          }}
        >
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Goal to Complete:</div>
          <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
            {questTitle}
          </div>
          {rewardsSummary && (
            <div style={{ fontSize: '0.72rem', color: 'var(--neon-cyan)', marginTop: '4px' }}>
              Rewards: {rewardsSummary}
            </div>
          )}
        </div>

        {/* Body Text */}
        <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: '0 0 14px' }}>
          Did you finish this goal?
        </p>

        {/* Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onCancel();
            }}
            className="btn-system-outline"
            style={{
              padding: '8px',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)',
              borderColor: 'rgba(255, 255, 255, 0.15)',
            }}
          >
            Back to goal
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onConfirm();
            }}
            className="btn-system"
            style={{
              padding: '8px',
              fontSize: '0.75rem',
              background: '#354e2a',
              border: '1px solid var(--border-subtle)',
              color: '#fff',
              fontWeight: 800,
            }}
          >
            Claim reward
          </button>
        </div>
      </div>
    </div>
  );
};
