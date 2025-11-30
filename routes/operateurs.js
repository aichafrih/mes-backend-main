// backend/routes/operateurs.js
const express = require('express');
const router = express.Router();
const Operateur = require('../models/Operateur');
const auth = require('../middleware/auth');

// @route   GET api/operateurs
// @desc    Obtenir tous les opérateurs
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { statut } = req.query;
    const filter = statut ? { statut } : {};
    
    const operateurs = await Operateur.find(filter).sort({ dateCreation: -1 });
    res.json(operateurs);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET api/operateurs/competence/:competence
// @desc    Rechercher opérateurs par compétence
// @access  Private
router.get('/competence/:competence', auth, async (req, res) => {
  try {
    const operateurs = await Operateur.find({
      competences: { $regex: req.params.competence, $options: 'i' }
    });
    res.json(operateurs);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET api/operateurs/:id
// @desc    Obtenir un opérateur par ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const operateur = await Operateur.findById(req.params.id);
    
    if (!operateur) {
      return res.status(404).json({ message: 'Opérateur non trouvé' });
    }

    res.json(operateur);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Opérateur non trouvé' });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   POST api/operateurs
// @desc    Créer un nouvel opérateur
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    // Vérifier si le matricule existe déjà
    const existant = await Operateur.findOne({ matricule: req.body.matricule });
    if (existant) {
      return res.status(400).json({ message: 'Ce matricule existe déjà' });
    }

    const nouvelOperateur = new Operateur(req.body);
    const operateur = await nouvelOperateur.save();
    res.status(201).json(operateur);
  } catch (err) {
    console.error(err.message);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   PUT api/operateurs/:id
// @desc    Modifier un opérateur
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    let operateur = await Operateur.findById(req.params.id);

    if (!operateur) {
      return res.status(404).json({ message: 'Opérateur non trouvé' });
    }

    operateur = await Operateur.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json(operateur);
  } catch (err) {
    console.error(err.message);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   PATCH api/operateurs/:id/competences
// @desc    Ajouter une compétence à un opérateur
// @access  Private
router.patch('/:id/competences', auth, async (req, res) => {
  try {
    const { competence } = req.body;

    if (!competence) {
      return res.status(400).json({ message: 'La compétence est requise' });
    }

    let operateur = await Operateur.findById(req.params.id);

    if (!operateur) {
      return res.status(404).json({ message: 'Opérateur non trouvé' });
    }

    // Vérifier si la compétence existe déjà
    if (operateur.competences.includes(competence)) {
      return res.status(400).json({ message: 'Cette compétence existe déjà' });
    }

    operateur = await Operateur.findByIdAndUpdate(
      req.params.id,
      { $push: { competences: competence } },
      { new: true }
    );

    res.json(operateur);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   DELETE api/operateurs/:id
// @desc    Supprimer un opérateur
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const operateur = await Operateur.findById(req.params.id);

    if (!operateur) {
      return res.status(404).json({ message: 'Opérateur non trouvé' });
    }

    await Operateur.findByIdAndDelete(req.params.id);

    res.json({ message: 'Opérateur supprimé avec succès' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;