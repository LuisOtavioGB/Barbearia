const mongoose = require("mongoose");
const Horario = require("../models/Horario");

async function criar(req, res) {
  try {
    const { diaSemana, hora } = req.body;

    if (diaSemana === undefined || !hora) {
      return res.status(400).json({ message: "Informe diaSemana e hora." });
    }

    const horario = await Horario.create({ diaSemana, hora });
    res.status(201).json({ message: "Horário cadastrado!", horario });
  } catch (erro) {
    // 11000 = violação do índice único (horário duplicado)
    if (erro.code === 11000) {
      return res.status(409).json({ message: "Esse horário já existe nesse dia." });
    }
    if (erro.name === "ValidationError") {
      return res.status(400).json({ message: "Dia (0 a 6) ou hora (HH:MM) inválidos." });
    }
    console.error(erro);
    res.status(500).json({ message: "Erro interno no servidor." });
  }
}

async function listar(req, res) {
  try {
    const horarios = await Horario.find().sort({ diaSemana: 1, hora: 1 });
    res.json(horarios);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ message: "Erro interno no servidor." });
  }
}

async function remover(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "ID inválido." });
    }

    const removido = await Horario.findByIdAndDelete(id);
    if (!removido) {
      return res.status(404).json({ message: "Horário não encontrado." });
    }

    res.json({ message: "Horário removido." });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ message: "Erro interno no servidor." });
  }
}

module.exports = { criar, listar, remover };