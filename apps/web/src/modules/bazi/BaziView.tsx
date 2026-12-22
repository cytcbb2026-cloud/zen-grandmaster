import { useState } from 'react';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const STEM_EL: Record<string, string> = { 甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水' };
const BRANCH_EL: Record<string, string> = { 子:'水',丑:'土',寅:'木',卯:'木',辰:'土',巳:'火',午:'火',未:'土',申:'金',酉:'金',戌:'土',亥:'水' };

function calculateBazi(dateStr: string, hour: number) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const ys = (y - 4) % 10, yb = (y - 4) % 12;
  const ms = ((ys % 5) * 2 + m + 1) % 10, mb = (m + 1) % 12;
  const diff = Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(2000, 0, 1)) / 86400000);
  const ds = ((diff + 4) % 10 + 10) % 10, db = ((diff + 6) % 12 + 12) % 12;
  const hb = Math.floor((hour + 1) / 2) % 12, hs = ((ds % 5) * 2 + hb) % 10;

  const pillars = [
    { label: '年柱', stem: STEMS[ys], branch: BRANCHES[yb] },
    { label: '月柱', stem: STEMS[ms], branch: BRANCHES[mb] },
    { label: '日柱', stem: STEMS[ds], branch: BRANCHES[db] },
    { label: '时柱', stem: STEMS[hs], branch: BRANCHES[hb] },
  ].map((p) => ({ ...p, elem: `${STEM_EL[p.stem]}${BRANCH_EL[p.branch]}` }));

  const elements: Record<string, number> = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };
  pillars.forEach((p) => { elements[STEM_EL[p.stem]]++; elements[BRANCH_EL[p.branch]]++; });
  const dayMaster = `${STEMS[ds]}（${STEM_EL[STEMS[ds]]}）`;
  const strongest = Object.entries(elements).sort((a, b) => b[1] - a[1])[0][0];
  const weakest = Object.entries(elements).sort((a, b) => a[1] - b[1])[0][0];
  return {
    pillars, elements,
    summary: `你的日主为「${dayMaster}」。盘中「${strongest}」能量较旺，「${weakest}」相对偏弱。命理是参照不是定数——觉察自身能量偏好，顺势而为即可。`,
  };
}

export default function BaziView() {
  const [date, setDate] = useState('1995-08-18');
  const [hour, setHour] = useState(12);
  const [result, setResult] = useState<ReturnType<typeof calculateBazi> | null>(null);

  return (
    <div className="module-scroll">
      <div className="module-card">
        <h2 className="module-heading">八字命理排盘</h2>
        <p className="module-sub">输入公历生辰，推算四柱干支与五行能量分布（仅本机计算）。</p>
        <div className="form-row">
          <label className="field-label">出生日期（公历）</label>
          <input type="date" className="field-input" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="form-row">
          <label className="field-label">出生时辰（0–23点）</label>
          <input type="number" min={0} max={23} className="field-input" value={hour} onChange={(e) => setHour(Math.max(0, Math.min(23, Number(e.target.value))))} />
        </div>
        <button className="btn-primary full-btn" onClick={() => setResult(calculateBazi(date, hour))}>立即排盘</button>
      </div>
      {result && (
        <div className="module-card">
          <div className="bazi-grid">
            {result.pillars.map((p) => (
              <div key={p.label} className="bazi-pillar">
                <div className="bazi-label">{p.label}</div>
                <div className="bazi-char">{p.stem}</div>
                <div className="bazi-char">{p.branch}</div>
                <div className="bazi-elem">{p.elem}</div>
              </div>
            ))}
          </div>
          <div className="elem-bars">
            {Object.entries(result.elements).map(([el, count]) => (
              <div key={el} className="elem-row">
                <span className="elem-name">{el}</span>
                <div className="elem-track"><div className="elem-fill" style={{ width: `${(count / 8) * 100}%` }} /></div>
                <span className="elem-count">{count}</span>
              </div>
            ))}
          </div>
          <p className="module-analysis">{result.summary}</p>
        </div>
      )}
    </div>
  );
}
