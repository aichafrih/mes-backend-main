// backend/routes/materiaux.js
const express = require('express');
const router = express.Router();
const Materiau = require('../models/Materiau');
const auth = require('../middleware/auth');

// @route   GET api/materiaux
// @desc    Obtenir tous les matériaux
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const materiaux = await Materiau.find().sort({ dateAjout: -1 });
    res.json(materiaux);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET api/materiaux/alerte
// @desc    Obtenir les matériaux avec stock faible
// @access  Private
// IMPORTANT : Cette route DOIT être AVANT /:id
router.get('/alerte', auth, async (req, res) => {
  try {
    const materiaux = await Materiau.find({
      $expr: { $lt: ['$quantiteStock', '$seuilMinimum'] }
    });
    res.json(materiaux);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET api/materiaux/:id
// @desc    Obtenir un matériau par ID
// @access  Private
// IMPORTANT : Cette route DOIT être APRÈS /alerte
router.get('/:id', auth, async (req, res) => {
  try {
    const materiau = await Materiau.findById(req.params.id);
    
    if (!materiau) {
      return res.status(404).json({ message: 'Matériau non trouvé' });
    }

    res.json(materiau);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Matériau non trouvé' });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   POST api/materiaux
// @desc    Créer un nouveau matériau
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    // Vérifier si la référence existe déjà
    const existant = await Materiau.findOne({ reference: req.body.reference });
    if (existant) {
      return res.status(400).json({ message: 'Cette référence existe déjà' });
    }

    const nouveauMateriau = new Materiau(req.body);
    const materiau = await nouveauMateriau.save();
    res.status(201).json(materiau);
  } catch (err) {
    console.error(err.message);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   PUT api/materiaux/:id
// @desc    Modifier un matériau
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    let materiau = await Materiau.findById(req.params.id);

    if (!materiau) {
      return res.status(404).json({ message: 'Matériau non trouvé' });
    }

    // Mettre à jour derniereModification
    req.body.derniereModification = Date.now();

    materiau = await Materiau.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json(materiau);
  } catch (err) {
    console.error(err.message);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   DELETE api/materiaux/:id
// @desc    Supprimer un matériau
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const materiau = await Materiau.findById(req.params.id);

    if (!materiau) {
      return res.status(404).json({ message: 'Matériau non trouvé' });
    }

    await Materiau.findByIdAndDelete(req.params.id);

    res.json({ message: 'Matériau supprimé avec succès' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;