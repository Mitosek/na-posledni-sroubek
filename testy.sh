cd "$(dirname "$0")"; node test.js | tail -1 | cut -c1-30
for c in ${@:-opravy:pc opravy:tel opravy:ntb opravy:kon klik:pc klik:tel klik:ntb klik:kon kariera stavba vzhled}; do echo $c; done | xargs -P 3 -I{} timeout 100 node test-web.js {} 2>&1
