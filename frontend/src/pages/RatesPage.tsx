import { useState, useMemo } from 'react';
import { Star, Search } from 'lucide-react';
import type { RatesResponse } from '../types/currency';


interface Props {
  data: RatesResponse;
}

export function RatesPage({ data }: Props) {
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('fav_currencies') || '["USD","EUR","RUB","BYN"]');
    } catch {
      return ['USD', 'EUR', 'RUB', 'BYN'];
    }
  });

  const toggleFavorite = (code: string) => {
    const next = favorites.includes(code)
      ? favorites.filter((c) => c !== code)
      : [...favorites, code];
    setFavorites(next);
    localStorage.setItem('fav_currencies', JSON.stringify(next));
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.table
      .filter((item) => item.code !== data.base)
      .filter(
        (item) =>
          item.code.toLowerCase().includes(q) || item.name.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const aFav = favorites.includes(a.code) ? 0 : 1;
        const bFav = favorites.includes(b.code) ? 0 : 1;
        return aFav - bFav;
      });
  }, [data, search, favorites]);

  return (
    <section className="card">
      <div className="table-controls">
        <div>
          <h1 style={{ fontSize: '1.25rem' }}>Официальные кросс-курсы к {data.base}</h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
            Ориентир: справочник НБ РБ • Обновлено:{' '}
            {new Date(data.updated_at).toLocaleTimeString('ru-RU', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>

        <div style={{ position: 'relative' }}>
          <Search
            size={16}
            color="#64748b"
            style={{ position: 'absolute', left: 12, top: 13 }}
          />
          <input
            className="search-input"
            style={{ paddingLeft: 36 }}
            type="text"
            placeholder="Поиск по коду или названию..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="rates-table">
          <thead>
            <tr>
              <th style={{ width: 40 }}></th>
              <th>Наименование валюты</th>
              <th>Код</th>
              <th style={{ textAlign: 'right' }}>Единиц</th>
              <th style={{ textAlign: 'right' }}>Курс в {data.base}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              // Сколько базовой валюты стоит Scale единиц целевой валюты
              const rateForScale = (1 / data.rates[item.code]) * item.scale;
              const isFav = favorites.includes(item.code);

              return (
                <tr key={item.code}>
                  <td>
                    <button
                      onClick={() => toggleFavorite(item.code)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                      title="В избранное"
                    >
                      <Star
                        size={17}
                        fill={isFav ? '#16a34a' : 'none'}
                        color={isFav ? '#16a34a' : '#94a3b8'}
                      />
                    </button>
                  </td>
                  <td>{item.name}</td>
                  <td>
                    <span className="badge">{item.code}</span>
                  </td>
                  <td className="num-col">{item.scale}</td>
                  <td className="num-col">
                    {rateForScale.toLocaleString('ru-RU', {
                      minimumFractionDigits: 4,
                      maximumFractionDigits: 4,
                    })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
