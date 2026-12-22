import { PERSONAS, type PersonaId } from './prompts/personas';
import { runLocalEngine } from './local-engine';
import { CRISIS_KEYWORDS, CRISIS_RESPONSE } from '../config/disclaimer';

export interface LLMConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export async function askMaster(
  userMessage: string,
  personaId: PersonaId,
  config?: Partial<LLMConfig>
): Promise<string> {
  if (CRISIS_KEYWORDS.some((kw) => userMessage.includes(kw))) return CRISIS_RESPONSE;
  if (!config?.apiKey || !config?.baseUrl) return runLocalEngine(userMessage, personaId);

  const persona = PERSONAS[personaId];
  try {
    const res = await fetch(`${config.baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model || 'deepseek-chat',
        messages: [
          { role: 'system', content: persona.systemPrompt },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.7,
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || runLocalEngine(userMessage, personaId);
  } catch {
    return runLocalEngine(userMessage, personaId);
  }
}
