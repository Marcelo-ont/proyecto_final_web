export const clientes = ["Elohim","Raúl","Héctor","Ana","Carla","Estef"];

export const pedidos = ["Pedido 1","Pedido 2","Pedido 3","Pedido 4","Pedido 5","Pedido 6"];

export const productos = ["azul", "negra", "roja"];

// Relación de los pedidos de ejemplo; se sustituirá por los pedidos importados.
export const clientesPorPedido = {
  "Pedido 1": "Elohim",
  "Pedido 2": "Raúl",
  "Pedido 3": "Héctor",
  "Pedido 4": "Ana",
  "Pedido 5": "Carla",
  "Pedido 6": "Estef",
};

export const etiquetasIniciales = [
  { id: 1, pedido: "Pedido 1", cliente: "Elohim", producto: "azul", caja: 1, piezas: 50, fecha: "12/05/2025 12:00" },
  { id: 2, pedido: "Pedido 2", cliente: "Raúl", producto: "negra", caja: 2, piezas: 50, fecha: "12/05/2025 12:00" },
  { id: 3, pedido: "Pedido 2", cliente: "Raúl", producto: "negra", caja: 3, piezas: 50, fecha: "12/05/2025 12:00" },
  { id: 4, pedido: "Pedido 4", cliente: "Ana", producto: "roja", caja: 13, piezas: 50, fecha: "12/05/2025 12:00" },
  { id: 5, pedido: "Pedido 5", cliente: "Carla", producto: "roja", caja: 25, piezas: 50, fecha: "12/05/2025 12:00" },
  { id: 6, pedido: "Pedido 6", cliente: "Estef", producto: "azul", caja: 23, piezas: 50, fecha: "12/05/2025 12:00" },
  { id: 7, pedido: "Pedido 1", cliente: "Elohim", producto: "azul", caja: 2, piezas: 50, fecha: "12/05/2025 13:00" },
  { id: 8, pedido: "Pedido 3", cliente: "Héctor", producto: "negra", caja: 4, piezas: 40, fecha: "12/05/2025 13:00" },
  { id: 9, pedido: "Pedido 3", cliente: "Héctor", producto: "negra", caja: 5, piezas: 40, fecha: "12/05/2025 13:30" },
  { id: 10, pedido: "Pedido 4", cliente: "Ana", producto: "roja", caja: 14, piezas: 50, fecha: "12/05/2025 14:00" },
];
