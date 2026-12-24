const jwt = require('jsonwebtoken');

function autenticar(req, res, next) {
    // O token vem no cabeçalho: Authorization: Bearer <token>
    const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Token não informado.' });
    }

    const token = cabecalho.split(' ')[1];

    try {
        // Verifica a assinatura e a validade do token
        const dados = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = dados; // { id, papel, iat, exp }
        next();
    } catch (erro) {
        return res.status(401).json({ message: 'Token inválido ou expirado.' });
    }
}

function apenasAdmin(req, res, next) {
    if (req.usuario.papel !== 'admin') {
        return res.status(403).json({ message: 'Acesso restrito ao barbeiro.' });
    }
    next();
}

module.exports = { autenticar, apenasAdmin };