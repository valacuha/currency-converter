package domain

import "time"

// RateItem — нормализованная модель валюты для нашего API
type RateItem struct {
	Code         string  `json:"code"`          // Например: "USD", "RUB", "BYN"
	Name         string  `json:"name"`          // Например: "Доллар США"
	Scale        int     `json:"scale"`         // Номинал в таблице НБРБ (1 или 100)
	OfficialRate float64 `json:"official_rate"` // Курс за Scale единиц в BYN
	UnitRateBYN  float64 `json:"unit_rate_byn"` // Курс строго за 1 единицу в BYN (для расчетов)
}

// RatesResponse — ответ фронтенду со всеми курсами относительно выбранной базовой валюты
type RatesResponse struct {
	Base      string             `json:"base"`
	UpdatedAt time.Time          `json:"updated_at"`
	Rates     map[string]float64 `json:"rates"` // Кросс-курс: 1 Base = X Target
	Table     []RateItem         `json:"table"` // Готовая таблица для страницы курсов
}

// ConvertResponse — ответ для быстрого парсера ("15 usd in rub")
type ConvertResponse struct {
	From   string  `json:"from"`
	To     string  `json:"to"`
	Amount float64 `json:"amount"`
	Result float64 `json:"result"`
	Rate   float64 `json:"rate"`
}
