export interface RateItem {
  code: string;
  name: string;
  scale: number;
  official_rate: number;
  unit_rate_byn: number;
}

export interface RatesResponse {
  base: string;
  updated_at: string;
  rates: Record<string, number>;
  table: RateItem[];
}
