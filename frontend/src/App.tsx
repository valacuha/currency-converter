import { useState, useEffect } from 'react';
import { Wallet } from 'lucide-react';
import { fetchRates } from './api/ratesApi';
import type { RatesResponse } from './types/currency';
import { detectDefaultCurrency } from './utils/parser';
import { ConverterPage } from './pages/ConverterPage';
import { RatesPage } from './pages/RatesPage';

export function App() {
  const [tab, setTab] = useState<'converter' | 'rates'>('converter');
  const [baseCurrency, setBaseCurrency] = useState<string>(detectDefaultCurrency);
  const [data, setData] = useState<RatesResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchRates(baseCurrency)
      .then((res) => {
        if (!active) return;
        setData(res);
        setError(null);
      })
      .catch((err: Error) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [baseCurrency]);

  const handleBaseChange = (next: string) => {
    setBaseCurrency(next);
    localStorage.setItem('base_currency', next);
  };

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <div className="brand">
            <Wallet size={24} />
            <span>FinPulse FX</span>
          </div>

          <nav className="nav">
            <button
              className={`nav-btn ${tab === 'converter' ? 'active' : ''}`}
              onClick={() => setTab('converter')}
            >
              Конвертер и статьи
            </button>
            <button
              className={`nav-btn ${tab === 'rates' ? 'active' : ''}`}
              onClick={() => setTab('rates')}
            >
              Курсы валют
            </button>
          </nav>

          <div className="base-selector">
            <label htmlFor="base-select">Базовая валюта:</label>
            <select
              id="base-select"
              value={baseCurrency}
              onChange={(e) => handleBaseChange(e.target.value)}
            >
              {(data?.table || [{ code: 'BYN' }, { code: 'RUB' }, { code: 'USD' }, { code: 'EUR' }]).map(
                (item) => (
                  <option key={item.code} value={item.code}>
                    {item.code}
                  </option>
                )
              )}
            </select>
          </div>
        </div>
      </header>

      <main className="container main">
        {loading && !data && <div className="card">Загрузка актуальных курсов НБ РБ...</div>}
        {error && <div className="card" style={{ color: '#dc2626' }}>Ошибка: {error}</div>}
        {data && (tab === 'converter' ? <ConverterPage data={data} /> : <RatesPage data={data} />)}
      </main>
    </>
  );
}

export default App;
