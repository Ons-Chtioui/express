const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const articleRoutes = require('./router/ArticleRouter');
const userRoutes = require('./router/userRoutes');
const aiRoutes = require('./router/aiRoutes'); // 1. Import du routeur IA Gemini
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 2. CORS dynamique : autorise localhost (dev) + les domaines définis dans CORS_ORIGINS (Vercel)
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Origine bloquée par CORS_ORIGINS'));
  }
}));

app.use(express.json());

// 3. Montage des routeurs
app.use('/api/articles', articleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes); // Routeur IA (/api/ai/draft & /api/ai/summarize)

// 4. Sonde de disponibilité pour Render (GET /api/health)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'connecting',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// Route d'accueil
app.get('/', (req, res) => {
  res.json({ message: "API du Blog - Serveur Modulaire Opérationnel (SoC + IA Gemini)" });
});

// Connexion asynchrone à MongoDB et démarrage
(async () => {
  try {
    await connectDB(process.env.MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`Serveur modulaire en écoute sur http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Erreur de connexion à la base de données :", err.message);
    process.exit(1);
  }
})();