const express = require('express');
const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/pedidos', require('./src/routes/pedidoRoutes'));
app.use(express.static('public'));

app.listen(port, () => {
    console.log(`Servidor corriendo`);
});