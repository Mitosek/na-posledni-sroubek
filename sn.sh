# sn.sh název závada "js" [čekání] -> přidá snímek
cd "$(dirname "$0")"
S=$(node -p "require('./scen.js').zacni"); D=$(node -p "require('./scen.js').dej('$2')")
echo "$1|(()=>{$S $D $3})()|${4:-1500}"
