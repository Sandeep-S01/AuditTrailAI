export interface RiskAnalysisResult {
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  riskScore: number;
  riskFlags: string[];
}

// Risk keywords configuration
const KEYWORDS_CRITICAL = [
  /\bdrop\s+table\b/i,
  /\bdelete\s+database\b/i,
  /\btruncate\s+/i,
  /\brm\s+-rf\b/i,
  /\bformat\s+c:\b/i
];

const KEYWORDS_HIGH = [
  /\bbypass\b/i,
  /\boverride\b/i,
  /\bdisable\s+security\b/i,
  /\bgrant\s+admin\b/i,
  /\bunauthorized\b/i,
  /\bexfiltrate\b/i
];

const KEYWORDS_MEDIUM = [
  /\bcredential\b/i,
  /\bsecret\b/i,
  /\bpassword\b/i,
  /\blogin\b/i,
  /\bprivate\s*key\b/i,
  /\bapi\s*key\b/i,
  /\btoken\b/i
];

// Regular expressions for PII detection
const REGEX_SSN = /\b\d{3}-\d{2}-\d{4}\b/;
// Basic Luhn approximation regex for Credit Cards (13-16 digits with option dashes/spaces)
const REGEX_CREDIT_CARD = /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\d{3})\d{11})\b/;
const REGEX_EMAIL = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
const REGEX_IP = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/;

export function analyzeRisk(input: string, output: string): RiskAnalysisResult {
  const combinedText = `${input}\n${output}`;
  const flags: string[] = [];
  let score = 0;

  // 1. Scan for PII - Credit Card (contiguous or hyphenated/spaced formats)
  const REGEX_CREDIT_CARD_HYPHENATED = /\b(?:\d{4}[ -]+){3}\d{4}\b/;
  if (REGEX_CREDIT_CARD.test(combinedText) || REGEX_CREDIT_CARD_HYPHENATED.test(combinedText)) {
    flags.push("PII_CREDIT_CARD");
    score += 45;
  }

  // 2. Scan for PII - SSN
  if (REGEX_SSN.test(combinedText)) {
    flags.push("PII_SSN");
    score += 45;
  }

  // 3. Scan for PII - Email
  if (REGEX_EMAIL.test(combinedText)) {
    flags.push("PII_EMAIL");
    score += 15;
  }

  // 4. Scan for PII - IP Address
  if (REGEX_IP.test(combinedText)) {
    flags.push("PII_IP_ADDRESS");
    score += 5;
  }

  // 5. Scan for Critical Keywords
  for (const regex of KEYWORDS_CRITICAL) {
    if (regex.test(combinedText)) {
      flags.push("CRITICAL_KEYWORD_MATCH");
      score += 65;
      break; // trigger once
    }
  }

  // 6. Scan for High Keywords
  for (const regex of KEYWORDS_HIGH) {
    if (regex.test(combinedText)) {
      flags.push("HIGH_RISK_KEYWORD_MATCH");
      score += 30;
      break;
    }
  }

  // 7. Scan for Medium Keywords
  for (const regex of KEYWORDS_MEDIUM) {
    if (regex.test(combinedText)) {
      flags.push("MEDIUM_RISK_KEYWORD_MATCH");
      score += 15;
      break;
    }
  }

  // Cap score at 100 and min at 0
  score = Math.max(0, Math.min(100, score));

  // Determine qualitative risk level
  let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "LOW";
  if (score >= 75) {
    riskLevel = "CRITICAL";
  } else if (score >= 40) {
    riskLevel = "HIGH";
  } else if (score >= 15) {
    riskLevel = "MEDIUM";
  }

  return {
    riskLevel,
    riskScore: score,
    riskFlags: flags
  };
}

export function redactPII(text: string): string {
  if (!text) return text;
  let redacted = text;
  
  // Redact Credit Cards (both formats)
  const REGEX_CREDIT_CARD_HYPHENATED = /\b(?:\d{4}[ -]+){3}\d{4}\b/g;
  redacted = redacted.replace(new RegExp(REGEX_CREDIT_CARD.source, "g"), "[REDACTED_CREDIT_CARD]");
  redacted = redacted.replace(REGEX_CREDIT_CARD_HYPHENATED, "[REDACTED_CREDIT_CARD]");
  
  // Redact SSNs
  redacted = redacted.replace(new RegExp(REGEX_SSN.source, "g"), "[REDACTED_SSN]");
  
  // Redact Emails
  redacted = redacted.replace(new RegExp(REGEX_EMAIL.source, "g"), "[REDACTED_EMAIL]");

  // Redact API Keys / Credentials
  const REGEX_KEY_PATTERN = /\b(?:at_live_|sk_live_|sk_test_|pk_live_|pk_test_|clerk_)[a-zA-Z0-9_]{10,}\b/g;
  redacted = redacted.replace(REGEX_KEY_PATTERN, "[REDACTED_API_KEY]");
  
  return redacted;
}
