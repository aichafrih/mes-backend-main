// backend/routes/processus.js
const express = require('express');
const router = express.Router();
const Processus = require('../models/Processus');
const auth = require('../middleware/auth');

// @route   GET api/processus
// @desc    Obtenir tous les processus
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { statut } = req.query;
    const filter = statut ? { statut } : {};
    
    const processus = await Processus.find(filter)
      .populate('etapes.equipements', 'nom reference statut')
      .populate('etapes.operateurs', 'nom prenom matricule')
      .populate('etapes.materiaux.materiau', 'nom reference quantiteStock unite')
      .sort({ dateCreation: -1 });
    
    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET api/processus/:id
// @desc    Obtenir un processus par ID avec tous les détails
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id)
      .populate('etapes.equipements')
      .populate('etapes.operateurs')
      .populate('etapes.materiaux.materiau');
    
    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   POST api/processus
// @desc    Créer un nouveau processus (sans étapes)
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    // Vérifier si la référence existe déjà
    const existant = await Processus.findOne({ reference: req.body.reference });
    if (existant) {
      return res.status(400).json({ message: 'Cette référence existe déjà' });
    }

    // Créer le processus avec uniquement les informations de base
    const nouveauProcessus = new Processus({
      nom: req.body.nom,
      reference: req.body.reference,
      description: req.body.description,
      statut: 'brouillon'
    });
    
    const processus = await nouveauProcessus.save();
    
    res.status(201).json(processus);
  } catch (err) {
    console.error(err.message);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   PUT api/processus/:id
// @desc    Modifier les informations de base d'un processus
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    let processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    // Mettre à jour uniquement les champs de base
    const { nom, reference, description, statut } = req.body;
    const updateData = {};
    if (nom) updateData.nom = nom;
    if (reference) updateData.reference = reference;
    if (description) updateData.description = description;
    if (statut) updateData.statut = statut;

    processus = await Processus.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   PATCH api/processus/:id/statut
// @desc    Changer le statut d'un processus
// @access  Private
router.patch('/:id/statut', auth, async (req, res) => {
  try {
    const { statut } = req.body;

    const statutsValides = ['brouillon', 'actif', 'archive'];
    if (!statutsValides.includes(statut)) {
      return res.status(400).json({ 
        message: `Le statut doit être: ${statutsValides.join(', ')}` 
      });
    }

    let processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    processus = await Processus.findByIdAndUpdate(
      req.params.id,
      { $set: { statut } },
      { new: true }
    );

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// ===== GESTION DES ÉTAPES =====

/// @route   POST api/processus/:id/etapes
// @desc    Ajouter une étape à un processus
// @access  Private
router.post('/:id/etapes', auth, async (req, res) => {
  try {
    let processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    // Générer un statut aléatoire
    const statuts = ['en_attente', 'en_cours', 'terminee'];
    const statutAleatoire = statuts[Math.floor(Math.random() * statuts.length)];

    // Créer l'étape avec un statut aléatoire
    const nouvelleEtape = {
      numero: req.body.numero,
      nom: req.body.nom,
      description: req.body.description,
      dureeEstimee: req.body.dureeEstimee,
      equipements: [],
      operateurs: [],
      materiaux: [],
      statutEtape: statutAleatoire  // Statut aléatoire assigné ici
    };

    processus = await Processus.findByIdAndUpdate(
      req.params.id,
      { $push: { etapes: nouvelleEtape } },
      { new: true, runValidators: true }
    );

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: 'Erreur serveur' });
  }
});
// @route   PUT api/processus/:id/etapes/:etapeId
// @desc    Modifier une étape
// @access  Private
router.put('/:id/etapes/:etapeId', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    const etape = processus.etapes.id(req.params.etapeId);
    if (!etape) {
      return res.status(404).json({ message: 'Étape non trouvée' });
    }

    // Mettre à jour les informations de l'étape
    if (req.body.numero !== undefined) etape.numero = req.body.numero;
    if (req.body.nom) etape.nom = req.body.nom;
    if (req.body.description !== undefined) etape.description = req.body.description;
    if (req.body.dureeEstimee !== undefined) etape.dureeEstimee = req.body.dureeEstimee;
    if (req.body.statutEtape) etape.statutEtape = req.body.statutEtape;

    await processus.save();

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   DELETE api/processus/:id/etapes/:etapeId
// @desc    Supprimer une étape
// @access  Private
router.delete('/:id/etapes/:etapeId', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    processus.etapes.pull(req.params.etapeId);
    await processus.save();

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// ===== GESTION DES RESSOURCES PAR ÉTAPE =====

// @route   POST api/processus/:id/etapes/:etapeId/equipements
// @desc    Ajouter des équipements à une étape
// @access  Private
router.post('/:id/etapes/:etapeId/equipements', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    const etape = processus.etapes.id(req.params.etapeId);
    if (!etape) {
      return res.status(404).json({ message: 'Étape non trouvée' });
    }

    // Ajouter les équipements (req.body.equipements est un tableau d'IDs)
    const equipementsIds = req.body.equipements || [req.body.equipementId];
    equipementsIds.forEach(equipId => {
      if (!etape.equipements.includes(equipId)) {
        etape.equipements.push(equipId);
      }
    });

    await processus.save();
    await processus.populate('etapes.equipements');

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   DELETE api/processus/:id/etapes/:etapeId/equipements/:equipementId
// @desc    Retirer un équipement d'une étape
// @access  Private
router.delete('/:id/etapes/:etapeId/equipements/:equipementId', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    const etape = processus.etapes.id(req.params.etapeId);
    if (!etape) {
      return res.status(404).json({ message: 'Étape non trouvée' });
    }

    etape.equipements.pull(req.params.equipementId);
    await processus.save();

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   POST api/processus/:id/etapes/:etapeId/operateurs
// @desc    Ajouter des opérateurs à une étape
// @access  Private
router.post('/:id/etapes/:etapeId/operateurs', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    const etape = processus.etapes.id(req.params.etapeId);
    if (!etape) {
      return res.status(404).json({ message: 'Étape non trouvée' });
    }

    // Ajouter les opérateurs
    const operateursIds = req.body.operateurs || [req.body.operateurId];
    operateursIds.forEach(opId => {
      if (!etape.operateurs.includes(opId)) {
        etape.operateurs.push(opId);
      }
    });

    await processus.save();
    await processus.populate('etapes.operateurs');

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   DELETE api/processus/:id/etapes/:etapeId/operateurs/:operateurId
// @desc    Retirer un opérateur d'une étape
// @access  Private
router.delete('/:id/etapes/:etapeId/operateurs/:operateurId', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    const etape = processus.etapes.id(req.params.etapeId);
    if (!etape) {
      return res.status(404).json({ message: 'Étape non trouvée' });
    }

    etape.operateurs.pull(req.params.operateurId);
    await processus.save();

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   POST api/processus/:id/etapes/:etapeId/materiaux
// @desc    Ajouter des matériaux à une étape
// @access  Private
router.post('/:id/etapes/:etapeId/materiaux', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    const etape = processus.etapes.id(req.params.etapeId);
    if (!etape) {
      return res.status(404).json({ message: 'Étape non trouvée' });
    }

    // Ajouter un matériau avec sa quantité
    const nouveauMateriau = {
      materiau: req.body.materiauId,
      quantiteNecessaire: req.body.quantiteNecessaire
    };

    etape.materiaux.push(nouveauMateriau);

    await processus.save();
    await processus.populate('etapes.materiaux.materiau');

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   PUT api/processus/:id/etapes/:etapeId/materiaux/:materiauId
// @desc    Modifier la quantité d'un matériau dans une étape
// @access  Private
router.put('/:id/etapes/:etapeId/materiaux/:materiauId', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    const etape = processus.etapes.id(req.params.etapeId);
    if (!etape) {
      return res.status(404).json({ message: 'Étape non trouvée' });
    }

    const materiau = etape.materiaux.id(req.params.materiauId);
    if (!materiau) {
      return res.status(404).json({ message: 'Matériau non trouvé dans cette étape' });
    }

    materiau.quantiteNecessaire = req.body.quantiteNecessaire;

    await processus.save();
    await processus.populate('etapes.materiaux.materiau');

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   DELETE api/processus/:id/etapes/:etapeId/materiaux/:materiauId
// @desc    Retirer un matériau d'une étape
// @access  Private
router.delete('/:id/etapes/:etapeId/materiaux/:materiauId', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    const etape = processus.etapes.id(req.params.etapeId);
    if (!etape) {
      return res.status(404).json({ message: 'Étape non trouvée' });
    }

    etape.materiaux.pull(req.params.materiauId);
    await processus.save();

    res.json(processus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   DELETE api/processus/:id
// @desc    Supprimer un processus
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const processus = await Processus.findById(req.params.id);

    if (!processus) {
      return res.status(404).json({ message: 'Processus non trouvé' });
    }

    await Processus.findByIdAndDelete(req.params.id);

    res.json({ message: 'Processus supprimé avec succès' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;