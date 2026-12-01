const express = require('express');
const rateLimit = require('express-rate-limit');
const { protect } = require('../middlewares/authMiddleware');
const { genererBrouillon, resumerArticle } = require('../services/geminiService');

const router = express.Router();

// Défi 2 : Protection anti-abus (max 10 requêtes par minute par IP)
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { message: 'Trop de requêtes IA. Réessayez dans une minute.' }
});

// 1. POST /api/ai/draft (protégée par JWT)
router.post('/draft', protect, aiLimiter, async (req, res) => {
  const title = req.body.title || req.body.titre;
  const ton = req.body.ton || 'Académique';

  if (!title || title.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caractères minimum).' });
  }

  try {
    const brouillon = await genererBrouillon(title.trim(), ton);
    res.status(200).json({ brouillon });
  } catch (err) {
    console.error('Erreur Gemini draft:', err.message);
    res.status(502).json({ message: 'Erreur lors de la génération Gemini.' });
  }
});

// 2. POST /api/ai/summarize (synthèse JSON en 3 points clés)
router.post('/summarize', async (req, res) => {
  const title = req.body.title || req.body.titre || 'Article MERN';
  const content = req.body.content || req.body.contenu;

  if (!content || content.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un résumé (30 caractères min).' });
  }

  try {
    const synthese = await resumerArticle(title, content.trim());
    res.status(200).json(synthese);
  } catch (err) {
    console.error('Erreur Gemini summarize:', err.message);
    res.status(502).json({ message: 'Erreur lors de la synthèse Gemini.' });
  }
});

module.exports = router;