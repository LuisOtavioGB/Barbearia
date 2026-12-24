const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const user = require('../models/User');

async function cadastrar(req, res){
    try {
        const {nome, telefone, email, senha} = req.body;

        // 1. Validação Básica
        if(!nome || !telefone || !email || !senha){
            return res.status(400).json({message: 'Todos os campos são obrigatórios.'});
        }
        if(senha.length < 6){
            return res.status(400).json({message: 'A senha deve ter pelo menos 6 caracteres.'});
        }

        // 2. Email já existe?
        const existe = await user.findOne({email});
        if(existe){
            return res.status(400).json({message: 'Email já cadastrado.'});
        }

        // 3. Gera o Hash da senha
        const senhaHash = await bcrypt.hash(senha, 10);

        // 4. Salva o usuário
        const usuario = new user({
            nome,
            telefone,
            email,
            senha: senhaHash
        }); 
        await usuario.save();

        // 5. Responde SEM desvoler a senha
        res.status(201).json({
            message: "Cadastro realizado com sucesso!",
            usuario: {
                id: usuario._id,
                nome: usuario.nome,
                email: usuario.email,
            },
        });
    }catch(erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro interno no servidor. "});
    }
}

async function login(req, res){
    try {
        const {email, senha} = req.body;

        if(!email || !senha){
            return res.status(400).json({message: 'Informe o email e senha'});
        }

        // 1. Busca o usuario pelo email
        const usuario = await user.findOne({email});

        // 2. Compara a senha digitada com o hash salvo
        const senhaConfere = usuario && await bcrypt.compare(senha, usuario.senha);

        // Mesma mensagem para os dois casos, para não revelar se o email existe
        if(!usuario || !senhaConfere){
            return res.status(401).json({message: 'Email ou senha inválidos.'});
        }

        // 3. Gera o token (vale por 1 dia)
        const token = jwt.sign(
            { id: usuario._id, papel: usuario.papel},
            process.env.JWT_SECRET,
            {expiresIn: '1d'}
        );

        res.json({
            message: 'Login realizado com sucesso!',
            token,
            usuario: {
                id: usuario._id,
                nome: usuario.nome,
                email: usuario.email,
                papel: usuario.papel,
            },
        });
    } catch(erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro interno no servidor. "});
    }
    
}


module.exports = { cadastrar, login };