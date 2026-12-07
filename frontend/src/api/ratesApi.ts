import type { RateItem, RatesResponse } from '../types/currency';

const GO_API_URL = 'http://localhost:8080/api/v1/rates';
const NBRB_DIRECT_URL = "https://api.nbrb.by/exrates/rates?periodicity=0";


export async function fetchRates(base: string): Promise<RatesResponse> {
  try {
    const res = await fetch(`${GO_API_URL}?base=${encodeURIComponent(base)}`);
    if (!res.ok) throw new Error('Go API unavailable');
    return await res.json();
  } catch {
    // Fallback для статического хостинга (GitHub Pages / Vercel)
    const res = await fetch(NBRB_DIRECT_URL);
    if (!res.ok) throw new Error('Не удалось загрузить курсы валют');
    const raw: Array<{
      Cur_Abbreviation: string;
      Cur_Scale: number;
      Cur_Name: string;
      Cur_OfficialRate: number;
    }> = await res.json();

    const table: RateItem[] = [
      {
        code: 'BYN',
        name: 'Белорусский рубль',
        scale: 1,
        official_rate: 1,
        unit_rate_byn: 1,
      },
      ...raw.map((r) => ({
        code: r.Cur_Abbreviation,
        name: r.Cur_Name,
        scale: r.Cur_Scale,
        official_rate: r.Cur_OfficialRate,
        unit_rate_byn: r.Cur_OfficialRate / r.Cur_Scale,
      })),
    ];

    const baseItem = table.find((i) => i.code === base) || table[0];
    const rates: Record<string, number> = {};
    for (const item of table) {
      rates[item.code] = baseItem.unit_rate_byn / item.unit_rate_byn;
    }

    return {
      base: baseItem.code,
      updated_at: new Date().toISOString(),
      rates,
      table,
    };
  }
}
