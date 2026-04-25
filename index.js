const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
app.use(bodyParser.json());

app.use(express.static('public'));

function verificarToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).send('Token requerido');
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, 'secret_key');
        req.userId = decoded.id;
        next();
    } catch (error) {
        res.status(401).send('Token inválido');
    }
}

// 🔌 Conexión a MySQL
const sequelize = new Sequelize('tareas_db', 'root', 'Era4Ameno', {
    host: 'localhost',
    dialect: 'mysql'
});

// 👤 Modelo Usuario
const Usuario = sequelize.define('usuarios', {
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    timestamps: false
});
// 📋 Modelo Tareas
const Tarea = sequelize.define('tareas', {
    title: DataTypes.STRING,
    description: DataTypes.TEXT
}, {
    timestamps: false
});

// 🔗 Relación
Usuario.hasMany(Tarea, { foreignKey: 'user_id' });
Tarea.belongsTo(Usuario, { foreignKey: 'user_id' });

// 🧪 Conectar DB
sequelize.sync()
    .then(() => console.log('Base de datos conectada'))
    .catch(err => console.log(err));


// 🧾 REGISTRO
app.post('/register', async (req, res) => {
    const { email, password } = req.body;

    try {
        // encriptar contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        await Usuario.create({
            email,
            password: hashedPassword
        });

        res.status(201).send('Usuario registrado correctamente');
    } catch (error) {
        console.log(error);
        res.status(400).send('Error al registrar');
    }
});

// 🔐 LOGIN
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await Usuario.findOne({
            where: { email }
        });

        if (!user) {
            return res.status(400).send('Usuario no encontrado');
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return res.status(400).send('Contraseña incorrecta');
        }

        const token = jwt.sign(
            { id: user.id },
            'secret_key'
        );

        res.json({
            message: 'Login exitoso',
            token
        });

    } catch (error) {
        console.log(error);
        res.status(500).send('Error en login');
    }
});

// 📋 CRUD TAREAS

// Crear tarea
app.post('/tasks', verificarToken, async (req, res) => {
    const { title, description } = req.body;

    try {
        const tarea = await Tarea.create({
            user_id: req.userId,
            title,
            description
        });

        res.json(tarea);

    } catch (error) {
        console.log(error);
        res.status(500).send('Error al crear tarea');
    }
});

// Ver tareas
app.get('/api/tareas', verificarToken, async (req, res) => {
    try {
        const tareas = await Tarea.findAll({
            where: {
                user_id: req.userId
            }
        });

        res.json(tareas);

    } catch (error) {
        console.log(error);
        res.status(500).send('Error al obtener tareas');
    }
});

// Actualizar tarea
app.put('/tasks/:id', async (req, res) => {
    const { title, description } = req.body;

    await Tarea.update(
        { title, description },
        { where: { id: req.params.id } }
    );

    res.send('Tarea actualizada');
});

// Eliminar tarea
app.delete('/tasks/:id', async (req, res) => {
    await Tarea.destroy({ where: { id: req.params.id } });
    res.send('Tarea eliminada');
});


// 🚀 Servidor
app.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000');
});