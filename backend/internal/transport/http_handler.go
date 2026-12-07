package transport

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"

	"currency-hub/internal/service"
)

type Handler struct {
	ratesSvc *service.RatesService
}

func NewHandler(ratesSvc *service.RatesService) *Handler {
	return &Handler{ratesSvc: ratesSvc}
}

func (h *Handler) RegisterRoutes(mux *http.ServeMux) {
	mux.HandleFunc("GET /api/v1/rates", h.GetRates)
}

func (h *Handler) GetRates(w http.ResponseWriter, r *http.Request) {
	base := r.URL.Query().Get("base")

	data, err := h.ratesSvc.GetRates(r.Context(), base)
	if err != nil {
		if errors.Is(err, service.ErrCurrencyNotFound) {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		log.Printf("GetRates error: %v", err)
		writeJSON(w, http.StatusBadGateway, map[string]string{"error": "failed to fetch exchange rates"})
		return
	}

	writeJSON(w, http.StatusOK, data)
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}
