.PHONY: dev prod down logs smoke load stress metrics clean

# ─── Local Dev (no Docker) ────────────────────────────────────────────────────
dev:
	@echo "Starting dev servers..."
	@(cd server && node index.js &)
	@(cd client && npm run dev &)
	@echo "Frontend: http://localhost:3000"
	@echo "Backend:  http://localhost:4000"
	@echo "Metrics:  http://localhost:4000/metrics"

# ─── Full Production Stack (Docker) ───────────────────────────────────────────
prod:
	docker compose up --build -d
	@echo "App:       http://localhost:3000"
	@echo "Grafana:   http://localhost:3001  (admin/admin)"
	@echo "Prometheus:http://localhost:9090"

down:
	docker compose down

logs:
	docker compose logs -f server

# ─── Load Tests ───────────────────────────────────────────────────────────────
smoke:
	k6 run load-tests/smoke.js

load:
	k6 run load-tests/load.js

stress:
	k6 run load-tests/stress.js

# Run all tests with HTML report
report:
	k6 run --out json=results.json load-tests/load.js
	@echo "Results saved to results.json"

# ─── Monitoring ───────────────────────────────────────────────────────────────
metrics:
	@curl -s http://localhost:4000/metrics | grep -E "^(http_requests|cache_hits|cache_misses|orders_placed|active_conn)"

# Before/after cache comparison
bench-cache:
	@echo "=== WITHOUT cache (first request) ==="
	@curl -s -o /dev/null -w "Time: %{time_total}s  Status: %{http_code}  Cache: %header{x-cache}\n" http://localhost:4000/api/products
	@echo "=== WITH cache (second request) ==="
	@curl -s -o /dev/null -w "Time: %{time_total}s  Status: %{http_code}  Cache: %header{x-cache}\n" http://localhost:4000/api/products

# ─── Database ─────────────────────────────────────────────────────────────────
db-shell:
	docker compose exec postgres psql -U shopwave -d shopwave

db-stats:
	docker compose exec postgres psql -U shopwave -d shopwave -c "\
	  SELECT schemaname, tablename, n_live_tup AS rows \
	  FROM pg_stat_user_tables ORDER BY n_live_tup DESC;"

# ─── Utils ────────────────────────────────────────────────────────────────────
clean:
	docker compose down -v
	rm -f load-tests/stress-summary.txt results.json
