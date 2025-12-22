const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const nodemailer = require('nodemailer');
const Appointment = require('./models/Appointment');
require('dotenv').config();

const app = express();

// --- MIDDLEWARES ---
app.use(cors());
app.use(express.json());

// --- CONNEXION MONGODB ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("🔥 Connexion à MongoDB réussie !"))
  .catch((err) => console.error("❌ Échec MongoDB :", err));

// --- CONFIGURATION NODEMAILER (Port 465 optimisé pour Render) ---
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true, // Utilisation du SSL/TLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false // Évite les erreurs de certificat
  }
});

// --- ROUTE PRINCIPALE ---
app.post('/api/appointments', async (req, res) => {
  try {
    const { clientName, clientEmail, date, time, message } = req.body;

    // 1. Enregistrement en base de données
    const newAppointment = new Appointment({
      clientName,
      clientEmail,
      date,
      time,
      message
    });
    await newAppointment.save();
    console.log(`✅ Sauvegardé dans MongoDB pour : ${clientName}`);

    // 2. Préparation de l'email
    const mailOptions = {
      from: `"Cabinet Me TCHOUHO" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_RECEIVER,
      subject: `🔔 Nouveau RDV : ${clientName}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
          <h2 style="color: #a82323; border-bottom: 2px solid #a82323; padding-bottom: 10px;">Nouvelle demande de consultation</h2>
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-top: 15px;">
            <p><strong>Nom :</strong> ${clientName}</p>
            <p><strong>Email :</strong> <a href="mailto:${clientEmail}">${clientEmail}</a></p>
            <p><strong>Date :</strong> ${date}</p>
            <p><strong>Heure :</strong> ${time}</p>
            <p><strong>Message :</strong><br /> ${message || "<em>Aucun message fourni</em>"}</p>
          </div>
          <p style="margin-top: 20px; font-size: 11px; color: #888;">Notification automatique via Render.com</p>
        </div>
      `
    };

    // 3. Envoi de l'email (avec await pour attendre la confirmation)
    await transporter.sendMail(mailOptions);
    console.log("📧 Email de notification envoyé avec succès !");

    res.status(201).json({ success: true, message: "Rendez-vous confirmé" });

  } catch (error) {
    console.error("❌ Erreur lors du processus :", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Utilisation du port dynamique pour Render ou 5000 par défaut
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Serveur opérationnel sur le port ${PORT}`));