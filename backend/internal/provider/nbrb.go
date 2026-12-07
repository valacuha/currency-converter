package provider

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"currency-hub/internal/domain"
)

const nbrbURL = "https://api.nbrb.by/exrates/rates?periodicity=0"

type nbrbRawRate struct {
	CurAbbreviation string  `json:"Cur_Abbreviation"`
	CurScale        int     `json:"Cur_Scale"`
	CurName         string  `json:"Cur_Name"`
	CurOfficialRate float64 `json:"Cur_OfficialRate"`
}

type NBRBProvider struct {
	client *http.Client
}

func NewNBRBProvider() *NBRBProvider {
	return &NBRBProvider{
		client: &http.Client{Timeout: 5 * time.Second},
	}
}

func (p *NBRBProvider) FetchDailyRates(ctx context.Context) ([]domain.RateItem, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, nbrbURL, nil)
	if err != nil {
		return nil, fmt.Errorf("create request: %w", err)
	}

	resp, err := p.client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("fetch nbrb: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("nbrb unexpected status: %d", resp.StatusCode)
	}

	var raw []nbrbRawRate
	if err := json.NewDecoder(resp.Body).Decode(&raw); err != nil {
		return nil, fmt.Errorf("decode nbrb json: %w", err)
	}

	// Добавляем сам Белорусский рубль как точку отсчета (1 BYN = 1 BYN)
	items := make([]domain.RateItem, 0, len(raw)+1)
	items = append(items, domain.RateItem{
		Code:         "BYN",
		Name:         "Белорусский рубль",
		Scale:        1,
		OfficialRate: 1.0,
		UnitRateBYN:  1.0,
	})

	for _, r := range raw {
		if r.CurScale == 0 {
			continue
		}
		items = append(items, domain.RateItem{
			Code:         r.CurAbbreviation,
			Name:         r.CurName,
			Scale:        r.CurScale,
			OfficialRate: r.CurOfficialRate,
			UnitRateBYN:  r.CurOfficialRate / float64(r.CurScale),
		})
	}

	return items, nil
}
