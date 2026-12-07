package service

import (
	"context"
	"errors"
	"math"
	"testing"
	"time"

	"currency-hub/internal/domain"
)

type mockProvider struct {
	items []domain.RateItem
	err   error
	calls int
}

func (m *mockProvider) FetchDailyRates(ctx context.Context) ([]domain.RateItem, error) {
	m.calls++
	if m.err != nil {
		return nil, m.err
	}
	return m.items, nil
}

func TestRatesService_CrossRatesAndCache(t *testing.T) {
	provider := &mockProvider{
		items: []domain.RateItem{
			{Code: "BYN", Name: "Белорусский рубль", Scale: 1, OfficialRate: 1.0, UnitRateBYN: 1.0},
			{Code: "USD", Name: "Доллар США", Scale: 1, OfficialRate: 3.20, UnitRateBYN: 3.20},
			{Code: "RUB", Name: "Российский рубль", Scale: 100, OfficialRate: 3.50, UnitRateBYN: 0.035},
		},
	}

	svc := NewRatesService(provider, 10*time.Minute)
	ctx := context.Background()

	// 1. Первый запрос: проверяем расчет относительно USD
	res, err := svc.GetRates(ctx, "usd")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if res.Base != "USD" {
		t.Errorf("expected base USD, got %s", res.Base)
	}

	// 1 USD = 3.20 BYN
	if math.Abs(res.Rates["BYN"]-3.20) > 1e-6 {
		t.Errorf("expected 1 USD = 3.20 BYN, got %f", res.Rates["BYN"])
	}

	// 1 USD = 3.20 / 0.035 = 91.428571 RUB
	expectedRUB := 3.20 / 0.035
	if math.Abs(res.Rates["RUB"]-expectedRUB) > 1e-6 {
		t.Errorf("expected 1 USD = %f RUB, got %f", expectedRUB, res.Rates["RUB"])
	}

	// 2. Второй запрос с другой базовой валютой должен взять данные из кэша (calls == 1)
	_, err = svc.GetRates(ctx, "RUB")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if provider.calls != 1 {
		t.Errorf("expected 1 provider call due to cache, got %d", provider.calls)
	}
}

func TestRatesService_UnknownCurrency(t *testing.T) {
	provider := &mockProvider{
		items: []domain.RateItem{
			{Code: "BYN", Scale: 1, OfficialRate: 1.0, UnitRateBYN: 1.0},
		},
	}
	svc := NewRatesService(provider, time.Minute)

	_, err := svc.GetRates(context.Background(), "XYZ")
	if !errors.Is(err, ErrCurrencyNotFound) {
		t.Errorf("expected ErrCurrencyNotFound, got %v", err)
	}
}
