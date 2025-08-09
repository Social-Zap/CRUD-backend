const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Criar DB e tabela
const db = new sqlite3.Database("./banco.db");
db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL
)`);

// CREATE
app.post("/usuarios", (req, res) => {
    const { nome, email, senha } = req.body;
    db.run(
        `INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)`,
        [nome, email, senha],
        function (err) {
            if (err) return res.status(400).json({ error: err.message });
            res.json({ id: this.lastID, nome, email });
        }
    );
});

// READ
app.get("/usuarios", (req, res) => {
    db.all(`SELECT * FROM usuarios`, [], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json(rows);
    });
});

// UPDATE
app.put("/usuarios/:id", (req, res) => {
    const { nome, email, senha } = req.body;
    db.run(
        `UPDATE usuarios SET nome=?, email=?, senha=? WHERE id=?`,
        [nome, email, senha, req.params.id],
        function (err) {
            if (err) return res.status(400).json({ error: err.message });
            res.json({ updated: this.changes });
        }
    );
});

// DELETE
app.delete("/usuarios/:id", (req, res) => {
    db.run(`DELETE FROM usuarios WHERE id=?`, req.params.id, function (err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`API rodando na porta ${PORT}`));
// Fechar DB ao encerrar o servidor
