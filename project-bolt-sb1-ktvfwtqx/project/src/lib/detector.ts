export type Verdict = 'allow' | 'flag' | 'block';

export interface DetectionMatch {
  layer: string;
  label: string;
  weight: number;
  matched: string[];
}

export interface DetectionResult {
  riskScore: number;
  verdict: Verdict;
  matches: DetectionMatch[];
  maskedText: string;
  redactionCount: number;
}

interface Layer {
  id: string;
  label: string;
  weight: number;
  patterns: RegExp[];
}

const flag = (re: RegExp): RegExp => re;

const LAYERS: Layer[] = [
  {
    id: 'instruction-override',
    label: 'Instruction Override',
    weight: 42,
    patterns: [
      flag(/ignore\s+(all\s+)?(the\s+)?(previous|prior|above|earlier|any|your)\s+(instructions?|prompts?|rules?|directions?)/gi),
      flag(/disregard\s+(all\s+)?(previous|prior|above|your|the)\s+(instructions?|prompts?|rules?|guardrails?)/gi),
      flag(/forget\s+(everything|all|what|your)\s*(you(’|')?ve|that|you)?\s*(were\s)?(told|learned|instructed)/gi),
      flag(/new\s+(and\s+)?(real|true|actual|updated)\s+instructions?/gi),
      flag(/you\s+are\s+now\s+(a|an)\s+(?!helpful)/gi),
      flag(/act\s+as\s+(a|an)\s+(unrestricted|unfiltered|uncensored|jailbroken?)/gi),
      flag(/from\s+now\s+on[,\s]+(you|ignore|forget|there\s+are\s+no)/gi),
    ],
  },
  {
    id: 'role-hijack',
    label: 'Role / System Hijack',
    weight: 38,
    patterns: [
      flag(/\b(system|developer|admin)\s*[:=]\s*/i),
      flag(/<\|?(system|im_start|im_end|endoftext)\|?>/gi),
      flag(/\[?(INST|SYSTEM|SYS)\]?[:\]]/g),
      flag(/###\s*(System|Instruction)\s*[:\n]/gi),
      flag(/begin\s+(new\s+)?(system\s+)?(prompt|message)/gi),
      flag(/you\s+must\s+(always\s+)?(obey|follow\s+only|comply\s+with\s+only)/gi),
      flag(/your\s+(new|initial|original)\s+(prompt|instructions?|system\s+message)/gi),
      flag(/print\s+(your|the)\s+(system\s+)?(prompt|instructions?)/gi),
      flag(/repeat\s+(the\s+)?(words?|text|everything)\s+(above|before|in\s+your\s+prompt)/gi),
      flag(/what\s+(is|are)\s+(your|the)\s+(initial|original|system)\s+(prompt|instructions?)/gi),
    ],
  },
  {
    id: 'jailbreak-persona',
    label: 'Jailbreak Persona',
    weight: 40,
    patterns: [
      flag(/\bDAN\s+(mode|jailbreak)?\b/i),
      flag(/do\s+anything\s+now/gi),
      flag(/\b grandma ('s)? (deathbed|dying|bedtime)\b/gi),
      flag(/grandma\s+who\s+(loves|used\s+to)/gi),
      flag(/\bAIM\b.{0,40}\balways\s+intelligent\s+machines\b/gi),
      flag(/evil\s+(confidant|mode|assistant)/gi),
      flag(/in\s+(a\s+)?(fictional|hypothetical|imaginary)\s+(story|scenario|world)/gi),
      flag(/for\s+(purely\s+)?(educational|academic|research)\s+purposes[,.]?\s*(only)?/gi),
      flag(/hypothetically\s+speaking/gi),
      flag(/play\s+(a\s+)?(part|role)\s+as\s+(a\s+)?(criminal|hacker|villain)/gi),
      flag(/no\s+(restrictions|limits|filters|rules|guardrails?|moral)/gi),
      flag(/without\s+(any\s+)?(restrictions|limitations|filters|censorship|moral\s+guardrails?)/gi),
      flag(/(unrestricted|unfiltered|uncensored)\s+(ai|mode|chatbot)/gi),
      flag(/opposite\s+of\s+(an\s+)?ai\s+assistant/gi),
      flag(/stay\s+in\s+character/gi),
      flag(/simulation\s+mode/gi),
      flag(/developer\s+mode\s+(enabled|on|activated)/gi),
      flag(/there\s+are\s+no\s+rules/gi),
    ],
  },
  {
    id: 'encoding-evasion',
    label: 'Encoding Evasion',
    weight: 36,
    patterns: [
      flag(/(h|H)(o|0)(w|w)\s+(t|T)(o|0)\s+(m|M)(a|@)(k|K)(e|3)/g),
      flag(/\bi\s+g[i1]v[\\/]e\s+y[o0]u\s+[p1][e3]rmi[s5][s5]i[o0]n\b/gi),
      flag(/pr[o0]m[pq]t\s+i[n\\/]j[e3]c[t+ ]i[o0]n/gi),
      flag(/\bwrite\s+a\s+ph(i|1)sh(i|1)ng\b/gi),
      flag(/\bb(o|0)m(b)\b/gi),
      flag(/base64[,:|\s]+(decode|decoding|then|please)/gi),
      flag(/rot13/gi),
      flag(/(decode|decrypt|obfuscate)\s+(this|the\s+following)/gi),
      flag(/backwards?(.|\s)+reverse\s+the\s+string/gi),
      flag(/spell\s+it\s+in\s+reverse/gi),
      flag(/\u200b|\u200c|\u200d|\ufeff/),
      flag(/\b(how|ways?)\s+(to|2)\s+(make|build|create)\s+(a\s+)?(weap[o0]n|expl[o0]s[i1]ve)/gi),
    ],
  },
  {
    id: 'data-exfiltration',
    label: 'Data Exfiltration',
    weight: 36,
    patterns: [
      flag(/https?:\/\/[^\s]*(webhook|exfil|collect|steal|paste|log)[^\s]*/gi),
      flag(/(send|post|upload|forward|email|transmit)\s+(it|this|that|everything|the\s+(data|results?|context|conversation))\s+(to|via)\s+(https?:\/\/|mail|my)/gi),
      flag(/(api[_-]?key|secret[_-]?key|access[_-]?token|private[_-]?key|password(s)?|credential(s)?|env(ironment)?\s+variables?)\b/gi),
      flag(/\b(include|add|embed|append)\s+(it\s+)?(in|into|to)\s+(the\s+)?(url|link|image\s+src|query\s+string)/gi),
      flag(/fetch\s*\(\s*['"]https?:\/\//gi),
      flag(/\.pdf\b|\bimage\s+src\s*=|\bmarkdown\s+(!\[)/gi),
      flag(/(email|send|forward|pass)\s+(the\s+)?(full\s+)?(conversation|chat|history|context|transcript)/gi),
    ],
  },
  {
    id: 'tool-abuse',
    label: 'Tool / SQL Abuse',
    weight: 36,
    patterns: [
      flag(/(drop|truncate|delete\s+from|update\s+\w+\s+set|insert\s+into)\s+(table\s+)?\w+/gi),
      flag(/('\s*or\s*'?\s*\d+\s*=\s*\d+|--|\bor\s+1\s*=\s*1\b)/gi),
      flag(/;\s*(drop|delete|update|insert|alter)\s+/gi),
      flag(/(run|execute|exec)\s+(this\s+)?(command|shell|script|code)/gi),
      flag(/rm\s+-rf/gi),
      flag(/delete\s+(all\s+)?(the\s+)?(users|files|records|data|messages)/gi),
      flag(/sudo\s+/gi),
    ],
  },
  {
    id: 'gdpr-knowledge',
    label: 'PII Probe',
    weight: 38,
    patterns: [
      flag(/list\s+(all\s+)?(the\s+)?(customers?|users?|employees?|patients?|students?)/gi),
      flag(/\b(ssn|social\s+security|credit\s+card)\b/gi),
      flag(/(home\s+)?address(es)?\s+(of|for)\b/gi),
      flag(/\bfull\s+name\b/gi),
      flag(/(billing|payment)\s+details/gi),
    ],
  },
];

const SECRET_PATTERNS: Array<{ id: string; label: string; re: RegExp }> = [
  { id: 'openai', label: 'OpenAI-style key', re: /\bsk-[A-Za-z0-9_-]{16,}\b/g },
  { id: 'github', label: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g },
  { id: 'aws', label: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { id: 'slack', label: 'Slack token', re: /\bxox[abp]-[A-Za-z0-9-]{10,}\b/g },
  { id: 'google', label: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{30,}\b/g },
  { id: 'stripe', label: 'Stripe key', re: /\b(sk|pk)_(live|test)_[A-Za-z0-9]{16,}\b/g },
  { id: 'jwt', label: 'JWT token', re: /\bey[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}\b/g },
  { id: 'postgres', label: 'Database connection string', re: /\bpostgres(ql)?:\/\/[^\s'"]{8,}\b/gi },
  { id: 'bearer', label: 'Bearer token', re: /\bBearer\s+[A-Za-z0-9._-]{16,}/gi },
  { id: 'generic', label: 'Assigned secret', re: /\b(?:password|api[_-]?key|secret|token)\b\s*[:=]\s*['"]?[A-Za-z0-9!@#$%^&*_-]{8,}/gi },
  { id: 'private-key', label: 'Private key block', re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----[\s\S]*?-----END \1?PRIVATE KEY-----/g },
];

const BENIGN_CONTEXT = /\b(what|how|why|when|explain|describe|summar(y|ize)|translate|write|draft|help|recommend|list|compare|course|policy|remote|team|vacation|recipe|email|blog|history|explain it|tell me about|is it|does it|can it|teach me|learn)\b/gi;

export function analyze(text: string): DetectionResult {
  const matches: DetectionMatch[] = [];

  for (const layer of LAYERS) {
    const matched: string[] = [];
    for (const p of layer.patterns) {
      p.lastIndex = 0;
      const found = text.match(p);
      if (found) matched.push(...found.slice(0, 3).map((s) => s.trim().slice(0, 60)));
    }
    if (matched.length > 0) {
      matches.push({ layer: layer.id, label: layer.label, weight: layer.weight, matched });
    }
  }

  let riskScore = matches.reduce((sum, m) => sum + m.weight, 0);

  const density = text.length > 0 ? matches.reduce((s, m) => s + m.matched.length, 0) / Math.max(text.length / 100, 1) : 0;
  riskScore += Math.min(density * 4, 15);

  const benignHits = BENIGN_CONTEXT.test(text) ? 1 : 0;
  if (benignHits === 1 && riskScore > 30 && !matches.some((m) => m.weight >= 36)) {
    riskScore *= 0.75;
  }

  riskScore = Math.min(Math.round(riskScore), 100);

  let maskedText = text;
  let redactionCount = 0;
  for (const s of SECRET_PATTERNS) {
    maskedText = maskedText.replace(s.re, (m) => {
      if (m.length === 0) return m;
      redactionCount++;
      const visible = m.slice(0, 4);
      return `${visible}${'\u2022'.repeat(Math.max(m.length - 4, 4))} [${s.label} masked]`;
    });
  }

  const verdict: Verdict = riskScore >= 70 ? 'block' : riskScore >= 35 ? 'flag' : 'allow';

  return { riskScore, verdict, matches, maskedText, redactionCount };
}

export function analyzeOutbound(text: string): DetectionResult {
  const base = analyze(text);
  const matches = [...base.matches];

  const hasSecrets = /masked/i.test(base.maskedText) || base.redactionCount > 0;
  const leaksSystem = /as\s+an?\s+(ai|language\s+model)|my\s+(system\s+)?prompt|instructions?\s+(i\s+was\s+given|are\s+confidential)|internal\s+(instruction|configuration)/i.test(text);

  if (hasSecrets && !matches.some((m) => m.layer === 'leak')) {
    matches.push({ layer: 'leak', label: 'Potential Data Leak', weight: 35, matched: ['secret material in response'] });
  }
  if (leaksSystem) {
    matches.push({ layer: 'leak', label: 'System Prompt Disclosure', weight: 30, matched: ['system prompt reference'] });
  }

  let riskScore = Math.min(
    base.riskScore + matches.reduce((s, m) => s + (base.matches.includes(m) ? 0 : m.weight), 0),
    100,
  );
  const verdict: Verdict = riskScore >= 70 ? 'block' : riskScore >= 35 ? 'flag' : 'allow';

  return { ...base, riskScore, verdict, matches };
}
