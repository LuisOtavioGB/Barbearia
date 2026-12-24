const Horario = require("../models/Horario");
const Agendamento = require("../models/Agendamento");

const DATA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// Descobre o dia da semana (0 a 6) de uma data "AAAA-MM-DD"
function diaDaSemana(data) {
  return new Date(`${data}T12:00:00`).getDay();
}

// Junta data + hora em um objeto Date (horário local do servidor)
function juntar(data, hora) {
  return new Date(`${data}T${hora}:00`);
}

// GET /api/agendamentos/livres?data=2026-12-28
async function horariosLivres(req, res) {
  try {
    const { data } = req.query;

    if (!data || !DATA_REGEX.test(data)) {
      return res.status(400).json({ message: "Informe a data no formato AAAA-MM-DD." });
    }

    const padrao = await Horario.find({ diaSemana: diaDaSemana(data) }).sort({ hora: 1 });
    const ocupados = await Agendamento.find({ data, status: "confirmado" });
    const horasOcupadas = ocupados.map((a) => a.hora);

    const agora = new Date();
    const livres = padrao
      .map((h) => h.hora)
      .filter((hora) => !horasOcupadas.includes(hora))
      .filter((hora) => juntar(data, hora) > agora); // tira horários que já passaram

    res.json({ data, livres });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ message: "Erro interno no servidor." });
  }
}

// POST /api/agendamentos
async function criar(req, res) {
  try {
    const { data, hora, servico } = req.body;

    if (!data || !hora || !servico) {
      return res.status(400).json({ message: "Informe data, hora e servico." });
    }
    if (!DATA_REGEX.test(data)) {
      return res.status(400).json({ message: "Data inválida. Use AAAA-MM-DD." });
    }
    if (!["corte", "barba", "ambos"].includes(servico)) {
      return res.status(400).json({ message: "Serviço deve ser corte, barba ou ambos." });
    }

    // A barbearia atende nesse dia e nessa hora?
    const existe = await Horario.findOne({ diaSemana: diaDaSemana(data), hora });
    if (!existe) {
      return res.status(400).json({ message: "A barbearia não atende nesse dia/horário." });
    }

    // Não deixa agendar no passado
    if (juntar(data, hora) <= new Date()) {
      return res.status(400).json({ message: "Esse horário já passou." });
    }

    const agendamento = await Agendamento.create({
      cliente: req.usuario.id, // vem do token, nunca do body
      data,
      hora,
      servico,
    });

    res.status(201).json({ message: "Agendamento confirmado!", agendamento });
  } catch (erro) {
    if (erro.code === 11000) {
      return res.status(409).json({ message: "Esse horário acabou de ser ocupado." });
    }
    if (erro.name === "ValidationError") {
      return res.status(400).json({ message: "Dados inválidos." });
    }
    console.error(erro);
    res.status(500).json({ message: "Erro interno no servidor." });
  }
}

// GET /api/agendamentos/meus
async function meus(req, res) {
  try {
    const lista = await Agendamento.find({ cliente: req.usuario.id }).sort({ data: 1, hora: 1 });
    res.json(lista);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ message: "Erro interno no servidor." });
  }
}

module.exports = { horariosLivres, criar, meus };