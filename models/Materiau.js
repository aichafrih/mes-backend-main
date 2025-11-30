// backend/models/Materiau.js
const mongoose = require('mongoose');

const MateriauSchema = new mongoose.Schema({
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
  quantiteStock: {
    type: Number,
    required: [true, 'La quantité en stock est requise'],
    min: [0, 'La quantité ne peut pas être négative'],
    default: 0
  },
  unite: {
    type: String,
    required: [true, 'L\'unité est requise'],
    enum: {
      values: ['kg', 'litre', 'piece', 'metre'],
      message: 'L\'unité doit être: kg, litre, piece ou metre'
    }
  },
  seuilMinimum: {
    type: Number,
    required: [true, 'Le seuil minimum est requis'],
    min: [0, 'Le seuil ne peut pas être négatif']
  },
  prixUnitaire: {
    type: Number,
    default: 0,
    min: [0, 'Le prix ne peut pas être négatif']
  },
  fournisseur: {
    nom: {
      type: String,
      trim: true
    },
    contact: {
      type: String,
      trim: true
    },
    telephone: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    }
  },
  dateAjout: {
    type: Date,
    default: Date.now
  },
  derniereModification: {
    type: Date,
    default: Date.now
  }
});

// Middleware pour mettre à jour derniereModification
MateriauSchema.pre('save', function(next) {
  this.derniereModification = Date.now();
  next();
});

module.exports = mongoose.model('Materiau', MateriauSchema);