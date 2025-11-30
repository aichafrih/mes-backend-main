const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Processus = require('../models/Processus');
const Materiau = require('../models/Materiau');
const Equipement = require('../models/Equipement');
const Operateur = require('../models/Operateur');

// @route   GET api/stats/dashboard
// @desc    Obtenir toutes les statistiques du dashboard
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    // 1. Statistiques des processus
    const totalProcessus = await Processus.countDocuments();
    const processusActifs = await Processus.countDocuments({ statut: 'actif' });
    const processusBrouillon = await Processus.countDocuments({ statut: 'brouillon' });
    const processusArchives = await Processus.countDocuments({ statut: 'archive' });

    // 2. Statistiques des étapes
    const allProcessus = await Processus.find();
    let totalEtapes = 0;
    let etapesEnCours = 0;
    let etapesTerminees = 0;
    let etapesEnAttente = 0;

    allProcessus.forEach(proc => {
      totalEtapes += proc.etapes.length;
      proc.etapes.forEach(etape => {
        if (etape.statutEtape === 'en_cours') etapesEnCours++;
        if (etape.statutEtape === 'terminee') etapesTerminees++;
        if (etape.statutEtape === 'en_attente') etapesEnAttente++;
      });
    });

    // 3. Statistiques des ressources
    const totalMateriaux = await Materiau.countDocuments();
    const materiauxStockFaible = await Materiau.countDocuments({
      quantiteStock: { $lt: 100 } // Seuil personnalisable
    });

    const totalEquipements = await Equipement.countDocuments();
    const equipementsDisponibles = await Equipement.countDocuments({ statut: 'disponible' });
    const equipementsEnPanne = await Equipement.countDocuments({ statut: 'en_panne' });

    const totalOperateurs = await Operateur.countDocuments();
    const operateursActifs = await Operateur.countDocuments({ statut: 'actif' });

// 4. Évolution des processus par jour (30 derniers jours)
const dateIlY30Jours = new Date();
dateIlY30Jours.setDate(dateIlY30Jours.getDate() - 30);

const processusParJour = await Processus.aggregate([
  {
    $match: {
      dateCreation: { $gte: dateIlY30Jours }
    }
  },
  {
    $group: {
      _id: {
        jour: { $dayOfMonth: '$dateCreation' },
        mois: { $month: '$dateCreation' },
        annee: { $year: '$dateCreation' }
      },
      count: { $sum: 1 }
    }
  },
  { $sort: { '_id.annee': 1, '_id.mois': 1, '_id.jour': 1 } }
]);

    // 5. Répartition des processus par statut (pour graphique circulaire)
    const repartitionStatut = [
      { statut: 'Actif', count: processusActifs },
      { statut: 'Brouillon', count: processusBrouillon },
      { statut: 'Archive', count: processusArchives }
    ];

    // 6. Activités récentes (derniers processus modifiés)
    const activitesRecentes = await Processus.find()
      .sort({ dateModification: -1 })
      .limit(5)
      .select('nom statut dateModification');

    // 7. Taux de complétion global
    const tauxCompletion = totalEtapes > 0 
      ? Math.round((etapesTerminees / totalEtapes) * 100) 
      : 0;

    res.json({
      processus: {
        total: totalProcessus,
        actifs: processusActifs,
        brouillon: processusBrouillon,
        archives: processusArchives,
        pourcentageActifs: totalProcessus > 0 
          ? Math.round((processusActifs / totalProcessus) * 100) 
          : 0
      },
      etapes: {
        total: totalEtapes,
        enCours: etapesEnCours,
        terminees: etapesTerminees,
        enAttente: etapesEnAttente,
        tauxCompletion
      },
      ressources: {
        materiaux: {
          total: totalMateriaux,
          stockFaible: materiauxStockFaible
        },
        equipements: {
          total: totalEquipements,
          disponibles: equipementsDisponibles,
          enPanne: equipementsEnPanne
        },
        operateurs: {
          total: totalOperateurs,
          actifs: operateursActifs
        }
      },
      graphiques: {
         processusParJour,
        repartitionStatut
      },
      activitesRecentes
    });
  } catch (err) {
    console.error('Erreur stats:', err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// @route   GET api/stats/overview
// @desc    Vue d'ensemble rapide
// @access  Private
router.get('/overview', auth, async (req, res) => {
  try {
    const totalProcessus = await Processus.countDocuments();
    const totalMateriaux = await Materiau.countDocuments();
    const totalEquipements = await Equipement.countDocuments();
    const totalOperateurs = await Operateur.countDocuments();

    res.json({
      totalProcessus,
      totalMateriaux,
      totalEquipements,
      totalOperateurs
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;