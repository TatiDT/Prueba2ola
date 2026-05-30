let pedidos = [];

function guardar(pedido) {
  pedidos.push(pedido);
}

function obtenerTodas() {
  return pedidos;
}

module.exports = { guardar, obtenerTodas };