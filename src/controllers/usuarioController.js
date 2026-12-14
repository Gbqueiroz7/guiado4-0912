
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuarioModel.js');

// Deixa somente os números do CPF
function limparCpf(cpf) {
    return String(cpf || '').replace(/\D/g, '');
}

// Confere os dois dígitos verificadores do CPF
function cpfValido(cpf) {
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    for (let t = 9; t < 11; t++) {
        let soma = 0;

        for (let i = 0; i < t; i++) {
            soma += Number(cpf[i]) * (t + 1 - i);
        }

        const digito = ((soma * 10) % 11) % 10;

        if (digito !== Number(cpf[t])) {
            return false;
        }
    }

    return true;
}

// Cadastro de funcionário
async function cadastrar(req, res) {
    try {
        const { nome, senha } = req.body;
        const cpf = limparCpf(req.body.cpf);

        if (!nome || !cpf || !senha) {
            return res.status(400).json({
                erro: 'Nome, CPF e senha são obrigatórios.'
            });
        }

        if (!cpfValido(cpf)) {
            return res.status(400).json({
                erro: 'CPF inválido.'
            });
        }

        if (senha.length < 6) {
            return res.status(400).json({
                erro: 'A senha deve ter no mínimo 6 caracteres.'
            });
        }

        const existente = await Usuario.buscarPorCpf(cpf);

        if (existente) {
            return res.status(409).json({
                erro: 'CPF já cadastrado.'
            });
        }

        const rounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

        const senhaHash = await bcrypt.hash(senha, rounds);

        const id = await Usuario.criar(nome, cpf, senhaHash);

        return res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso.',
            id
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: 'Erro interno no servidor.'
        });
    }
}

// Login do funcionário
async function login(req, res) {
    try {
        const cpf = limparCpf(req.body.cpf);
        const { senha } = req.body;

        if (!cpf || !senha) {
            return res.status(400).json({
                erro: 'Informe CPF e senha.'
            });
        }

        const usuario = await Usuario.buscarPorCpf(cpf);

        const senhaCorreta = usuario &&
            (await bcrypt.compare(senha, usuario.senha));

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: 'CPF ou senha inválidos.'
            });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                nome: usuario.nome
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1h'
            }
        );

        return res.json({
            mensagem: 'Login realizado com sucesso.',
            token
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: 'Erro interno no servidor.'
        });
    }
}

// Mostrar perfil do funcionário logado
async function perfil(req, res) {
    try {
        const usuario = await Usuario.buscarPorId(req.usuarioId);

        if (!usuario) {
            return res.status(404).json({
                erro: 'Usuário não encontrado.'
            });
        }

        return res.json(usuario);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: 'Erro interno no servidor.'
        });
    }
}

// Listar funcionários
async function listar(req, res) {
    try {
        const usuarios = await Usuario.listar();

        return res.json(usuarios);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            erro: 'Erro interno no servidor.'
        });
    }
}

module.exports = {
    cadastrar,
    login,
    perfil,
    listar,
    cpfValido,
    limparCpf
};
