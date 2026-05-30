const PedidoModel = require('../models/pedidoModel');
const PDFDocument = require('pdfkit');

const PRECIOS = {              // Lógica de negocio calculo de precios
  Chica: { base: 3990, extra: 500 },
  Mediana: { base: 5990, extra: 800 },
  Grande: { base: 8490, extra: 1200 }
};

function registrarPedido(req, res) {
  const { nombre, cantidad } = req.body;
  const tamano = req.body['tamaño'];

  let ingredientes = req.body.ingredientes || [];
  if (!Array.isArray(ingredientes)) {
    ingredientes = [ingredientes];
  }

  const totalIngredientes = ingredientes.length;
  if (totalIngredientes < 3) {
    const msg = encodeURIComponent('Por favor selecciona al menos 3 ingredientes. — Pizzería Don Node');
    return res.redirect('/?error=' + msg);
  }
  const extras = Math.max(0, totalIngredientes - 3);
  const precios = PRECIOS[tamano];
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

  const filas = pedidos.map((p, i) => `
    <tr>
      <td>${p.nombre}</td>
      <td><span class="badge-tamano badge-${p.tamaño.toLowerCase()}">${p.tamaño}</span></td>
      <td><div class="ing-list">${p.ingredientes}</div></td>
      <td class="text-center">${p.extras > 0 ? `<span class="badge-extra">${p.extras}</span>` : '—'}</td>
      <td>${p.costoExtras > 0 ? '$' + p.costoExtras.toLocaleString('es-CL') : '—'}</td>
      <td>$${p.precioUnitario.toLocaleString('es-CL')}</td>
      <td class="text-center">${p.cantidad}</td>
      <td class="fw-total">$${p.total.toLocaleString('es-CL')}</td>
      <td><a href="/pedidos/boleta/${i}" class="btn-boleta">📄 Boleta</a></td>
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
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: sans-serif; background: #f3f3f0; }

        .navbar { background: #C0392B; padding: 0 1.5rem; height: 52px; display: flex; align-items: center; justify-content: space-between; }
        .navbar-brand { color: #fff; font-size: 17px; font-weight: 500; }
        .navbar-btn { background: transparent; border: 1px solid rgba(255,255,255,0.6); color: #fff; border-radius: 8px; padding: 5px 14px; font-size: 13px; text-decoration: none; }
        .navbar-btn:hover { background: rgba(255,255,255,0.15); color: #fff; }

        .container { max-width: 1100px; margin: 2rem auto; padding: 0 1rem; }
        .page-title { font-size: 22px; font-weight: 500; color: #111; margin-bottom: 1.5rem; }

        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 1.5rem; }
        .stat-card { background: #fff; border: 0.5px solid #e0e0e0; border-radius: 10px; padding: 1rem 1.25rem; }
        .stat-label { font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 4px; }
        .stat-value { font-size: 22px; font-weight: 500; color: #111; }
        .stat-value.rojo { color: #C0392B; }

        .table-card { background: #fff; border: 0.5px solid #e0e0e0; border-radius: 12px; overflow: hidden; }
        table { width: 100%; border-collapse: collapse; font-size: 14px; }
        thead tr { background: #f0f7f0; }
        thead th { padding: 12px 14px; font-weight: 500; color: #444; border-bottom: 0.5px solid #e0e0e0; white-space: nowrap; }
        tbody tr { border-bottom: 0.5px solid #f0f0f0; }
        tbody tr:last-child { border-bottom: none; }
        tbody tr:hover { background: #fafafa; }
        tbody td { padding: 11px 14px; color: #333; vertical-align: middle; }
        tfoot tr { background: #f9f9f9; }
        tfoot td { padding: 12px 14px; border-top: 1px solid #e0e0e0; }

        .badge-tamano { display: inline-block; font-size: 12px; border-radius: 6px; padding: 3px 10px; font-weight: 500; }
        .badge-chica   { background: #e8f5e9; color: #2e7d32; }
        .badge-mediana { background: #fff3e0; color: #e65100; }
        .badge-grande  { background: #fce4ec; color: #c62828; }

        .badge-extra { display: inline-block; background: #fff3e0; color: #e67e22; font-size: 12px; border-radius: 6px; padding: 2px 8px; font-weight: 500; }

        .ing-list { color: #555; font-size: 13px; }
        .fw-total { font-weight: 500; color: #C0392B; }
        .text-center { text-align: center; }

        .btn-boleta { display: inline-block; background: #C0392B; color: #fff; border-radius: 6px; padding: 4px 10px; font-size: 12px; text-decoration: none; }
        .btn-boleta:hover { background: #a93226; color: #fff; }

        .empty { padding: 3rem; text-align: center; color: #999; font-size: 15px; }
        .footer-txt { text-align: center; font-size: 12px; color: #aaa; margin-top: 1.5rem; }
      </style>
    </head>
    <body>

      <nav class="navbar">
        <span class="navbar-brand">🍕 Pizzería Don Node</span>
        <a href="/" class="navbar-btn">Nuevo pedido</a>
      </nav>

      <div class="container">
        <h1 class="page-title">Lista de pedidos</h1>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-label">Total pedidos</div>
            <div class="stat-value">${pedidos.length}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Pizzas vendidas</div>
            <div class="stat-value">${pedidos.reduce((s, p) => s + p.cantidad, 0)}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Pedido más alto</div>
            <div class="stat-value rojo">$${pedidos.length ? Math.max(...pedidos.map(p => p.total)).toLocaleString('es-CL') : 0}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Total acumulado</div>
            <div class="stat-value rojo">$${totalAcumulado.toLocaleString('es-CL')}</div>
          </div>
        </div>

        <div class="table-card">
          ${pedidos.length === 0
      ? `<div class="empty">No hay pedidos registrados aún.</div>`
      : `
            <table>
              <thead>
                <tr>
                  <th>Nombre cliente</th>
                  <th>Tamaño</th>
                  <th>Ingredientes</th>
                  <th class="text-center">Extras</th>
                  <th>Costo extra</th>
                  <th>Precio unitario</th>
                  <th class="text-center">Cantidad</th>
                  <th>Total</th>
                  <th>Boleta</th>
                </tr>
              </thead>
              <tbody>${filas}</tbody>
              <tfoot>
                <tr>
                  <td colspan="8" style="text-align:right; font-weight:500; color:#444;">Total acumulado</td>
                  <td style="font-weight:500; color:#C0392B; font-size:16px;">$${totalAcumulado.toLocaleString('es-CL')}</td>
                </tr>
              </tfoot>
            </table>
            `
    }
        </div>

        <p class="footer-txt">© Tatiana Abarca / Ana Campos</p>
      </div>

    </body>
    </html>
  `);
}

function enviarBoletaPDF(req, res) {
  const pedidos = PedidoModel.obtenerTodas();
  const idx = parseInt(req.params.id);
  const p = pedidos[idx];

  if (!p) {
    return res.status(404).send('Pedido no encontrado');
  }

  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=boleta-${idx + 1}.pdf`);
  doc.pipe(res);

  // Encabezado
  doc.fontSize(22).fillColor('#C0392B').text('Pizzería Don Node', { align: 'center' });
  doc.moveDown(0.3);
  doc.fontSize(11).fillColor('#888').text('Boleta de pedido', { align: 'center' });
  doc.moveDown();
  doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e0e0e0').stroke();
  doc.moveDown();

  // Número de boleta y fecha
  const fecha = new Date().toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const hora = new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
  doc.fontSize(10).fillColor('#aaa').text(`Boleta N° ${idx + 1}   |   ${fecha} ${hora}`, { align: 'right' });
  doc.moveDown();

  // Datos del cliente
  doc.fontSize(11).fillColor('#888').text('DATOS DEL PEDIDO');
  doc.moveDown(0.4);
  doc.fontSize(12).fillColor('#111').text('Cliente:      ', { continued: true }).fillColor('#333').text(p.nombre);
  doc.fillColor('#111').text('Tamaño:      ', { continued: true }).fillColor('#333').text(p.tamaño);
  doc.fillColor('#111').text('Ingredientes:', { continued: true }).fillColor('#333').text('  ' + p.ingredientes);
  doc.fillColor('#111').text('Cantidad:    ', { continued: true }).fillColor('#333').text(String(p.cantidad) + ' pizza(s)');
  doc.moveDown();

  // Desglose
  doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e0e0e0').stroke();
  doc.moveDown();
  doc.fontSize(11).fillColor('#888').text('DESGLOSE DE PRECIOS');
  doc.moveDown(0.4);

  const precioBase = p.precioUnitario - p.costoExtras;
  doc.fontSize(12).fillColor('#333');
  doc.text('Precio base:', { continued: true }).fillColor('#111').text('$' + precioBase.toLocaleString('es-CL'), { align: 'right' });
  doc.fillColor('#333').text(`Ingredientes extra (${p.extras}):`, { continued: true }).fillColor('#111').text('$' + p.costoExtras.toLocaleString('es-CL'), { align: 'right' });
  doc.fillColor('#333').text('Precio unitario:', { continued: true }).fillColor('#111').text('$' + p.precioUnitario.toLocaleString('es-CL'), { align: 'right' });
  doc.fillColor('#333').text('Cantidad:', { continued: true }).fillColor('#111').text('x' + p.cantidad, { align: 'right' });
  doc.moveDown();

  // Total
  doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#C0392B').stroke();
  doc.moveDown(0.5);
  doc.fontSize(16).fillColor('#C0392B');
  doc.text('TOTAL:', { continued: true }).text('$' + p.total.toLocaleString('es-CL'), { align: 'right' });

  // Pie de página
  doc.moveDown(3);
  doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e0e0e0').stroke();
  doc.moveDown(0.5);
  doc.fontSize(10).fillColor('#aaa').text('Gracias por su pedido — Pizzería Don Node', { align: 'center' });
  doc.text('© Tatiana Abarca / Ana Campos', { align: 'center' });

  doc.end();
}

module.exports = { registrarPedido, listarPedidos, enviarBoletaPDF };