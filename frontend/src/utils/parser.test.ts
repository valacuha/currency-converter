import { describe, it, expect } from 'vitest';
import { parseConvertInput } from './parser';

describe('parseConvertInput', () => {
  it('парсит стандартный запрос "15 usd in rub"', () => {
    expect(parseConvertInput('15 usd in rub')).toEqual({
      amount: 15,
      from: 'USD',
      to: 'RUB',
    });
  });

  it('поддерживает дробные числа с точкой и запятой, разные разделители', () => {
    expect(parseConvertInput('100,50 BYN to USD')).toEqual({
      amount: 100.5,
      from: 'BYN',
      to: 'USD',
    });
    expect(parseConvertInput(' 25.5eur -> byn ')).toEqual({
      amount: 25.5,
      from: 'EUR',
      to: 'BYN',
    });
  });

  it('возвращает null на некорректный ввод', () => {
    expect(parseConvertInput('')).toBeNull();
    expect(parseConvertInput('привет мир')).toBeNull();
    expect(parseConvertInput('15 usd')).toBeNull();
    expect(parseConvertInput('-10 usd in rub')).toBeNull();
  });
});
