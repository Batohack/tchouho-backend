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

// --- CONFIGURATION NODEMAILER ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS 
  }
});

// --- ROUTE PRINCIPALE ---
app.post('/api/appointments', async (req, res) => {
  try {
    // 1. Extraction de TOUTES les données (y compris clientEmail)
    const { clientName, clientEmail, date, time, message } = req.body;

    // 2. Sauvegarde dans MongoDB
    const newAppointment = new Appointment({
      clientName,
      clientEmail, // Ajouté ici
      date,
      time,
      message
    });
    await newAppointment.save();
    console.log("✅ Sauvegardé dans MongoDB pour :", clientName);

    // 3. Préparation de l'email pour l'avocat
    const mailOptions = {
      from: `"Site Web Cabinet" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_RECEIVER,
      subject: `🔔 Nouveau RDV : ${clientName}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; max-width: 600px; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
          <h2 style="color: #a82323; border-bottom: 2px solid #a82323; padding-bottom: 10px;">Nouvelle demande de consultation</h2>
          <p>Vous avez reçu une nouvelle demande de rendez-vous via le formulaire en ligne.</p>
          <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px;">
            <p><strong>Nom du client :</strong> ${clientName}</p>
            <p><strong>Email :</strong> <a href="mailto:${clientEmail}">${clientEmail}</a></p>
            <p><strong>Date demandée :</strong> ${date}</p>
            <p><strong>Heure :</strong> ${time}</p>
            <p><strong>Message :</strong><br /> ${message || "<em>Aucun message fourni</em>"}</p>
          </div>
          <p style="margin-top: 20px; font-size: 12px; color: #888;">Ceci est une notification automatique. Connectez-vous à votre interface MongoDB pour voir l'historique complet.</p>
        </div>
      `
    };

    // 4. Envoi de l'email
    await transporter.sendMail(mailOptions);
    console.log("📧 Email de notification envoyé !");

    // 5. Réponse au Frontend
    res.status(201).json({ success: true, message: "Rendez-vous confirmé" });

  } catch (error) {
    console.error("❌ Erreur lors du processus :", error);
    res.status(500).json({ error: "Erreur interne du serveur lors du traitement." });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Serveur opérationnel sur le port ${PORT}`));