package main

import (
	"log"
	"net/http"
	"time"

	"currency-hub/internal/provider"
	"currency-hub/internal/service"
	"currency-hub/internal/transport"
)

func main() {
	nbrb := provider.NewNBRBProvider()
	ratesSvc := service.NewRatesService(nbrb, 30*time.Minute)
	handler := transport.NewHandler(ratesSvc)

	mux := http.NewServeMux()
	handler.RegisterRoutes(mux)

	// Простой CORS-middleware для локальной разработки фронтенда (Vite на порту 5173)
	corsHandler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		mux.ServeHTTP(w, r)
	})

	addr := ":8080"
	log.Printf("Currency API server listening on %s", addr)
	if err := http.ListenAndServe(addr, corsHandler); err != nil {
		log.Fatal(err)
	}
}
