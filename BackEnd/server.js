/* ==============================================
    API para Sistema de Etiquetas FAN
   ============================================== */

// 1. librerías
const express = require('express');
const cors = require('cors');
const oracledb = require('oracledb');

// 2. Configuración inicial
const app = express();
const port = 3000; //puerto del API

// 3. Middlewares
app.use(cors()); // Habilita CORS para la conexion con el html de FAN
app.use(express.json()); // para poder mandar JSON al server

/* ==============================================
   CONFIGURACIÓN DE ORACLE
   ============================================== */

const dbConfig = {
    user: "etiquetas",
    password: "harbor",
    connectString: "em01dor1.embraco.com:1521/or1"
};

// Configuración opcional de 'node-oracledb'
oracledb.initOracleClient({ libDir: 'C:\Oracle\instantclient-basic-windows.x64-23.9.0.25.07' });


/* ==============================================
   FUNCION HELPER PARA CONSULTAS
   ============================================== */

async function runQuery(sqlQuery) {
    let connection;
    try {
        connection = await oracledb.getConnection(dbConfig);
        const result = await connection.execute(
            sqlQuery,
            [], 
            { outFormat: oracledb.OBJECT } // Devuelve resultados como objetos
        );
        return result.rows; // Devuelve solo las filas
    } catch (err) {
        console.error("Error ejecutando la consulta Oracle:", err);
        throw err; 
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error("Error cerrando conexión Oracle:", err);
            }
        }
    }
}

/* ==============================================
   ENDPOINTS DE LA API
   ============================================== */

// Endpoint de prueba para ver si el servidor funciona
app.get('/api/test', (req, res) => {
    res.json({ message: 'servidor backend funcionando' });
});

// --- Endpoint para TIPOS ---
app.get('/api/tipos', async (req, res) => {
    // IMPORTANTE: Cambia 'NOMBRE_TABLA_TIPOS' y los nombres de las columnas
    const query = 'SELECT ID_TIPO, NOMBRE_TIPO FROM NOMBRE_TABLA_TIPOS ORDER BY NOMBRE_TIPO';
    
    try {
        const rows = await runQuery(query);
        // Transformamos los datos al formato { value: ..., text: ... }
        // que espera la función 'cargarSelect' del frontend
        const data = rows.map(row => ({
            value: row.ID_TIPO, // La columna que tiene el valor (ej: 'TIPO1')
            text: row.NOMBRE_TIPO  // La columna que tiene el texto (ej: 'Tipo 1')
        }));
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: 'Error al consultar la base de datos de Tipos.' });
    }
});

// --- Endpoint para MATERIALES ---
app.get('/api/materiales', async (req, res) => {
    // IMPORTANTE: Cambia la consulta
    const query = 'SELECT ID_MATERIAL, DESC_MATERIAL FROM NOMBRE_TABLA_MATERIALES';
    
    try {
        const rows = await runQuery(query);
        const data = rows.map(row => ({
            value: row.ID_MATERIAL,
            text: row.DESC_MATERIAL
        }));
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: 'Error al consultar la base de datos de Materiales.' });
    }
});

// --- Endpoint para LINEAS ---
app.get('/api/lineas', async (req, res) => {
    const query = 'SELECT ID_LINEA, NOMBRE_LINEA FROM NOMBRE_TABLA_LINEAS';
    
    try {
        const rows = await runQuery(query);
        const data = rows.map(row => ({
            value: row.ID_LINEA,
            text: row.NOMBRE_LINEA
        }));
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: 'Error al consultar la base de datos de Lineas.' });
    }
});


/* ==============================================
   INICIAR EL SERVIDOR
   ============================================== */
app.listen(port, () => {
    console.log(`Backend corriendo en http://localhost:${port}`);
});