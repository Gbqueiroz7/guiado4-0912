
const pool = require('../config/database.js');

// Model: única camada que conversa com o banco de dados

async function buscarPorCpf(cpf) {
    const [linhas] = await pool.execute(
        'SELECT * FROM usuarios WHERE cpf = ?',
        [cpf]
    );

    return linhas[0];
}

async function buscarPorId(id) {
    const [linhas] = await pool.execute(
        'SELECT id, nome, cpf, criado_em FROM usuarios WHERE id = ?',
        [id]
    );

    return linhas[0];
}

async function listar() {
    const [linhas] = await pool.execute(
        'SELECT id, nome, cpf, criado_em FROM usuarios ORDER BY nome'
    );

    return linhas;
}

async function criar(nome, cpf, senhaHash) {
    const [resultado] = await pool.execute(
        'INSERT INTO usuarios (nome, cpf, senha) VALUES (?, ?, ?)',
        [nome, cpf, senhaHash]
    );

    return resultado.insertId;
}

module.exports = {
    buscarPorCpf,
    buscarPorId,
    listar,
    criar
};
