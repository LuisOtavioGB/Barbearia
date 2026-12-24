const express = require("express");
const { horariosLivres, criar, meus } = require("../controllers/agendamentoController");
const { autenticar } = require("../middlewares/auth");

const router = express.Router();

router.get("/livres", autenticar, horariosLivres);
router.get("/meus", autenticar, meus);
router.post("/", autenticar, criar);

module.exports = router;