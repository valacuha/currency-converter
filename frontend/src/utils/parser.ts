export interface ParsedQuery {
  amount: number;
  from: string;
  to: string;
}

// Поддерживает форматы: "15 usd in rub", "100.5 BYN to USD", "50eur -> byn"
const QUERY_REGEX = /^\s*(\d+(?:[.,]\d+)?)\s*([a-zA-Z]{3})\s*(?:in|to|в|->|=)?\s*([a-zA-Z]{3})\s*$/i;

export function parseConvertInput(input: string): ParsedQuery | null {
  const match = input.match(QUERY_REGEX);
  if (!match) return null;

  const amount = parseFloat(match[1].replace(',', '.'));
  if (Number.isNaN(amount) || amount < 0) return null;

  return {
    amount,
    from: match[2].toUpperCase(),
    to: match[3].toUpperCase(),
  };
}

export function detectDefaultCurrency(): string {
  const saved = localStorage.getItem('base_currency');
  if (saved) return saved;

  const lang = navigator.language.toLowerCase();
  if (lang.includes('by')) return 'BYN';
  if (lang.includes('ru')) return 'RUB';
  return 'BYN';
}
