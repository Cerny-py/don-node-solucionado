const pedidoModel = require("../models/pedidoModel");

const PRECIOS = {
  Chica: { base: 3990, extra: 500 },
  Mediana: { base: 5990, extra: 800 },
  Grande: { base: 8490, extra: 1200 },
};

function registrarPedido(req, res) {
  const {
    nombre,
    tamano,
    jamon,
    quesoExtra,
    champinones,
    aceitunas,
    cebolla,
    pimenton,
    tocino,
    cantidad,
  } = req.body;
  const ingredientes = [
    jamon ? "Jamón" : "",
    quesoExtra ? "Queso extra" : "",
    champinones ? "Champiñones" : "",
    aceitunas ? "Aceitunas" : "",
    cebolla ? "Cebolla" : "",
    pimenton ? "Pimenton" : "",
    tocino ? "Tocino" : "",
  ].filter((i) => i !== "");

  if (ingredientes.length == 0) {
    return res.send(
      '<p>Debes seleccionar al menos un ingrediente.</p><a href="/"> Volver</a>',
    );
  }

  const cantIngredientes = ingredientes.length;
  const cant = parseInt(cantidad);

  const precio = PRECIOS[tamano];
  const extras = Math.max(0, cantIngredientes - 3);
  const precioUnitario = precio.base + extras * precio.extra;
  const total = precioUnitario * cant;

  const nuevoPedido = {
    nombre,
    tamano,
    ingredientes: ingredientes.join(", "),
    precioUnitario,
    cantidad: cant,
    total,
  };
  pedidoModel.guardar(nuevoPedido);
  res.redirect("/pedidos/lista");
}

function listarPedidos(req, res) {
  const pedidos = pedidoModel.obtenerTodos();
  const filas = pedidos
    .map(
      (p) => `
        <tr>
            <td>${p.nombre}</td>
            <td>${p.tamano}</td>
            <td>${p.ingredientes}</td>
            <td>${p.precioUnitario.toLocaleString()}</td>
            <td>${p.cantidad}</td>
            <td>${p.total.toLocaleString()}</td>
        </tr>
        `,
    )
    .join("");

  const totalAcumulado = pedidos.reduce((acc, p) => acc + p.total, 0);

  res.send(`
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
        <link rel="stylesheet" href="/css/estilos.css">
        <nav class="navbar navbar-dark bg-dark">
            <div class="container">
                <span class="navbar-brand">Pizzeria Don Node</span>
            </div>
        </nav>
        <div class="container mt-4">
            <h1>Lista de pedidos</h1>
            <table class="table table-bordered table-striped">
                <thead class="table-dark">
                    <tr>
                        <th>Nombre</th>
                        <th>Tamaño</th>
                        <th>Ingredientes</th>
                        <th>Precio unitario</th>
                        <th>Cantidad</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>${filas}</tbody>
                <tfoot>
                    <tr>
                        <td colspan="5"><strong>Total acumulado</strong></td>
                        <td><strong>$${totalAcumulado.toLocaleString()}</strong></td>
                    </tr>
                </tfoot>
            </table>
            <a href="/">← Volver al formulario</a>
        </div>
    `);
}

module.exports = { registrarPedido, listarPedidos };
