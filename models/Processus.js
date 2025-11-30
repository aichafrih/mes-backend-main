// backend/models/Processus.js
const mongoose = require('mongoose');

const ProcessusSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true
  },
  reference: {
    type: String,
    required: [true, 'La référence est requise'],
    unique: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  etapes: [{
    numero: {
      type: Number,
      required: true
    },
    nom: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    dureeEstimee: {
      type: Number, // en minutes
      min: 0
    },
    equipements: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Equipement'
    }],
    operateurs: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Operateur'
    }],
   materiaux: [{
  materiau: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Materiau'
  },
  quantiteNecessaire: {
    type: Number,
    required: true,
    min: 0
  }
}],

    statutEtape: {
      type: String,
      enum: ['en_attente', 'en_cours', 'terminee'],
      default: 'en_attente'
    }
  }],
  statut: {
    type: String,
    enum: {
      values: ['brouillon', 'actif', 'archive'],
      message: 'Le statut doit être: brouillon, actif ou archive'
    },
    default: 'brouillon'
  },
  dateCreation: {
    type: Date,
    default: Date.now
  },
  dateModification: {
    type: Date,
    default: Date.now
  }
});

// Mettre à jour la date de modification avant chaque sauvegarde
ProcessusSchema.pre('save', function(next) {
  this.dateModification = Date.now();
  next();
});

ProcessusSchema.pre('findOneAndUpdate', function(next) {
  this.set({ dateModification: Date.now() });
  next();
});

module.exports = mongoose.model('Processus', ProcessusSchema);