import { CRISIS_KEYWORDS, CRISIS_RESPONSE } from '../../config/disclaimer';
import type { PersonaId } from '../prompts/personas';

export function runLocalEngine(input: string, persona: PersonaId): string {
  const text = input.trim();
  if (CRISIS_KEYWORDS.some((kw) => text.includes(kw))) return CRISIS_RESPONSE;

  if (/焦虑|累|崩溃|压力|烦|失眠/.test(text)) {
    const replies: Record<PersonaId, string> = {
      guanyun: '施主，你现在的内心就像同时开了 88 个浏览器标签页。先去底部【静坐】模块做 3 分钟 4-7-8 呼吸，释放一下内存吧。',
      xuanjizi: '贫道观你此刻心火略旺，思虑过重。万事皆有节奏，今日不妨早些歇息，养一养元神。',
      shensuanzi: '老夫瞧你这状态，心里急、脚步乱。先停下来喝口温水，急事缓办！',
    };
    return replies[persona];
  }
  if (/八字|排盘|运势|五行/.test(text)) {
    return '想看四柱八字与五行能量分布？可以点击底部【排盘】模块输入公历生辰，再拿结果来找我一起聊聊。';
  }
  if (/起卦|摇卦|决定|迷茫|怎么办/.test(text)) {
    return '遇事不决时，可以去【起卦】模块默念所问，摇六次铜钱生成本卦，换个视角看看眼前的局势。';
  }
  const defaults: Record<PersonaId, string> = {
    guanyun: '收到信号了。这句话里藏着你当下的觉察——不妨多说一点，观云在这里听着。',
    xuanjizi: '贫道听明白了。凡事起念皆有因缘，你最想厘清的是哪一处？',
    shensuanzi: '有意思！老夫洗耳恭听，把前因后果再跟老夫唠唠。',
  };
  return defaults[persona];
}
