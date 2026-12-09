#!/usr/bin/env bash
# Failure test: kill RabbitMQ mid-run, restart it, verify no job is lost or duplicated.
# ASSUMPTIONS (adjust to your real API): POST $ORCHESTRATOR_URL/disbursements returns {"jobId": "..."}
# and GET $ORCHESTRATOR_URL/jobs/<id> returns {"status": "settled|processing|failed"}.
set -euo pipefail
ORCH="${ORCHESTRATOR_URL:-http://localhost:3002}"
COMPOSE="docker compose -f infra/docker-compose.yml -f infra/docker-compose.apps.yml"
N="${N_JOBS:-50}"
OUT="docs/evidence/kill-broker-$(date +%Y%m%d-%H%M%S).log"
mkdir -p docs/evidence
ids=()

echo "Submitting $N jobs..." | tee "$OUT"
for i in $(seq 1 "$N"); do
  key="plan-$i"   # idempotency key tied to the plan id
  id=$(curl -sf -X POST "$ORCH/disbursements" -H 'Content-Type: application/json' \
        -H "Idempotency-Key: $key" -d "{\"planId\":\"$key\",\"beneficiaryId\":\"b-$i\",\"amount\":10}" \
        | jq -r .jobId)
  ids+=("$id")
  if [ "$i" -eq $((N/2)) ]; then
    echo "Killing broker at job $i" | tee -a "$OUT"
    $COMPOSE kill rabbitmq
    sleep 5
    echo "Restarting broker" | tee -a "$OUT"
    $COMPOSE up -d rabbitmq
  fi
done

echo "Waiting for settlement..." | tee -a "$OUT"
settled=0
for attempt in $(seq 1 60); do
  settled=0
  for id in "${ids[@]}"; do
    s=$(curl -sf "$ORCH/jobs/$id" | jq -r .status || echo unknown)
    [ "$s" = "settled" ] && settled=$((settled+1))
  done
  [ "$settled" -eq "$N" ] && break
  sleep 5
done

unique=$(printf '%s\n' "${ids[@]}" | sort -u | wc -l)
echo "submitted=$N settled=$settled unique_job_ids=$unique" | tee -a "$OUT"
[ "$settled" -eq "$N" ] && [ "$unique" -eq "$N" ] || { echo "FAIL: lost or duplicated jobs" | tee -a "$OUT"; exit 1; }
echo "PASS: no job lost or duplicated" | tee -a "$OUT"
