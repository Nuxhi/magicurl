#!/bin/bash
# Vérifie que MagicURL répond et redémarre le conteneur sinon.
# Exemple de crontab (toutes les 5 minutes) :
#   */5 * * * * /chemin/vers/scripts/healthcheck.sh
# Le log va par défaut dans magicurl.log à la racine du projet (ignoré par git) ;
# sur un serveur, définir LOG_FILE=/var/log/magicurl.log dans le crontab.
PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
LOG_FILE="${LOG_FILE:-$PROJECT_DIR/magicurl.log}"

if curl -sf http://localhost:3000 > /dev/null; then
  echo "$(date) OK" >> "$LOG_FILE"
else
  echo "$(date) DOWN, redémarrage" >> "$LOG_FILE"
  docker restart magicurl
fi
