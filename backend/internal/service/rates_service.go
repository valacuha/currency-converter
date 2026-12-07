package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"sync"
	"time"

	"currency-hub/internal/domain"
)

var ErrCurrencyNotFound = errors.New("currency not found")

type RatesProvider interface {
	FetchDailyRates(ctx context.Context) ([]domain.RateItem, error)
}

type RatesService struct {
	provider  RatesProvider
	mu        sync.RWMutex
	items     []domain.RateItem
	byCode    map[string]domain.RateItem
	updatedAt time.Time
	ttl       time.Duration
}

func NewRatesService(provider RatesProvider, ttl time.Duration) *RatesService {
	return &RatesService{
		provider: provider,
		byCode:   make(map[string]domain.RateItem),
		ttl:      ttl,
	}
}

func (s *RatesService) ensureFresh(ctx context.Context) error {
	s.mu.RLock()
	isFresh := len(s.items) > 0 && time.Since(s.updatedAt) < s.ttl
	s.mu.RUnlock()

	if isFresh {
		return nil
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	// Double-check после захвата Write-лока
	if len(s.items) > 0 && time.Since(s.updatedAt) < s.ttl {
		return nil
	}

	items, err := s.provider.FetchDailyRates(ctx)
	if err != nil {
		// Если внешний API упал, но у нас есть старый кэш — отдаем его (graceful degradation)
		if len(s.items) > 0 {
			return nil
		}
		return err
	}

	index := make(map[string]domain.RateItem, len(items))
	for _, item := range items {
		index[item.Code] = item
	}

	s.items = items
	s.byCode = index
	s.updatedAt = time.Now()
	return nil
}

func (s *RatesService) GetRates(ctx context.Context, baseCode string) (domain.RatesResponse, error) {
	if err := s.ensureFresh(ctx); err != nil {
		return domain.RatesResponse{}, err
	}

	baseCode = strings.ToUpper(strings.TrimSpace(baseCode))
	if baseCode == "" {
		baseCode = "BYN"
	}

	s.mu.RLock()
	defer s.mu.RUnlock()

	baseItem, ok := s.byCode[baseCode]
	if !ok {
		return domain.RatesResponse{}, fmt.Errorf("%w: %s", ErrCurrencyNotFound, baseCode)
	}

	ratesMap := make(map[string]float64, len(s.items))
	for _, target := range s.items {
		// Сколько единиц Target дают за 1 единицу Base
		ratesMap[target.Code] = baseItem.UnitRateBYN / target.UnitRateBYN
	}

	return domain.RatesResponse{
		Base:      baseCode,
		UpdatedAt: s.updatedAt,
		Rates:     ratesMap,
		Table:     s.items,
	}, nil
}
