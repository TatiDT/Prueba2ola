const PedidoModel = require('../models/pedidoModel');

function registrarPedido(req, res) {
  const { nombre, cantidad } = req.body;
  const tamano = req.body['tamaño'];

  let ingredientes = req.body.ingredientes || [];
  if (!Array.isArray(ingredientes)) {
    ingredientes = [ingredientes];
  }

  const totalIngredientes = ingredientes.length;
  const extras = Math.max(0, totalIngredientes - 3);
  const precios = PedidoModel.PRECIOS[tamano];
  const precioUnitario = precios.base + (extras * precios.extra);
  const total = precioUnitario * Number(cantidad);

  const nuevoPedido = {
    nombre,
    tamaño: tamano,
    ingredientes: ingredientes.join(', '),
    extras,                       
    costoExtras: extras * precios.extra, 
    precioUnitario,
    cantidad: Number(cantidad),
    total
};

  PedidoModel.guardar(nuevoPedido);
  res.redirect('/pedidos/lista');
}


function listarPedidos(req, res) {
  const pedidos = PedidoModel.obtenerTodas();

  const totalAcumulado = pedidos.reduce((sum, p) => sum + p.total, 0);

  const filas = pedidos.map(p => `
    <tr>
        <td>${p.nombre}</td>
        <td>${p.tamaño}</td>
        <td>${p.ingredientes}</td>
        <td>${p.extras}</td>
        <td>$${p.costoExtras.toLocaleString()}</td>
        <td>$${p.precioUnitario.toLocaleString()}</td>
        <td>${p.cantidad}</td>
        <td>$${p.total.toLocaleString()}</td>
    </tr>
`).join('');

  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Lista de Pedidos - Don Node</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    </head>
    <body>

      <!-- NAVBAR -->
      <nav class="navbar navbar-dark bg-danger">
        <div class="container">
          <span class="navbar-brand fw-bold fs-4"> Pizzería Don Node</span>
          <a href="/" class="btn btn-outline-light btn-sm">Nuevo pedido</a>
        </div>
      </nav>

      <div class="container mt-4">
        <h2 class="mb-4">Lista de Pedidos</h2>

        ${pedidos.length === 0
          ? '<div class="alert alert-info">No hay pedidos registrados aún.</div>'
          : `
          <div class="table-responsive">
            <table class="table table-bordered table-striped table-hover align-middle">
              <thead class="table-success">
                <tr>
                  <th>Nombre Cliente</th>
                  <th>Tamaño Pizza</th>
                  <th>Ingredientes</th>
                  <th>extras</th>
                  <th>Costo extra</th>
                  <th>precio unitario</th>
                  <th>Cantidad pizzas</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${filas}
              </tbody>
              <tfoot class="table-secondary">
                <tr>
                  <td colspan="5" class="text-end fw-bold">Total acumulado:</td>
                  <td class="fw-bold text-danger fs-5">$${totalAcumulado.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          `
        }
      </div>

      <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    </body>
    </html>
  `);
}


module.exports = { registrarPedido, listarPedidos };


