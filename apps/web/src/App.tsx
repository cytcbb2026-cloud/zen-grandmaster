import { useState, useEffect, useRef } from 'react';
import { Send, Settings, Sparkles, X, MessageCircle, Compass, Coins, Wind } from 'lucide-react';
import { PERSONAS, type PersonaId } from './brain/prompts/personas';
import { askMaster, type LLMConfig } from './brain/llm-client';
import { GLOBAL_DISCLAIMER } from './config/disclaimer';
import BaziView from './modules/bazi/BaziView';
import IchingView from './modules/iching/IchingView';
import MeditationView from './modules/meditation/MeditationView';

type TabId = 'chat' | 'bazi' | 'iching' | 'meditation';
interface ChatMessage { id: string; role: 'user' | 'assistant'; content: string; }

const STORAGE_CHAT_KEY = 'zen_grandmaster_chats_v1';
const STORAGE_LLM_KEY = 'zen_grandmaster_llm_v1';
const QUICK_PROMPTS: Record<PersonaId, string[]> = {
  guanyun: ['最近有点焦虑，帮我清清缓存', '睡前总是胡思乱想怎么办', '带我做个短暂的呼吸放松'],
  xuanjizi: ['八字命理怎么看五行喜忌？', '最近节奏很乱，该如何调整？', '贫道觉得什么是顺势而为？'],
  shensuanzi: ['遇事拿不定主意，怎么起卦？', '用大白话讲讲“潜龙勿用”', '职场上该进还是该退？'],
};
const INITIAL_CHATS: Record<PersonaId, ChatMessage[]> = {




 guanyun: [{ id: 'init-gy', role: 'assistant', content: PERSONAS.guanyun.greeting }],
  xuanjizi: [{ id: 'init-xj', role: 'assistant', content: PERSONAS.xuanjizi.greeting }],
  shensuanzi: [{ id: 'init-ss', role: 'assistant', content: PERSONAS.shensuanzi.greeting }],
};

function EnsoAvatar() {
  return (
    <div className="enso-wrapper" aria-label="圆相禅师">
      <div className="enso-glow" />
      <svg className="enso-svg" viewBox="0 0 120 120" fill="none">
        <defs>
          <linearGradient id="ensoGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f3d97c" />
            <stop offset="55%" stopColor="#d4af37" />
            <stop offset="100%" stopColor="#8a6c18" />
          </linearGradient>
        </defs>
        <path d="M89 31 A42 42 0 1 0 98 68" stroke="url(#ensoGold)" strokeWidth="7" strokeLinecap="round" />
        <circle cx="60" cy="48" r="9" fill="#d4af37" opacity="0.9" />
        <path d="M42 82 C42 66, 78 66, 78 82 Z" fill="#d4af37" opacity="0.82" />
      </svg>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('chat');
  const [activePersona, setActivePersona] = useState<PersonaId>('guanyun');
  const [chats, setChats] = useState<Record<PersonaId, ChatMessage[]>>(() => {
    try { const s = localStorage.getItem(STORAGE_CHAT_KEY); return s ? JSON.parse(s) : INITIAL_CHATS; }
    catch { return INITIAL_CHATS; }
  });
  const [llmConfig, setLlmConfig] = useState<LLMConfig>(() => {
    try { const s = localStorage.getItem(STORAGE_LLM_KEY); return s ? JSON.parse(s) : { baseUrl: 'https://api.deepseek.com/v1', apiKey: '', model: 'deepseek-chat' }; }
    catch { return { baseUrl: 'https://api.deepseek.com/v1', apiKey: '', model: 'deepseek-chat' }; }
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [draftConfig, setDraftConfig] = useState<LLMConfig>(llmConfig);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { localStorage.setItem(STORAGE_CHAT_KEY, JSON.stringify(chats)); }, [chats]);
  useEffect(() => { listEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chats, activePersona, loading]);

  const currentMessages = chats[activePersona];
  const currentPersona = PERSONAS[activePersona];
  const isCloudMode = Boolean(llmConfig.apiKey.trim());

  async function handleSend(textToSend?: string) {
    const content = (textToSend ?? input).trim();
    if (!content || loading) return;
    setInput('');
    setChats((prev) => ({ ...prev, [activePersona]: [...prev[activePersona], { id: `u-${Date.now()}`, role: 'user', content }] }));
    setLoading(true);
    const replyText = await askMaster(content, activePersona, llmConfig);
    setChats((prev) => ({ ...prev, [activePersona]: [...prev[activePersona], { id: `a-${Date.now()}`, role: 'assistant', content: replyText }] }));
    setLoading(false);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="app-title">身心灵大宗师</span>
        <button className="icon-btn" title="大脑接口配置" onClick={() => { setDraftConfig(llmConfig); setShowSettings(true); }}>
          <Settings size={16} />
        </button>
      </header>

      {activeTab === 'chat' && (
        <>
          <nav className="persona-tabs" aria-label="大师分身切换">
            {(Object.keys(PERSONAS) as PersonaId[]).map((id) => (
              <button key={id} className={`persona-tab ${activePersona === id ? 'active' : ''}`} onClick={() => setActivePersona(id)}>
                <div className="persona-tab-name">{PERSONAS[id].name}</div>
                <div className="persona-tab-title">{PERSONAS[id].title}</div>
              </button>
            ))}
          </nav>
          <section className="enso-stage">
            <EnsoAvatar />
            <div className="enso-status">
              <Sparkles size={10} style={{ display: 'inline', marginRight: 4 }} />
              {currentPersona.name} · {isCloudMode ? `云端大脑 (${llmConfig.model})` : '本地禅意引擎（离线可用）'}
            </div>
          </section>
          <main className="chat-area">
            {currentMessages.map((msg) => (
              <div key={msg.id} className={`msg-row ${msg.role}`}><div className="msg-bubble">{msg.content}</div></div>
            ))}
            {loading && <div className="msg-row assistant"><div className="msg-bubble" style={{ color: '#9e9686' }}>{currentPersona.name}正在静心凝神……</div></div>}
            <div ref={listEndRef} />
          </main>
          <div className="quick-prompts">
            {QUICK_PROMPTS[activePersona].map((prompt) => (
              <button key={prompt} className="quick-chip" onClick={() => handleSend(prompt)} disabled={loading}>{prompt}</button>
            ))}
          </div>
          <form className="input-bar" onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
            <input className="chat-input" placeholder={`向${currentPersona.name}诉说心绪...`} value={input} onChange={(e) => setInput(e.target.value)} />
            <button className="send-btn" type="submit" disabled={!input.trim() || loading}><Send size={16} /></button>
          </form>
        </>
      )}
      {activeTab === 'bazi' && <BaziView />}
      {activeTab === 'iching' && <IchingView />}
      {activeTab === 'meditation' && <MeditationView />}

      <nav className="bottom-nav" aria-label="主导航">
        <button className={`nav-item ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}><MessageCircle size={18} /><span>禅师</span></button>
        <button className={`nav-item ${activeTab === 'bazi' ? 'active' : ''}`} onClick={() => setActiveTab('bazi')}><Compass size={18} /><span>排盘</span></button>
        <button className={`nav-item ${activeTab === 'iching' ? 'active' : ''}`} onClick={() => setActiveTab('iching')}><Coins size={18} /><span>起卦</span></button>
        <button className={`nav-item ${activeTab === 'meditation' ? 'active' : ''}`} onClick={() => setActiveTab('meditation')}><Wind size={18} /><span>静坐</span></button>
      </nav>
      <footer className="disclaimer-bar">{GLOBAL_DISCLAIMER}</footer>

      {showSettings && (
        <div className="modal-mask" onClick={() => setShowSettings(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="modal-title">云端大脑配置（可选）</span>
              <button className="icon-btn" onClick={() => setShowSettings(false)}><X size={14} /></button>
            </div>
            <div><label className="field-label">Base URL</label><input className="field-input" value={draftConfig.baseUrl} onChange={(e) => setDraftConfig({ ...draftConfig, baseUrl: e.target.value })} /></div>
            <div><label className="field-label">API Key（仅存本机）</label><input className="field-input" type="password" value={draftConfig.apiKey} onChange={(e) => setDraftConfig({ ...draftConfig, apiKey: e.target.value })} placeholder="留空则使用本地引擎" /></div>
            <div><label className="field-label">模型名</label><input className="field-input" value={draftConfig.model} onChange={(e) => setDraftConfig({ ...draftConfig, model: e.target.value })} /></div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowSettings(false)}>取消</button>
              <button className="btn-primary" onClick={() => { setLlmConfig(draftConfig); localStorage.setItem(STORAGE_LLM_KEY, JSON.stringify(draftConfig)); setShowSettings(false); }}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
