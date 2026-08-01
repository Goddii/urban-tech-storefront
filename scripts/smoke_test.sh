#!/usr/bin/env bash
# Smoke test: start the app, exercise every route, report HTTP codes.
set -u
cd "$(dirname "$0")/.."

LOG=/tmp/urbanfit.log
.venv/bin/python app.py > "$LOG" 2>&1 &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null' EXIT

sleep 3

check() {
  local label="$1" url="$2"
  local code
  code=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:5000$url")
  printf '%-28s -> %s\n' "$label" "$code"
}

check "home" "/"
check "shop all" "/shop"
check "shop men" "/shop?category=men"
check "shop new" "/shop?tag=new"
check "shop sale" "/shop?sale=1"
check "shop search" "/shop?q=hoodie"
check "shop sort" "/shop?sort=price-asc"
check "product detail" "/product/chaos-hoodie"
check "product 404" "/product/does-not-exist"
check "cart page" "/cart"

# POST add to cart (form), then verify cart shows it, then update + remove.
curl -s -o /dev/null -w 'add item        -> %{http_code} (redirect %{redirect_url})\n' \
  -X POST -d 'slug=chaos-hoodie&size=M&qty=1' http://127.0.0.1:5000/cart/add

curl -s http://127.0.0.1:5000/cart | grep -o 'Chaos Hoodie' | head -1 | sed 's/^/cart contains     -> /'

KEY="chaos-hoodie|M"
curl -s -o /dev/null -w 'update qty      -> %{http_code}\n' \
  -X POST -d 'qty=3' "http://127.0.0.1:5000/cart/update/$KEY"
curl -s -o /dev/null -w 'remove item     -> %{http_code}\n' \
  -X POST "http://127.0.0.1:5000/cart/remove/$KEY"

# JSON quick-add endpoint
curl -s -X POST -H 'Content-Type: application/json' \
  -d '{"slug":"court-low-sneaker","size":"US 10","qty":2}' \
  http://127.0.0.1:5000/cart/add
echo
curl -s -X POST -H 'Content-Type: application/json' \
  -d '{"slug":"nope","size":"M","qty":1}' -w ' (bad slug -> %{http_code})\n' \
  http://127.0.0.1:5000/cart/add

# Static assets
check "css" "/static/css/style.css"
check "js" "/static/js/main.js"
check "favicon" "/static/images/favicon.svg"

echo "--- server log tail ---"
tail -5 "$LOG"
