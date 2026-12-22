import { useState } from 'react';

interface Yao { value: 6 | 7 | 8 | 9; name: string; isMoving: boolean; }
const TRIGRAMS: Record<string, { name: string; desc: string }> = {
  '111': { name: '乾', desc: '刚健进取，自强不息' }, '000': { name: '坤', desc: '厚德载物，顺势包容' },
  '100': { name: '震', desc: '雷动初起，宜果断破局' }, '010': { name: '坎', desc: '险中有序，守心稳行' },
  '001': { name: '艮', desc: '适时止步，沉淀复盘' }, '011': { name: '巽', desc: '随风而入，灵活沟通' },
  '101': { name: '离', desc: '光明察微，保持清醒' }, '110': { name: '兑', desc: '和悦相待，以诚结缘' },
};
const YAO_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

export default function IchingView() {
  const [question, setQuestion] = useState('');
  const [yaos, setYaos] = useState<Yao[]>([]);

  function tossCoins() {
    if (yaos.length >= 6) return;
    const sum = [0, 1, 2].reduce((a) => a + (Math.random() > 0.5 ? 3 : 2), 0) as 6 | 7 | 8 | 9;
    const mapName: Record<number, string> = { 6: '老阴（变爻）', 7: '少阳', 8: '少阴', 9: '老阳（变爻）' };
    setYaos([...yaos, { value: sum, name: mapName[sum], isMoving: sum === 6 || sum === 9 }]);
  }

  const isComplete = yaos.length === 6;
  const bit = (v: number) => (v === 7 || v === 9 ? '1' : '0');
  const lowerKey = isComplete ? yaos.slice(0, 3).map((y) => bit(y.value)).join('') : '';
  const upperKey = isComplete ? yaos.slice(3, 6).map((y) => bit(y.value)).join('') : '';
  const movingCount = yaos.filter((y) => y.isMoving).length;

  return (
    <div className="module-scroll">
      <div className="module-card">
        <h2 className="module-heading">易经六爻铜钱摇卦</h2>
        <p className="module-sub">默念所问之事，连摇六次铜钱，自下而上生成本卦。</p>
        <input className="field-input" placeholder="写下你此刻想问的事（可选）..." value={question} onChange={(e) => setQuestion(e.target.value)} />
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button className="btn-primary full-btn" onClick={tossCoins} disabled={isComplete}>
            {isComplete ? '六爻已成' : `摇第 ${yaos.length + 1} 爻（共 6 爻）`}
          </button>
          {yaos.length > 0 && <button className="btn-secondary" onClick={() => setYaos([])}>重起</button>}
        </div>
      </div>
      {yaos.length > 0 && (
        <div className="module-card">
          <div className="hexagram-box">
            {[...yaos].reverse().map((y, idx) => {
              const realIdx = yaos.length - 1 - idx;
              const isYang = y.value === 7 || y.value === 9;
              return (
                <div key={realIdx} className="yao-row">
                  <span className="yao-label">{YAO_NAMES[realIdx]}</span>
                  <div className="yao-line-wrap">
                    {isYang ? <div className="yao-yang" /> : <div className="yao-yin"><span /><span /></div>}
                  </div>
                  <span className={`yao-tag ${y.isMoving ? 'moving' : ''}`}>{y.name}</span>
                </div>
              );
            })}
          </div>
          {isComplete && (
            <div className="module-analysis" style={{ marginTop: 12 }}>
              <strong style={{ color: 'var(--gold)' }}>本卦：上{TRIGRAMS[upperKey].name}下{TRIGRAMS[lowerKey].name}</strong>
              <p style={{ marginTop: 6 }}>外势（上卦）：{TRIGRAMS[upperKey].desc}。内势（下卦）：{TRIGRAMS[lowerKey].desc}。</p>
              <p style={{ marginTop: 6 }}>
                {movingCount > 0 ? `本卦共有 ${movingCount} 个动爻，局势正处在变化窗口期，建议保持弹性。` : '本卦六爻安静，局势相对平稳，适合稳步推进。'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
