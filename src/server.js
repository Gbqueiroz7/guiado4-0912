
require('dotenv').config();

const express = require('express');

const usuarioRoutes = require('./routes/usuarioRoutes.js');

if (!process.env.JWT_SECRET) {
    console.error('Defina JWT_SECRET no arquivo .env');
    process.exit(1);
}

const app = express();

app.use(express.json());

app.use('/api', usuarioRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
