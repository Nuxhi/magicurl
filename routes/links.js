var express = require('express');
var router = express.Router();

//proviens de bdService.js, permet d'utiliser les fonctions getAllLinks et addUrl
const { checkCode, addUrl } = require('./bdService');


function getCode() {
/**
    * Génère un code aléatoire de 6 caractères pour l'URL raccourcie
 */
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  console.log('[links.js] - code généré : ' + code)
  return code;
}


router.post('/shorturl', function(req, res, next) {
/**
 * créer un nouvelle url raccourcie, si le code généré est déjà utilisé, on en génère un autre
 */
    const code = getCode()
    const codeStatus = checkCode(code)

    while (codeStatus == true) {
        console.log('[links.js] - code déjà utilisé, génération d\'un nouveau code')
        const newCode = getCode()
        codeStatus(newCode)
    }

    const url = req.body.url
    if (!req.body || !req.body.url) {
        res.status(400).json({ error: 'URL requise' });
        return;
    }
    
    
    addUrl(url, code, (err) => {
        if (err) {
        console.error('[links.js] - Erreur lors de l\'enregistrement de l\'URL :', err);
        res.status(500).json({ error: 'Erreur lors de l\'enregistrement de l\'URL' });
        } else {
        console.log('[links.js] - URL enregistrée avec succès : ' + url + ' -> ' + code);
        res.json({ shortUrl: `http://localhost:3000/${code}` });
        }
    });

});

module.exports = router;
