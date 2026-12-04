var express = require('express');
const { isIP } = require('node:net');
var router = express.Router();

//proviens de bdService.js, permet d'utiliser les fonctions getAllLinks et addUrl
const {
    checkCode,
    addUrl,
    getShort,
    incrementClicks,
    getLinksByUser,
    countLinksByUser,
    getAllLinks,
    countAllLinks
} = require('./bdService');
const requireAuth = require('../middleware/requireAuth');

const LINKS_PER_PAGE = 15;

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

    if (typeof url !== 'string' || !url.trim()) {
        return res.status(400).json({
            error: 'L’URL est obligatoire'
        });
    }

    let parsedUrl;
    try {
        parsedUrl = new URL(url);
    } catch {
        return res.status(400).json({ error: 'Le format de l’URL est invalide.' });
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        return res.status(400).json({ error: 'Le lien doit commencer par http:// ou https://.' });
    }

    const hostname = parsedUrl.hostname.replace(/^\[|\]$/g, '');
    const isValidHostname = isIP(hostname) !== 0 || (
        hostname.length <= 253 &&
        hostname.replace(/\.$/, '').split('.').every((label) =>
            label.length <= 63 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)
        )
    );

    if (!isValidHostname) {
        return res.status(400).json({ error: 'Le nom de domaine de l’URL est invalide.' });
    }

    createUrl(url, req.session.user ? req.session.user.id : null, res);
});

router.get('/activity', requireAuth, (req, res, next) => {
    const requestedPage = typeof req.query.page === 'string' && /^[1-9]\d*$/.test(req.query.page)
        ? Number(req.query.page)
        : 1;
    const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const userId = req.session.user.id;

    countLinksByUser(userId, search, (err, result) => {
        if (err) return next(err);
        const totalPages = Math.max(1, Math.ceil(result.total / LINKS_PER_PAGE));
        const page = Math.min(requestedPage, totalPages);

        getLinksByUser(userId, LINKS_PER_PAGE, (page - 1) * LINKS_PER_PAGE, search, (err, links) => {
            if (err) return next(err);
            res.render('activity', {
                links,
                search,
                page,
                totalPages,
                baseUrl: `${req.protocol}://${req.get('host')}`
            });
        });
    });
});

router.get('/world', (req, res, next) => {
    const requestedPage = typeof req.query.page === 'string' && /^[1-9]\d*$/.test(req.query.page)
        ? Number(req.query.page)
        : 1;
    const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    countAllLinks(search, (err, result) => {
        if (err) return next(err);
        const totalPages = Math.max(1, Math.ceil(result.total / LINKS_PER_PAGE));
        const page = Math.min(requestedPage, totalPages);

        getAllLinks(LINKS_PER_PAGE, (page - 1) * LINKS_PER_PAGE, search, (err, rows) => {
            if (err) return next(err);
            const links = rows.map(r => ({ ...r, author: displayName(r.email) }));
            res.render('world', {
                links,
                search,
                page,
                totalPages,
                baseUrl: `${req.protocol}://${req.get('host')}`
            });
        });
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
