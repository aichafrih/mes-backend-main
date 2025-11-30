// backend/models/Operateur.js
const mongoose = require('mongoose');

const OperateurSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true
  },
  prenom: {
    type: String,
    required: [true, 'Le prénom est requis'],
    trim: true
  },
  matricule: {
    type: String,
    required: [true, 'Le matricule est requis'],
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    trim: true,
    lowercase: true
  },
  telephone: {
    type: String,
    trim: true
  },
  competences: [{
    type: String,
    trim: true
  }],
  statut: {
    type: String,
    enum: {
      values: ['actif', 'inactif', 'en_formation'],
      message: 'Le statut doit être: actif, inactif ou en_formation'
    },
    default: 'actif'
  },
  dateEmbauche: {
    type: Date,
    default: Date.now
  },
  dateCreation: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Operateur', OperateurSchema);