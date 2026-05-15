let pedidos = [];

const PRECIOS = {
  Chica:   { base: 3990, extra: 500  },
  Mediana: { base: 5990, extra: 800  },
  Grande:  { base: 8490, extra: 1200 }
};

function guardar(pedido) {
  pedidos.push(pedido);
}

function obtenerTodas() {
  return pedidos;
}

module.exports = { guardar, obtenerTodas, PRECIOS };