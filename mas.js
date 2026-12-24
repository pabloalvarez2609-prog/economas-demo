// Pantallas del menú "Más". Usa los datos y ayudas de index.html.
'use strict';

const MAS = [['articulos','Artículos'],['avisos','Avisos'],['reportes','Reportes'],['analitica','Analítica'],['transferencias','Transferencias'],
  ['etiquetas','Etiquetas'],['balanza','Balanza'],['operadores','Operadores'],['respaldos','Respaldos'],['sincronizacion','Sincronización']];

e.transferencias = [];
e.operadores = [['Administrador','Administrador'],['Encargado','Encargado'],['Vendedor','Vendedor'],['Depósito','Depósito']];
e.respaldos = [['Automático','Hoy 08:00','Verificado']];
e.sincronizado = 'hace 1 min';

// Ventas de ejemplo de días anteriores, para que la analítica tenga qué mostrar. Siempre las mismas.
e.historial = (() => {
  const pesos = [9,2,3,6,3,5,8,7,4,6,2,1], medios = ['Efectivo','Efectivo','Efectivo','Débito','Débito','Crédito','QR','Transferencia'];
  const suma = pesos.reduce((s,p)=>s+p,0);
  let x = 7; const azar = () => (x = (x * 16807) % 2147483647) / 2147483647;
  const elegir = () => { let r = azar() * suma, i = 0; while (r >= pesos[i]) r -= pesos[i++]; return i; };
  return Array.from({length:60}, (_, n) => {
    const items = [...new Set(Array.from({length:1 + Math.floor(azar()*3)}, elegir))].map(i => ({nombre:articulos[i].nombre, cantidad:1 + Math.floor(azar()*3), precio:articulos[i].precio}));
    return {numero:'ej-' + n, medio:medios[Math.floor(azar()*medios.length)], total:items.reduce((s,it)=>s+it.cantidad*it.precio,0), items};
  });
})();

const titulo = (t, s) => `<div><h1>${t}</h1><p class="suave">${s}</p></div>`;
const opciones = () => articulos.map((a,i)=>`<option value="${i}">${esc(a.nombre)}</option>`).join('');
const vence = [['Yogur bebible frutilla 900 g',4,-1],['Leche entera 1 L',18,3],['Pan lactal 500 g',7,2],['Queso cremoso (kg)',2.35,6]];
const enDias = d => new Date(Date.now() + d*864e5).toLocaleDateString('es-AR');

Object.assign(vistas, {
  mas(){
    return titulo('Más','El resto del sistema') + `<div class="tres">${MAS.map(([id,t])=>`<button class="tarjeta" data-ir="${id}"><h2>${t}</h2></button>`).join('')}</div>`;
  },
  articulos(){
    return titulo('Artículos', articulos.length + ' artículos cargados') +
      `<div class="fila"><div class="crece"><label>Descripción</label><input id="nNombre"></div><div style="width:130px"><label>Precio</label><input id="nPrecio" type="number" min="0"></div>
       <div style="width:110px"><label>Stock</label><input id="nStock" type="number" min="0" value="0"></div><button class="primario" data-extra="articulo">Agregar artículo</button></div><p id="error" style="color:var(--rojo)"></p>` +
      tabla(['Código','Código de barras','Descripción','Precio','Stock'], articulos.map(a=>`<tr><td>${a.codigo}</td><td>${a.barras}</td><td><b>${esc(a.nombre)}</b></td><td class="num">${plata(a.precio)}</td><td class="num">${+a.stock.toFixed(3)}</td></tr>`).join(''));
  },
  avisos(){
    return titulo('Avisos','Por vencer, qué comprar y pérdidas') + '<b>Vencimientos</b>' +
      tabla(['Artículo','Cantidad','Vence','Estado'], vence.map(([n,c,d])=>`<tr><td>${n}</td><td class="num">${c}</td><td>${enDias(d)}</td><td><span class="chip ${d<0?'mal':''}">${d<0?'Vencido':'En '+d+' días'}</span></td></tr>`).join('')) +
      '<b>Qué comprar</b>' + tabla(['Artículo','Stock actual','Sugerido'], articulos.filter(a=>a.stock<10).map(a=>`<tr><td>${esc(a.nombre)}</td><td class="num">${+a.stock.toFixed(3)}</td><td class="num">${Math.ceil(30-a.stock)}</td></tr>`).join(''));
  },
  reportes(){
    const hoy = e.ventas.reduce((s,v)=>s+v.total,0);
    return titulo('Reportes','Ventas y stock') + `<div class="tres">
      <div class="tarjeta"><p class="suave">Vendido en esta caja</p><p class="grande">${plata(hoy)}</p></div>
      <div class="tarjeta"><p class="suave">Comprobantes</p><p class="grande">${e.ventas.length}</p></div>
      <div class="tarjeta"><p class="suave">Stock valorizado a precio de venta</p><p class="grande">${plata(articulos.reduce((s,a)=>s+a.precio*a.stock,0))}</p></div></div>` +
      '<div class="fila"><button class="oscuro" data-extra="exportar">Exportar stock a Excel (CSV)</button></div>' +
      tabla(['Artículo','Stock','Valor'], articulos.map(a=>`<tr><td>${esc(a.nombre)}</td><td class="num">${+a.stock.toFixed(3)}</td><td class="num">${plata(a.precio*a.stock)}</td></tr>`).join(''));
  },
  analitica(){
    const ventas = e.historial.concat(e.ventas), porArt = {}, porMedio = {};
    ventas.forEach(v => {
      porMedio[v.medio] = (porMedio[v.medio]||0) + v.total;
      v.items.forEach(it => { const a = porArt[it.nombre] = porArt[it.nombre] || {nombre:it.nombre, cant:0, importe:0}; a.cant += it.cantidad; a.importe += it.cantidad * it.precio; });
    });
    const orden = Object.values(porArt).sort((a,b) => b.cant - a.cant), vendido = ventas.reduce((s,v)=>s+v.total,0);
    const max = orden.length ? orden[0].cant : 1, top = orden[0];
    const barra = (v, m) => `<div style="background:var(--gris);border-radius:6px;height:10px;min-width:120px"><div style="background:var(--amarillo);border-radius:6px;height:10px;width:${Math.round(v/m*100)}%"></div></div>`;
    const maxMedio = Math.max(1, ...Object.values(porMedio));
    return titulo('Analítica','Qué se vende más y cómo se cobra (incluye ventas de ejemplo de días anteriores)') + `<div class="tres">
      <div class="tarjeta"><p class="suave">Artículo más vendido</p><p class="grande" style="font-size:22px">${top?esc(top.nombre):'—'}</p><p class="suave">${top?+top.cant.toFixed(3)+' unidades':''}</p></div>
      <div class="tarjeta"><p class="suave">Vendido</p><p class="grande">${plata(vendido)}</p><p class="suave">${ventas.length} ventas</p></div>
      <div class="tarjeta"><p class="suave">Ticket promedio</p><p class="grande">${plata(ventas.length ? vendido/ventas.length : 0)}</p></div></div>` +
      '<b>Más vendidos</b>' + tabla(['Artículo','Unidades','',' Importe'], orden.slice(0,8).map(a=>`<tr><td><b>${esc(a.nombre)}</b></td><td class="num">${+a.cant.toFixed(3)}</td><td>${barra(a.cant,max)}</td><td class="num">${plata(a.importe)}</td></tr>`).join('')) +
      '<b>Menos movimiento</b>' + tabla(['Artículo','Unidades','Stock actual'], orden.slice(-3).reverse().map(a=>`<tr><td>${esc(a.nombre)}</td><td class="num">${+a.cant.toFixed(3)}</td><td class="num">${+(articulos.find(x=>x.nombre===a.nombre)||{stock:0}).stock.toFixed(3)}</td></tr>`).join('')) +
      '<b>Por medio de pago</b>' + tabla(['Medio','','Total'], Object.entries(porMedio).sort((a,b)=>b[1]-a[1]).map(([m,t])=>`<tr><td>${m}</td><td>${barra(t,maxMedio)}</td><td class="num">${plata(t)}</td></tr>`).join(''));
  },
  transferencias(){
    return titulo('Transferencias','Envíos entre sucursales') +
      `<div class="fila"><div class="crece"><label>Artículo</label><select id="art">${opciones()}</select></div><div style="width:110px"><label>Cantidad</label><input id="cant" type="number" min="1" value="1"></div>
       <div style="width:190px"><label>Destino</label><select id="destino"><option>Sucursal Norte</option><option>Sucursal Centro</option></select></div><button class="oscuro" data-extra="transferir">Enviar</button></div><p id="error" style="color:var(--rojo)"></p>` +
      tabla(['Hora','Artículo','Cantidad','Destino','Estado',''], e.transferencias.map((t,i)=>`<tr><td>${t.hora}</td><td>${esc(t.nombre)}</td><td class="num">${t.cantidad}</td><td>${t.destino}</td><td><span class="chip">${t.estado}</span></td><td>${t.estado==='En tránsito'?`<button data-extra="recibir" data-i="${i}">Marcar recibida</button>`:''}</td></tr>`).join(''));
  },
  etiquetas(){
    return titulo('Etiquetas','Para góndola, en hoja A4') + '<div class="fila"><button class="primario" data-extra="imprimir">Imprimir</button></div>' +
      `<div class="tres">${articulos.map(a=>`<div class="tarjeta" style="text-align:center"><b>${esc(a.nombre)}</b><p class="grande">${plata(a.precio)}</p>
       <div style="height:34px;margin:8px auto 2px;width:150px;background:repeating-linear-gradient(90deg,#111 0 2px,#fff 2px 4px,#111 4px 5px,#fff 5px 8px)"></div><p class="suave">${a.barras}</p></div>`).join('')}</div>`;
  },
  balanza(){
    return titulo('Balanza','Lectura de etiquetas con peso (EAN-13)') +
      `<div class="tarjeta"><div class="fila"><div class="crece"><label>Probar una etiqueta (prefijo 24 + PLU de 5 + gramos de 5 + control)</label><input id="etiqueta" value="2400003012501" maxlength="13"></div><button class="oscuro" data-extra="etiqueta">Probar</button></div><p id="lectura" style="margin-top:12px"></p></div>`;
  },
  operadores(){
    return titulo('Operadores','Usuarios y niveles de permiso') + tabla(['Nombre','Nivel','Estado'], e.operadores.map(([n,v])=>`<tr><td><b>${n}</b></td><td>${v}</td><td><span class="chip">Activo</span></td></tr>`).join(''));
  },
  respaldos(){
    return titulo('Respaldos','Copias de la base, verificadas') + '<div class="fila"><button class="primario" data-extra="respaldar">Hacer respaldo ahora</button></div>' +
      tabla(['Tipo','Cuándo','Estado'], e.respaldos.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td><span class="chip">${r[2]}</span></td></tr>`).join(''));
  },
  sincronizacion(){
    return titulo('Sincronización','Las sucursales comparten datos con el servidor') +
      `<div class="tarjeta"><p><span class="chip">Conectado</span></p><p style="margin:12px 0">Última sincronización: <b>${e.sincronizado}</b></p><button class="primario" data-extra="sincronizar">Sincronizar ahora</button></div>`;
  }
});

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-extra]');
  if (!b) return;
  const accion = b.dataset.extra, fallar = m => { $('#error').textContent = m; };
  if (accion === 'articulo') {
    const nombre = $('#nNombre').value.trim(), precio = Number($('#nPrecio').value);
    if (!nombre || !(precio > 0)) return fallar('Completá la descripción y el precio.');
    const n = articulos.length + 1;
    articulos.push({codigo:String(n).padStart(4,'0'), barras:'779000100' + String(n).padStart(4,'0'), nombre, precio, stock:Number($('#nStock').value)||0});
  } else if (accion === 'transferir') {
    const a = articulos[$('#art').value], c = Number($('#cant').value);
    if (!(c > 0) || c > a.stock) return fallar('No hay stock suficiente.');
    a.stock -= c;
    e.transferencias.unshift({hora:hora(), nombre:a.nombre, cantidad:c, destino:$('#destino').value, estado:'En tránsito'});
  } else if (accion === 'recibir') e.transferencias[b.dataset.i].estado = 'Recibida';
  else if (accion === 'respaldar') e.respaldos.unshift(['Manual','Hoy ' + hora(),'Verificado']);
  else if (accion === 'sincronizar') e.sincronizado = 'recién';
  else if (accion === 'imprimir') return window.print();
  else if (accion === 'etiqueta') {
    const t = $('#etiqueta').value.trim(), a = articulos[Number(t.slice(2,7)) - 1];
    const suma = [...t.slice(0,12)].reduce((s,d,i)=>s + Number(d) * (i % 2 ? 3 : 1), 0);
    const ok = /^24\d{11}$/.test(t) && (10 - suma % 10) % 10 === Number(t[12]);
    const kg = Number(t.slice(7,12)) / 1000;
    $('#lectura').textContent = !ok ? 'La etiqueta no es válida.' : !a ? 'No hay un artículo con ese código.' : `${a.nombre}: ${kg} kg = ${plata(kg * a.precio)}`;
    return;
  } else if (accion === 'exportar') {
    const csv = '﻿Código;Descripción;Precio;Stock\n' + articulos.map(a=>[a.codigo,a.nombre,a.precio,a.stock].join(';')).join('\n');
    const l = document.createElement('a');
    l.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'})); l.download = 'stock.csv'; l.click();
    return;
  }
  dibujar();
});
