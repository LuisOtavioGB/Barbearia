const mongoose = require("mongoose");

const horarioSchema = new mongoose.Schema(
  {
    diaSemana: { type: Number, required: true, min: 0, max: 6 }, // 0 = domingo ... 6 = sábado
    hora: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/, // formato HH:MM
    },
  },
  { timestamps: true }
);

// Não permite o mesmo horário duas vezes no mesmo dia da semana
horarioSchema.index({ diaSemana: 1, hora: 1 }, { unique: true });

module.exports = mongoose.model("Horario", horarioSchema);