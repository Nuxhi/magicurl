var express = require('express');
var router = express.Router();

//proviens de bdService.js, permet d'utiliser les fonctions getAllLinks et addUrl
const { checkCode, addUrl, getShort, incrementClicks, getLinksByUser, getAllLinks } = require('./bdService');
const requireAuth = require('../middleware/requireAuth');

// Pseudo public : partie avant le @ (on n'expose pas l'email complet)
function displayName(email) {
    return email ? email.split('@')[0] : 'Anonyme';
}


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

function createUrl(url, userId, res) {
    const shortCode = makecode();

    checkCode(shortCode, (err, isAvailable) => {
        if (err) {
            console.error('Erreur lors de la vérification du code :', err);
            return res.status(500).json({
                error: 'Erreur lors de la vérification du code'
            });
        }

        if (!isAvailable) {
            return createUrl(url, userId, res);
        }

        addUrl(url, shortCode, userId, (err) => {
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

    try {
        const u = new URL(url);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error();
    } catch (e) {
        return res.status(400).json({ error: 'URL invalide (http/https uniquement)' });
    }

    createUrl(url, req.session.user ? req.session.user.id : null, res);
});

router.get('/activity', requireAuth, (req, res, next) => {
    getLinksByUser(req.session.user.id, (err, links) => {
        if (err) return next(err);
        res.render('activity', { links, baseUrl: `${req.protocol}://${req.get('host')}` });
    });
});

router.get('/world', (req, res, next) => {
    getAllLinks((err, rows) => {
        if (err) return next(err);
        const links = rows.map(r => ({ ...r, author: displayName(r.email) }));
        res.render('world', { links, baseUrl: `${req.protocol}://${req.get('host')}` });
    });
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

        incrementClicks(code, () => res.redirect(link.url));
    });
});

module.exports = router;
