const express = require("express");
const { criar, listar, remover } = require("../controllers/horarioController");
const { autenticar, apenasAdmin } = require("../middlewares/auth");

const router = express.Router();

router.get("/", autenticar, listar);                    // qualquer usuário logado
router.post("/", autenticar, apenasAdmin, criar);       // só o barbeiro
router.delete("/:id", autenticar, apenasAdmin, remover); // só o barbeiro

module.exports = router;