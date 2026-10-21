var express = require('express');
var router = express.Router();

//proviens de bdService.js, permet d'utiliser les fonctions getAllLinks et addUrl
const { checkCode, addUrl, getShort } = require('./bdService');


function makecode() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let code = '';

    for (let i = 0; i < 6; i++) {
        code += characters.charAt(
            Math.floor(Math.random() * characters.length)
        );
    }

    return code;
}

function createUrl(url, res) {
    const shortCode = makecode();

    checkCode(shortCode, (err, isAvailable) => {
        if (err) {
            console.error('Erreur lors de la vérification du code :', err);
            return res.status(500).json({
                error: 'Erreur lors de la vérification du code'
            });
        }

        if (!isAvailable) {
            return createUrl(url, res);
        }

        addUrl(url, shortCode, (err) => {
            if (err) {
                console.error('Erreur lors de l’ajout en base :', err);
                return res.status(500).json({
                    error: 'Impossible d’enregistrer le lien'
                });
            }

            res.status(201).json({
                url,
                shortCode,
                shortUrl: `http://localhost:3000/re/${shortCode}`
            });
        });
    });
}

router.post('/shorturl', (req, res) => {
    const { url } = req.body;

    console.log("ok création")
    if (!url) {
        return res.status(400).json({
            error: 'L’URL est obligatoire'
        });
    }

    createUrl(url, res);
});

router.get('/re/:code', (req, res) => {
    const { code } = req.params;

    getShort(code, (err, link) => {
        if (err) {
            console.error('Erreur lors de la recherche du lien :', err);
            return res.status(500).json({
                error: 'Erreur lors de la recherche du lien'
            });
        }

        if (!link) {
            return res.status(404).json({
                error: 'Code introuvable'
            });
        }

        res.redirect(link.url);
    });
});

module.exports = router;
