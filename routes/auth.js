// backend/routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // ← Majuscule ici

// @route   POST api/auth/register
// @desc    Inscrire un nouvel utilisateur
// @access  Public
router.post('/register', async (req, res) => {
  const { nom, email, motDePasse, role } = req.body;

  try {
    // Vérifier si l'utilisateur existe déjà
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'Cet utilisateur existe déjà' });
    }

    // Créer un nouvel utilisateur
    user = new User({
      nom,
      email,
      motDePasse,
      role: role || 'planificateur'
    });

    // Hasher le mot de passe
    const salt = await bcrypt.genSalt(10);
    user.motDePasse = await bcrypt.hash(motDePasse, salt);

    // Sauvegarder l'utilisateur
    await user.save();

    // Créer le payload JWT
    const payload = {
      user: {
        id: user.id,
        role: user.role,
           nom: user.nom,           // ✅ Ajouté
           username: user.nom,      // ✅ Ajouté (alias pour compatibilité)
            email: user.email,  
      }
    };

    // Signer le token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { id: user.id, nom: user.nom, email: user.email, role: user.role } });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Erreur serveur');
  }
});

// @route   POST api/auth/login
// @desc    Authentifier un utilisateur et obtenir un token
// @access  Public
router.post('/login', async (req, res) => {
  const { email, motDePasse } = req.body;

  try {
    // Vérifier si l'utilisateur existe
    let user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Identifiants invalides' });
    }

    // Vérifier le mot de passe
    const isMatch = await bcrypt.compare(motDePasse, user.motDePasse);
    if (!isMatch) {
      return res.status(400).json({ message: 'Identifiants invalides' });
    }

    // Créer le payload JWT
    const payload = {
      user: {
        id: user.id,
        role: user.role,
            nom: user.nom,           // ✅ Ajouté
           username: user.nom,      // ✅ Ajouté (alias pour compatibilité)
            email: user.email,  
      }
    };

    // Signer le token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({ token, user: { id: user.id, username: user.nom, nom: user.nom, email: user.email, role: user.role } });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Erreur serveur');
  }
});

module.exports = router;