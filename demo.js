// Modo demostración: reemplaza al servidor con datos inventados. Nada sale del navegador.
(function () {
  'use strict';

  function fecha(dias) {
    var d = new Date(); d.setDate(d.getDate() + dias);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function hace(min) { return new Date(Date.now() - min * 60000).toISOString(); }

  var articulos = [
    { Id: 'a1', Descripcion: 'Leche entera 1 L', PrecioMostrador: 1450 },
    { Id: 'a2', Descripcion: 'Yogur bebible frutilla 900 g', PrecioMostrador: 2300 },
    { Id: 'a3', Descripcion: 'Queso cremoso (kg)', PrecioMostrador: 8900 },
    { Id: 'a4', Descripcion: 'Pan lactal 500 g', PrecioMostrador: 2650 },
    { Id: 'a5', Descripcion: 'Gaseosa cola 2,25 L', PrecioMostrador: 3200 },
    { Id: 'a6', Descripcion: 'Yerba mate 1 kg', PrecioMostrador: 4800 },
    { Id: 'a7', Descripcion: 'Fideos secos 500 g', PrecioMostrador: 1100 }
  ];

  var locales = [
    {
      Id: 'l1', Nombre: 'Sucursal Centro', CajaAbierta: true, Desactualizado: false, minutos: 1, Ventas: 87,
      Efectivo: 412350, Digital: 538900, PorMedio: { Efectivo: 412350, 'Débito': 201400, 'Crédito': 98200, QR: 176800, Transferencia: 62500 },
      Anulaciones: 1, ImporteAnulado: 5400, DiferenciaDeCierres: 0, Vencidos: 1, PorVencer: 2, Faltantes: 6,
      ArticulosPorVencer: [
        { ArticuloId: 'a2', Descripcion: 'Yogur bebible frutilla 900 g', Cantidad: 4, Vencimiento: fecha(-1), Dias: -1 },
        { ArticuloId: 'a1', Descripcion: 'Leche entera 1 L', Cantidad: 18, Vencimiento: fecha(3), Dias: 3 },
        { ArticuloId: 'a3', Descripcion: 'Queso cremoso (kg)', Cantidad: 2.35, Vencimiento: fecha(6), Dias: 6 }
      ]
    },
    {
      Id: 'l2', Nombre: 'Sucursal Norte', CajaAbierta: false, Desactualizado: true, minutos: 135, Ventas: 41,
      Efectivo: 198700, Digital: 176250, PorMedio: { Efectivo: 198700, 'Débito': 81250, QR: 95000 },
      Anulaciones: 0, ImporteAnulado: 0, DiferenciaDeCierres: -2300, Vencidos: 0, PorVencer: 1, Faltantes: 3,
      ArticulosPorVencer: [{ ArticuloId: 'a4', Descripcion: 'Pan lactal 500 g', Cantidad: 7, Vencimiento: fecha(2), Dias: 2 }]
    }
  ];

  var avisos = [
    { Id: 'v1', Tipo: 'oferta', Texto: 'Oferta: Yerba mate 1 kg', PrecioOferta: 3990, VigenteHasta: fecha(4), SucursalId: null },
    { Id: 'v2', Tipo: 'aviso', Texto: 'Revisar los lácteos antes de cerrar', VigenteHasta: fecha(1), SucursalId: 'l1' }
  ];

  function responder(datos, estado) {
    return Promise.resolve(new Response(JSON.stringify(datos), { status: estado || 200, headers: { 'Content-Type': 'application/json' } }));
  }

  window.fetch = function (ruta, opciones) {
    var metodo = (opciones && opciones.method) || 'GET';
    var url = new URL(ruta, location.href);
    if (/\/api\/panel\/resumen$/.test(url.pathname)) {
      locales.forEach(function (l) { l.UltimaSincronizacion = hace(l.minutos); });
      return responder({ Rol: 'dueno', Resumen: { Generado: new Date().toISOString(), Sucursales: locales } });
    }
    if (/\/api\/panel\/articulos$/.test(url.pathname)) {
      var q = (url.searchParams.get('q') || '').toLowerCase();
      return responder(articulos.filter(function (a) { return a.Descripcion.toLowerCase().indexOf(q) >= 0; }));
    }
    if (/\/api\/panel\/avisos$/.test(url.pathname)) {
      if (metodo === 'GET') return responder(avisos);
      var c = JSON.parse(opciones.body);
      if (!c.Texto || !c.Texto.trim()) return responder({ error: 'Escribí el texto.' }, 400);
      if (c.Tipo === 2 && (!c.ArticuloId || !(c.PrecioOferta > 0))) return responder({ error: 'Elegí el artículo y el precio de oferta.' }, 400);
      avisos.push({ Id: 'v' + Date.now(), Tipo: c.Tipo === 2 ? 'oferta' : 'aviso', Texto: c.Texto, PrecioOferta: c.PrecioOferta, VigenteHasta: c.VigenteHasta || fecha(3), SucursalId: c.SucursalId });
      return responder({});
    }
    var quitar = url.pathname.match(/\/api\/panel\/avisos\/([^/]+)$/);
    if (quitar && metodo === 'DELETE') {
      avisos = avisos.filter(function (a) { return a.Id !== quitar[1]; });
      return responder({});
    }
    return responder({}, 404);
  };

  // Entra directo, sin pedir clave.
  try { localStorage.setItem('economas.panel.clave', 'demo'); } catch (e) { /* sin almacenamiento */ }
})();
