const mongoose = require("mongoose");

const agendamentoSchema = new mongoose.Schema(
  {
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    data: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    hora: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    servico: { type: String, enum: ["corte", "barba", "ambos"], required: true },
    status: { type: String, enum: ["confirmado", "cancelado"], default: "confirmado" },
    lembreteEnviado: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Só pode existir UM agendamento confirmado por data+hora.
// Se for cancelado, o horário volta a ficar livre.
agendamentoSchema.index(
  { data: 1, hora: 1 },
  { unique: true, partialFilterExpression: { status: "confirmado" } }
);

module.exports = mongoose.model("Agendamento", agendamentoSchema);