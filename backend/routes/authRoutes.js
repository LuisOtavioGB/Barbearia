const express = require("express");
const { cadastrar, login } = require("../controllers/authController");
const jwt = require("jsonwebtoken");
const { autenticar } = require("../middlewares/auth");

const router = express.Router();

router.post("/cadastro", cadastrar);
router.post("/login", login);

router.get("/perfil", autenticar, (req, res) => {
  res.json({ message: "Você está logado! ", usuario: req.usuario });
});

module.exports = router;