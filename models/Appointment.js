const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  clientName: { 
    type: String, 
    required: true 
  },
  clientEmail: { 
    type: String, 
    required: true 
  }, // <--- AJOUT : Ce champ est maintenant obligatoire
  date: { 
    type: String, 
    required: true 
  },
  time: { 
    type: String, 
    required: true 
  },
  message: {
    type: String
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Appointment', AppointmentSchema);