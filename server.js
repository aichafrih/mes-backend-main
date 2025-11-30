const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Charge les variables .env

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Vérification du .env
console.log("🔍 MONGODB_URI =", process.env.MONGODB_URI);

// Connexion à MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    family: 4 // Force IPv4 pour éviter l'erreur "::1"
})
.then(() => console.log('✅ MongoDB connecté'))
.catch(err => console.error('❌ Erreur MongoDB:', err));

// Route de base
app.get('/', (req, res) => {
    res.json({ message: 'Bienvenue sur l\'API MES - Gestion des Ressources' });
});

// Routes API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/materiaux', require('./routes/materiaux'));
app.use('/api/equipements', require('./routes/equipements'));
app.use('/api/operateurs', require('./routes/operateurs'));
app.use('/api/processus', require('./routes/processus'));
app.use('/api/stats', require('./routes/stats'));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur le port ${PORT}`);
});
