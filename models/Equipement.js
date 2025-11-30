// backend/models/Equipement.js
const mongoose = require('mongoose');

const EquipementSchema = new mongoose.Schema({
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
  type: {
    type: String,
    required: [true, 'Le type est requis'],
    trim: true
  },
  statut: {
    type: String,
    enum: {
      values: ['disponible', 'en_utilisation', 'en_maintenance', 'hors_service'],
      message: 'Le statut doit être: disponible, en_utilisation, en_maintenance ou hors_service'
    },
    default: 'disponible'
  },
  localisation: {
    type: String,
    required: [true, 'La localisation est requise'],
    trim: true
  },
  dateAcquisition: {
    type: Date,
    default: Date.now
  },
  derniereMaintenance: {
    type: Date
  },
  prochaineMaintenance: {
    type: Date
  },
  specifications: {
    type: String,
    trim: true
  },
  dateCreation: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Equipement', EquipementSchema);