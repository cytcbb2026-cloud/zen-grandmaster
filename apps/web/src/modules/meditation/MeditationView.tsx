import { useState, useEffect, useRef } from 'react';

type BreathMode = 'mindful' | '478' | 'box';
const MODES: Record<BreathMode, { name: string; desc: string; phases: { label: string; seconds: number; scale: number }[] }> = {
  mindful: { name: '观呼吸', desc: '4秒吸 · 4秒呼，轻松觉察', phases: [{ label: '吸气', seconds: 4, scale: 1.25 }, { label: '呼气', seconds: 4, scale: 0.85 }] },
  '478': { name: '4-7-8 助眠', desc: '4秒吸 · 7秒屏息 · 8秒呼', phases: [{ label: '吸气', seconds: 4, scale: 1.25 }, { label: '屏息', seconds: 7, scale: 1.25 }, { label: '呼气', seconds: 8, scale: 0.85 }] },
  box: { name: '箱式呼吸', desc: '4秒吸 · 4秒屏 · 4秒呼 · 4秒停', phases: [{ label: '吸气', seconds: 4, scale: 1.25 }, { label: '屏息', seconds: 4, scale: 1.25 }, { label: '呼气', seconds: 4, scale: 0.85 }, { label: '停顿', seconds: 4, scale: 0.85 }] },
};
const STATS_KEY = 'zen_meditation_stats_v1';

function playSingingBowl() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [528, 1056, 1584].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(idx === 0 ? 0.18 : 0.05 / idx, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 3.2);
    });
  } catch {}
}

export default function MeditationView() {
  const [mode, setMode] = useState<BreathMode>('mindful');
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [countdown, setCountdown] = useState(MODES.mindful.phases[0].seconds);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [stats, setStats] = useState(() => {
    try { const s = localStorage.getItem(STATS_KEY); return s ? JSON.parse(s) : { sessions: 0, totalMinutes: 0, streak: 1 }; }
    catch { return { sessions: 0, totalMinutes: 0, streak: 1 }; }
  });
  const currentPhase = MODES[mode].phases[phaseIdx];
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) { if (timerRef.current) clearInterval(timerRef.current); return; }
    timerRef.current = window.setInterval(() => {
      setElapsedSec((e) => e + 1);
      setCountdown((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((idx) => {
          const nextIdx = (idx + 1) % MODES[mode].phases.length;
          if (nextIdx === 0) playSingingBowl();
          setCountdown(MODES[mode].phases[nextIdx].seconds);
          return nextIdx;
        });
        return prev;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [running, mode]);

  function toggleRun() {
    if (!running) {
      playSingingBowl(); setPhaseIdx(0); setCountdown(MODES[mode].phases[0].seconds); setElapsedSec(0); setRunning(true);
    } else {
      setRunning(false); playSingingBowl();
      const updated = { sessions: stats.sessions + 1, totalMinutes: stats.totalMinutes + Math.max(1, Math.round(elapsedSec / 60)), streak: stats.streak };
      setStats(updated); localStorage.setItem(STATS_KEY, JSON.stringify(updated));
    }
  }

  return (
    <div className="module-scroll">
      <div className="module-card">
        <div className="persona-tabs" style={{ padding: 0, marginBottom: 12 }}>
          {(Object.keys(MODES) as BreathMode[]).map((k) => (
            <button key={k} className={`persona-tab ${mode === k ? 'active' : ''}`} disabled={running}
              onClick={() => { setMode(k); setPhaseIdx(0); setCountdown(MODES[k].phases[0].seconds); }}>
              <div className="persona-tab-name">{MODES[k].name}</div>
            </button>
          ))}
        </div>
        <p className="module-sub" style={{ textAlign: 'center' }}>{MODES[mode].desc}</p>
        <div className="breath-stage">
          <div className="breath-circle" style={{ transform: running ? `scale(${currentPhase.scale})` : 'scale(1)', transitionDuration: `${currentPhase.seconds}s` }}>
            <span className="breath-phase">{running ? currentPhase.label : '静心'}</span>
            <span className="breath-sec">{running ? `${countdown}s` : '准备'}</span>
          </div>
        </div>
        <button className="btn-primary full-btn" onClick={toggleRun}>{running ? `结束并打卡（已静坐 ${elapsedSec}s）` : '敲罄开始静坐'}</button>
      </div>
      <div className="module-card stats-grid">
        <div><div className="stat-val">{stats.sessions}</div><div className="stat-label">累计次数</div></div>
        <div><div className="stat-val">{stats.totalMinutes}</div><div className="stat-label">累计分钟</div></div>
        <div><div className="stat-val">{stats.streak}</div><div className="stat-label">连续天数</div></div>
      </div>
    </div>
  );
}
