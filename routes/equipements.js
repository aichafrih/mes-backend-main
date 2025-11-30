// backend/routes/equipements.js
const express = require('express');
const router = express.Router();
const Equipement = require('../models/Equipement');
const auth = require('../middleware/auth');

// @route   GET api/equipements
// @desc    Obtenir tous les équipements
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { statut } = req.query;
    const filter = statut ? { statut } : {};
    
    const equipements = await Equipement.find(filter).sort({ dateCreation: -1 });
    res.json(equipements);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET api/equipements/statistiques
// @desc    Obtenir les statistiques des équipements par statut
// @access  Private
router.get('/statistiques', auth, async (req, res) => {
  try {
    const stats = await Equipement.aggregate([
      {
        $group: {
          _id: '$statut',
          count: { $sum: 1 }
        }
      }
    ]);
    
    res.json(stats);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET api/equipements/:id
// @desc    Obtenir un équipement par ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const equipement = await Equipement.findById(req.params.id);
    
    if (!equipement) {
      return res.status(404).json({ message: 'Équipement non trouvé' });
    }

    res.json(equipement);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Équipement non trouvé' });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   POST api/equipements
// @desc    Créer un nouvel équipement
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    // Vérifier si la référence existe déjà
    const existant = await Equipement.findOne({ reference: req.body.reference });
    if (existant) {
      return res.status(400).json({ message: 'Cette référence existe déjà' });
    }

    const nouvelEquipement = new Equipement(req.body);
    const equipement = await nouvelEquipement.save();
    res.status(201).json(equipement);
  } catch (err) {
    console.error(err.message);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   PUT api/equipements/:id
// @desc    Modifier un équipement
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    let equipement = await Equipement.findById(req.params.id);

    if (!equipement) {
      return res.status(404).json({ message: 'Équipement non trouvé' });
    }

    equipement = await Equipement.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json(equipement);
  } catch (err) {
    console.error(err.message);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   PATCH api/equipements/:id/statut
// @desc    Changer le statut d'un équipement
// @access  Private
router.patch('/:id/statut', auth, async (req, res) => {
  try {
    const { statut } = req.body;

    const statutsValides = ['disponible', 'en_utilisation', 'en_maintenance', 'hors_service'];
    if (!statutsValides.includes(statut)) {
      return res.status(400).json({ 
        message: `Le statut doit être: ${statutsValides.join(', ')}` 
      });
    }

    let equipement = await Equipement.findById(req.params.id);

    if (!equipement) {
      return res.status(404).json({ message: 'Équipement non trouvé' });
    }

    equipement = await Equipement.findByIdAndUpdate(
      req.params.id,
      { $set: { statut } },
      { new: true }
    );

    res.json(equipement);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   DELETE api/equipements/:id
// @desc    Supprimer un équipement
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const equipement = await Equipement.findById(req.params.id);

    if (!equipement) {
      return res.status(404).json({ message: 'Équipement non trouvé' });
    }

    await Equipement.findByIdAndDelete(req.params.id);

    res.json({ message: 'Équipement supprimé avec succès' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;