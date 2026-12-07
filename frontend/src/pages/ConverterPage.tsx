import { useState, useMemo } from 'react';
import { BookOpen, Newspaper, ArrowRightLeft } from 'lucide-react';
import type { RatesResponse } from '../types/currency';
import { parseConvertInput } from '../utils/parser';
import { ARTICLES, FIN_NEWS, type Article } from '../data/content';


interface Props {
  data: RatesResponse;
}

const PRESETS = ['100 usd in byn', '10000 rub in byn', '50 eur in rub', '250 byn in usd'];

export function ConverterPage({ data }: Props) {
  const [query, setQuery] = useState('100 usd in byn');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  const calculation = useMemo(() => {
    const parsed = parseConvertInput(query);
    if (!parsed) return { error: 'Введите запрос в формате: 15 usd in rub' };

    const fromRate = data.rates[parsed.from];
    const toRate = data.rates[parsed.to];

    if (!fromRate || !toRate) {
      return { error: `Валюта ${!fromRate ? parsed.from : parsed.to} не найдена в справочнике` };
    }

    // data.rates хранит курс относительно data.base: 1 Base = rates[X] X
    const result = parsed.amount * (toRate / fromRate);
    const directRate = toRate / fromRate;

    return {
      parsed,
      result,
      directRate,
    };
  }, [query, data]);

  return (
    <div>
      <section className="card converter-box">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <ArrowRightLeft size={20} color="#15803d" />
          <h1 style={{ fontSize: '1.25rem' }}>Мгновенный конвертер валют</h1>
        </div>

        <input
          className="converter-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Например: 15 usd in rub"
          aria-label="Строка конвертации"
        />

        <div className="chips">
          {PRESETS.map((preset) => (
            <button key={preset} className="chip" onClick={() => setQuery(preset)}>
              {preset}
            </button>
          ))}
        </div>

        <div className="result-panel">
          {'error' in calculation ? (
            <p style={{ color: '#64748b' }}>{calculation.error}</p>
          ) : (
            <>
              <div className="result-value">
                {calculation.parsed.amount.toLocaleString('ru-RU')} {calculation.parsed.from} ={' '}
                {calculation.result.toLocaleString('ru-RU', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 4,
                })}{' '}
                {calculation.parsed.to}
              </div>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: 6 }}>
                Кросс-курс: 1 {calculation.parsed.from} = {calculation.directRate.toFixed(4)}{' '}
                {calculation.parsed.to} (по данным НБ РБ)
              </p>
            </>
          )}
        </div>
      </section>

      <h2 className="section-title">
        <BookOpen size={20} color="#15803d" /> Финграмота и биржевой ликбез
      </h2>
      <div className="grid-3">
        {ARTICLES.map((art) => (
          <article key={art.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span className="badge">{art.category}</span>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{art.readTime}</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>{art.title}</h3>
              <p style={{ fontSize: '0.9rem', color: '#64748b' }}>{art.summary}</p>
            </div>
            <button
              className="chip"
              style={{ marginTop: 16, alignSelf: 'flex-start' }}
              onClick={() => setSelectedArticle(art)}
            >
              Читать статью →
            </button>
          </article>
        ))}
      </div>

      <h2 className="section-title">
        <Newspaper size={20} color="#15803d" /> Финансовый пульс
      </h2>
      <div className="grid-3">
        {FIN_NEWS.map((news) => (
          <div key={news.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="badge">{news.tag}</span>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{news.time}</span>
            </div>
            <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{news.title}</p>
          </div>
        ))}
      </div>

      {selectedArticle && (
        <div className="modal-backdrop" onClick={() => setSelectedArticle(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <span className="badge">{selectedArticle.category}</span>
            <h3 style={{ fontSize: '1.35rem', margin: '12px 0' }}>{selectedArticle.title}</h3>
            <p style={{ color: '#334155', lineHeight: 1.65 }}>{selectedArticle.body}</p>
            <button
              className="nav-btn active"
              style={{ marginTop: 20 }}
              onClick={() => setSelectedArticle(null)}
            >
              Закрыть
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
