require("dotenv").config();


const express = require("express");
const cors = require("cors");
const conectarBanco = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const horarioRoutes = require("./routes/horarioRoutes");
const agendamentoRoutes = require("./routes/agendamentoRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Rotas
app.use("/api/auth", authRoutes);
app.use("/api/horarios", horarioRoutes);
app.use("/api/agendamentos", agendamentoRoutes);

app.get("/", (req, res) => {
  res.json({ mensagem: "API da barbearia funcionando!" });
});

const PORT = process.env.PORT || 3000;

conectarBanco().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
});

app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});