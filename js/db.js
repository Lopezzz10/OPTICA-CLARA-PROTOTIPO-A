/* Persistence and domain rules. No server or real authentication. */
(function (root) {
  'use strict';
  const TABLES = ['usuarios', 'pacientes', 'citas', 'recetas', 'productos', 'proveedores', 'movimientos', 'pedidos', 'auditoria'];
  const ROLES = {
    Administrador: ['dashboard', 'pacientes', 'citas', 'recetas', 'inventario', 'pedidos', 'proveedores', 'usuarios', 'reportes', 'configuracion'],
    Optometrista: ['dashboard', 'pacientes', 'citas', 'recetas', 'inventario'],
    Vendedor: ['dashboard', 'pacientes', 'pedidos', 'inventario'],
    Inventario: ['dashboard', 'inventario', 'proveedores']
  };
  const MODULE_TABLE = { pacientes: 'pacientes', citas: 'citas', recetas: 'recetas', inventario: 'productos', proveedores: 'proveedores', pedidos: 'pedidos', usuarios: 'usuarios', configuracion: 'configuracion' };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const uid = () => root.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const hash = value => root.btoa(unescape(encodeURIComponent(`demo:${value}`)));
  const clone = value => JSON.parse(JSON.stringify(value));
  // [NUEVO] Cédula ecuatoriana: 10 dígitos, provincia 01-24 (o 30), tercer dígito < 6 y dígito verificador por módulo 10
  function cedulaValida(cedula) {
    if (!/^\d{10}$/.test(cedula)) return false;
    const province = Number(cedula.slice(0, 2));
    if (!((province >= 1 && province <= 24) || province === 30) || Number(cedula[2]) >= 6) return false;
    const sum = [...cedula.slice(0, 9)].reduce((n, d, i) => { const v = Number(d) * (i % 2 === 0 ? 2 : 1); return n + (v > 9 ? v - 9 : v); }, 0);
    return (10 - (sum % 10)) % 10 === Number(cedula[9]);
  }
  function seed() {
    const date = today();
    const usuarios = [
      { id: 'u1', nombre: 'Ana Martínez', email: 'admin@optica.demo', username: 'admin', rol: 'Administrador', activo: true, password: hash('Demo1234') },
      { id: 'u2', nombre: 'Daniel Ruiz', email: 'doctor@optica.demo', username: 'doctor', rol: 'Optometrista', activo: true, password: hash('Demo1234') },
      { id: 'u3', nombre: 'Lucía Torres', email: 'ventas@optica.demo', username: 'ventas', rol: 'Vendedor', activo: true, password: hash('Demo1234') },
      { id: 'u4', nombre: 'Carlos Vega', email: 'stock@optica.demo', username: 'stock', rol: 'Inventario', activo: true, password: hash('Demo1234') }
    ];
    const pacientes = [
      ['p1', 'Sofía', 'Ramírez', '1002345674', '1992-04-12', '0991234567', 'sofia@example.test', 'Control anual.'],
      ['p2', 'Mateo', 'García', '1002345682', '1985-09-23', '0992345678', 'mateo@example.test', 'Usa lentes de contacto.'],
      ['p3', 'Valentina', 'López', '1002345690', '1998-02-06', '0993456789', 'valentina@example.test', 'Primera consulta.'],
      ['p4', 'Sebastián', 'Mendoza', '1002345708', '1978-11-17', '0994567890', 'sebastian@example.test', 'Control de presbicia.'],
      ['p5', 'Camila', 'Ortiz', '1002345716', '2000-07-01', '0995678901', 'camila@example.test', ''],
      ['p6', 'Nicolás', 'Morales', '1002345724', '1990-03-28', '0996789012', 'nicolas@example.test', '']
    ].map(([id, nombre, apellidos, documento, nacimiento, telefono, email, observaciones]) => ({ id, nombre, apellidos, documento, nacimiento, telefono, email, direccion: '', observaciones, creado: `${date}T08:00:00` }));
    const productos = [
      { id: 'pr1', sku: 'MON-001', nombre: 'Montura Aura', tipo: 'Monturas', marca: 'Clara Collection', modelo: 'Olive 52', descripcion: 'Acetato verde oliva, talla 52.', compra: 35, precio: 89, stock: 3, minimo: 5, proveedor: 's1', activo: true },
      { id: 'pr2', sku: 'MON-002', nombre: 'Montura Siena', tipo: 'Monturas', marca: 'Clara Collection', modelo: 'Havana 50', descripcion: 'Acetato clásico.', compra: 42, precio: 110, stock: 12, minimo: 4, proveedor: 's1', activo: true },
      { id: 'pr3', sku: 'LEN-001', nombre: 'Lente antirreflejo 1.56', tipo: 'Lentes', marca: 'VisionCare', modelo: 'AR 1.56', descripcion: 'Lente monofocal.', compra: 18, precio: 45, stock: 4, minimo: 8, proveedor: 's2', activo: true },
      { id: 'pr4', sku: 'ACC-001', nombre: 'Solución multipropósito', tipo: 'Accesorios', marca: 'ClearPlus', modelo: '120 ml', descripcion: 'Cuidado de lentes de contacto.', compra: 5, precio: 12, stock: 2, minimo: 5, proveedor: 's2', activo: true },
      { id: 'pr5', sku: 'LEN-002', nombre: 'Lente progresivo digital', tipo: 'Lentes', marca: 'VisionCare', modelo: 'Digital HD', descripcion: 'Progresivo de alta definición.', compra: 75, precio: 180, stock: 18, minimo: 5, proveedor: 's2', activo: true },
      { id: 'pr6', sku: 'ACC-002', nombre: 'Estuche rígido', tipo: 'Accesorios', marca: 'Clara Collection', modelo: 'Essential', descripcion: 'Estuche protector.', compra: 3, precio: 9, stock: 24, minimo: 6, proveedor: 's1', activo: true }
    ];
    const recetas = [{ id: 'r1', paciente: 'p1', optometrista: 'u2', fecha: date, od: { esfera: -1.5, cilindro: -0.5, eje: 90, adicion: 0, dp: 31 }, oi: { esfera: -1.25, cilindro: -0.5, eje: 85, adicion: 0, dp: 31 }, observaciones: 'Uso permanente.' }];
    const citas = [
      { id: 'c1', paciente: 'p1', fecha: `${date}T09:00`, motivo: 'Examen visual', optometrista: 'u2', estado: 'Atendida' },
      { id: 'c2', paciente: 'p2', fecha: `${date}T10:30`, motivo: 'Control de lentes de contacto', optometrista: 'u2', estado: 'Pendiente' },
      { id: 'c3', paciente: 'p3', fecha: `${date}T11:15`, motivo: 'Primera consulta', optometrista: 'u2', estado: 'Pendiente' },
      { id: 'c4', paciente: 'p4', fecha: `${date}T14:00`, motivo: 'Examen visual', optometrista: 'u2', estado: 'Pendiente' }
    ];
    const pedidos = [
      { id: 'o1', numero: 'PED-0001', paciente: 'p1', receta: 'r1', fecha: `${date}T08:45:00`, estado: 'En proceso', confirmado: true, items: [{ producto: 'pr2', nombre: 'Montura Siena', cantidad: 1, precio: 110 }, { producto: 'pr3', nombre: 'Lente antirreflejo 1.56', cantidad: 2, precio: 45 }], total: 200 },
      { id: 'o2', numero: 'PED-0002', paciente: 'p2', receta: '', fecha: `${date}T09:15:00`, estado: 'Listo', confirmado: true, items: [{ producto: 'pr5', nombre: 'Lente progresivo digital', cantidad: 2, precio: 180 }], total: 360 },
      { id: 'o3', numero: 'PED-0003', paciente: 'p5', receta: '', fecha: `${date}T10:00:00`, estado: 'Pendiente', confirmado: false, items: [{ producto: 'pr1', nombre: 'Montura Aura', cantidad: 1, precio: 89 }], total: 89 }
    ];
    const movimientos = pedidos.filter(o => o.confirmado).flatMap(o => o.items.map(item => ({ id: uid(), producto: item.producto, tipo: 'Salida', cantidad: item.cantidad, motivo: 'Pedido demo confirmado', referencia: o.numero, usuario: 'Ana Martínez', fecha: o.fecha })));
    // Demo stocks above are the balances AFTER the seeded confirmed orders.
    return {
      version: 1, usuarios, pacientes, productos, recetas, citas, pedidos, movimientos,
      proveedores: [{ id: 's1', nombre: 'Óptica Distribuciones', contacto: 'María Pérez', telefono: '0991112233', email: 'distribuciones@example.test', direccion: '' }, { id: 's2', nombre: 'VisionCare Ecuador', contacto: 'Luis Soto', telefono: '0992223344', email: 'visioncare@example.test', direccion: '' }],
      auditoria: [{ id: uid(), usuario: 'Sistema', accion: 'Datos de demostración inicializados', fecha: new Date().toISOString() }],
      configuracion: { nombre: 'Óptica Clara', email: '', telefono: '', direccion: '', moneda: 'USD' }
    };
  }
  function validate(db) {
    if (!db || db.version !== 1 || !db.configuracion || TABLES.some(t => !Array.isArray(db[t]))) throw new Error('Los datos locales están dañados. Exporta la copia y restablece los datos desde Configuración.');
    for (const t of TABLES) if (db[t].some(r => !r || typeof r !== 'object' || typeof r.id !== 'string')) throw new Error(`Datos inválidos en ${t}.`);
    if (db.usuarios.some(u => !ROLES[u.rol] || typeof u.activo !== 'boolean') || db.productos.some(p => !Number.isFinite(p.stock) || p.stock < 0)) throw new Error('Los datos locales contienen valores inválidos.');
    return db;
  }
  function read() {
    let text;
    try { text = root.localStorage.getItem('db_optica'); } catch { throw new Error('El navegador bloqueó el almacenamiento local. Habilítalo para continuar.'); }
    if (!text) { const initial = seed(); write(initial); return initial; }
    try { return validate(JSON.parse(text)); } catch (e) { throw new Error(`No se pudo leer la información: ${e.message}`); }
  }
  function write(db) {
    validate(db);
    const keys = ['db_optica', ...TABLES.map(t => `db_${t}`), 'db_configuracion'];
    const values = [JSON.stringify(db), ...TABLES.map(t => JSON.stringify(db[t])), JSON.stringify(db.configuracion)];
    const previous = keys.map(k => root.localStorage.getItem(k));
    try { keys.forEach((k, i) => root.localStorage.setItem(k, values[i])); }
    catch { keys.forEach((k, i) => { try { if (previous[i] === null) root.localStorage.removeItem(k); else root.localStorage.setItem(k, previous[i]); } catch { /* Canonical snapshot remains the last successful value where possible. */ } }); throw new Error('No se pudo guardar: almacenamiento lleno o bloqueado. No cierres esta ventana; libera espacio e inténtalo de nuevo.'); }
  }
  function session() {
    try { const raw = root.sessionStorage.getItem('optica_session'); if (!raw) return null; const stored = JSON.parse(raw); const user = read().usuarios.find(u => u.id === stored.id && u.activo); if (!user) { root.sessionStorage.removeItem('optica_session'); return null; } const { password, ...safe } = user; return safe; }
    catch { return null; }
  }
  function login(identifier, password) {
    const user = read().usuarios.find(u => u.activo && (u.email.toLowerCase() === identifier.trim().toLowerCase() || u.username?.toLowerCase() === identifier.trim().toLowerCase()) && u.password === hash(password));
    if (!user) throw new Error('Usuario o contraseña incorrectos, o cuenta inactiva.');
    const { password: ignored, ...safe } = user;
    try { root.sessionStorage.setItem('optica_session', JSON.stringify(safe)); } catch { throw new Error('No se puede iniciar sesión: SessionStorage está bloqueado.'); }
    audit('Inicio de sesión', safe.nombre); return safe;
  }
  function logout() { const user = session(); if (user) audit('Cierre de sesión', user.nombre); root.sessionStorage.removeItem('optica_session'); }
  function can(module, edit = false, user = session()) {
    if (!user || !ROLES[user.rol]?.includes(module)) return false;
    if (edit && module === 'inventario' && !['Administrador', 'Inventario'].includes(user.rol)) return false;
    return true;
  }
  function requireAccess(module, edit = false) { const user = session(); if (!can(module, edit, user)) throw new Error('No tienes permiso para realizar esta acción.'); return user; }
  function audit(action, name) { const db = read(); db.auditoria.unshift({ id: uid(), usuario: name || session()?.nombre || 'Sistema', accion: action, fecha: new Date().toISOString() }); write(db); }
  function transact(module, callback) { const user = requireAccess(module, true); const db = read(); const result = callback(db, user); db.auditoria.unshift({ id: uid(), usuario: user.nombre, accion: result?.action || `Actualización de ${module}`, fecha: new Date().toISOString() }); write(db); return result; }
  function save(module, row) {
    return transact(module, (db, user) => {
      const table = MODULE_TABLE[module]; if (!table || !Array.isArray(db[table]) || module === 'pedidos') throw new Error('Operación inválida.');
      const saved = clone(row); saved.id = row.id || uid();
      if (module === 'usuarios') {
        if (!ROLES[saved.rol]) throw new Error('Rol inválido.');
        if (db.usuarios.some(u => u.id !== saved.id && (u.email.toLowerCase() === saved.email.toLowerCase() || u.username.toLowerCase() === saved.username.toLowerCase()))) throw new Error('El email o usuario ya existe.');
        const old = db.usuarios.find(u => u.id === saved.id);
        if (!old && !saved.password) throw new Error('La contraseña es obligatoria.');
        saved.password = saved.password ? hash(saved.password) : old.password;
        if (saved.id === user.id && (!saved.activo || saved.rol !== 'Administrador')) throw new Error('No puedes desactivar tu cuenta ni cambiar tu propio rol.');
        if (old?.rol === 'Administrador' && old.activo && (saved.rol !== 'Administrador' || !saved.activo) && db.usuarios.filter(u => u.rol === 'Administrador' && u.activo).length <= 1) throw new Error('Debe quedar al menos un administrador activo.');
      }
      if (module === 'pacientes' && !cedulaValida(saved.documento)) throw new Error('Cédula ecuatoriana inválida. Revisa los 10 dígitos.');   // [NUEVO]
      if (module === 'pacientes' && db.pacientes.some(p => p.id !== saved.id && p.documento === saved.documento)) throw new Error('Este documento ya está registrado.');
      if (module === 'inventario') {
        if (db.productos.some(p => p.id !== saved.id && p.sku.toLowerCase() === saved.sku.toLowerCase())) throw new Error('El SKU ya existe.');
        if (![saved.stock, saved.minimo, saved.compra, saved.precio].every(n => Number.isFinite(n) && n >= 0) || !Number.isInteger(saved.stock) || !Number.isInteger(saved.minimo)) throw new Error('Stock y precios deben ser positivos; el stock debe ser entero.');
        const old = db.productos.find(p => p.id === saved.id);
        const diff = saved.stock - (old?.stock || 0);
        if (diff) db.movimientos.unshift({ id: uid(), producto: saved.id, tipo: old ? 'Ajuste' : 'Entrada', cantidad: Math.abs(diff), diferencia: diff, motivo: old ? 'Ajuste desde ficha de producto' : 'Stock inicial', referencia: saved.sku, usuario: user.nombre, fecha: new Date().toISOString() });
      }
      if (['citas', 'recetas'].includes(module)) {
        if (!db.pacientes.some(p => p.id === saved.paciente)) throw new Error('Selecciona un paciente válido.');
        if (!db.usuarios.some(u => u.id === saved.optometrista && u.activo && u.rol === 'Optometrista')) throw new Error('Selecciona un optometrista activo.');
      }
      const index = db[table].findIndex(r => r.id === saved.id);
      if (index < 0) db[table].unshift(saved); else db[table][index] = saved;
      return { row: saved, action: `${index < 0 ? 'Creación' : 'Edición'} de ${module}: ${saved.nombre || saved.id}` };
    });
  }
  function remove(module, id) {
    return transact(module, (db, user) => {
      const table = MODULE_TABLE[module]; const row = db[table]?.find(r => r.id === id); if (!row) throw new Error('Registro no encontrado.');
      if (module === 'usuarios' && (id === user.id || db.citas.some(r => r.optometrista === id) || db.recetas.some(r => r.optometrista === id))) throw new Error('No puedes eliminar tu cuenta ni un usuario con consultas asociadas. Puedes desactivar otras cuentas.');
      if (module === 'usuarios' && row.rol === 'Administrador' && row.activo && db.usuarios.filter(u => u.rol === 'Administrador' && u.activo).length <= 1) throw new Error('Debe quedar al menos un administrador activo.');
      if (module === 'pacientes' && ['citas', 'recetas', 'pedidos'].some(t => db[t].some(r => r.paciente === id))) throw new Error('El paciente tiene historial asociado y no puede eliminarse.');
      if (module === 'recetas' && db.pedidos.some(o => o.receta === id)) throw new Error('La receta está asociada a un pedido.');
      if (module === 'proveedores' && db.productos.some(p => p.proveedor === id)) throw new Error('El proveedor tiene productos asociados.');
      if (module === 'inventario' && (db.pedidos.some(o => o.items.some(i => i.producto === id)) || db.movimientos.some(m => m.producto === id))) throw new Error('El producto tiene movimientos o pedidos asociados. Puedes desactivarlo.');
      if (module === 'pedidos' && row.confirmado) throw new Error('Un pedido confirmado no se elimina; cancélalo para devolver el stock.');
      db[table] = db[table].filter(r => r.id !== id); return { action: `Eliminación de ${module}: ${row.nombre || row.id}` };
    });
  }
  function saveOrder(row) {
    return transact('pedidos', db => {
      const old = db.pedidos.find(o => o.id === row.id);
      if (old?.confirmado || old?.estado === 'Cancelado') throw new Error('Este pedido no permite editar sus productos.');
      if (!db.pacientes.some(p => p.id === row.paciente)) throw new Error('Selecciona un paciente.');
      if (row.receta && !db.recetas.some(r => r.id === row.receta && r.paciente === row.paciente)) throw new Error('La receta no pertenece al paciente.');
      if (!row.items?.length) throw new Error('Agrega al menos un producto.');
      const quantities = new Map();
      for (const item of row.items) { if (!Number.isInteger(item.cantidad) || item.cantidad <= 0) throw new Error('La cantidad debe ser un entero mayor que cero.'); quantities.set(item.producto, (quantities.get(item.producto) || 0) + item.cantidad); }
      const items = [...quantities].map(([id, cantidad]) => { const p = db.productos.find(p => p.id === id && p.activo); if (!p) throw new Error('Producto no disponible.'); if (cantidad > p.stock) throw new Error(`Stock insuficiente de ${p.nombre}.`); return { producto: id, nombre: p.nombre, cantidad, precio: p.precio }; });
      const maxNumber = Math.max(0, ...db.pedidos.map(o => Number(o.numero?.split('-')[1]) || 0));
      const order = { id: old?.id || uid(), numero: old?.numero || `PED-${String(maxNumber + 1).padStart(4, '0')}`, paciente: row.paciente, receta: row.receta || '', fecha: old?.fecha || new Date().toISOString(), estado: 'Pendiente', confirmado: false, items, total: Math.round(items.reduce((sum, i) => sum + i.cantidad * i.precio, 0) * 100) / 100 };
      if (old) db.pedidos[db.pedidos.indexOf(old)] = order; else db.pedidos.unshift(order);
      return { row: order, action: `${old ? 'Edición' : 'Creación'} de pedido ${order.numero}` };
    });
  }
  function confirmOrder(id) {
    return transact('pedidos', (db, user) => {
      const order = db.pedidos.find(o => o.id === id);
      if (!order || order.confirmado || order.estado !== 'Pendiente') throw new Error('El pedido ya está confirmado o no está pendiente.');
      for (const item of order.items) { const p = db.productos.find(p => p.id === item.producto && p.activo); if (!p || p.stock < item.cantidad) throw new Error(`Stock insuficiente de ${item.nombre}.`); }
      for (const item of order.items) { const p = db.productos.find(p => p.id === item.producto); p.stock -= item.cantidad; db.movimientos.unshift({ id: uid(), producto: p.id, tipo: 'Salida', cantidad: item.cantidad, motivo: 'Confirmación de pedido', referencia: order.numero, usuario: user.nombre, fecha: new Date().toISOString() }); }
      order.confirmado = true; order.estado = 'En proceso'; return { action: `Confirmación de pedido ${order.numero}` };
    });
  }
  function orderStatus(id, status) {
    return transact('pedidos', (db, user) => {
      const order = db.pedidos.find(o => o.id === id);
      const allowed = { Pendiente: ['Cancelado'], 'En proceso': ['Listo', 'Cancelado'], Listo: ['Entregado', 'Cancelado'], Entregado: [], Cancelado: [] };
      if (!order || !allowed[order.estado]?.includes(status)) throw new Error('Cambio de estado no permitido.');
      if (status === 'Cancelado' && order.confirmado) for (const item of order.items) { const p = db.productos.find(p => p.id === item.producto); if (!p) throw new Error('No se puede devolver un producto eliminado.'); p.stock += item.cantidad; db.movimientos.unshift({ id: uid(), producto: p.id, tipo: 'Entrada', cantidad: item.cantidad, motivo: 'Cancelación de pedido', referencia: order.numero, usuario: user.nombre, fecha: new Date().toISOString() }); }
      order.estado = status; return { action: `Pedido ${order.numero}: ${status}` };
    });
  }
  function movement(row) {
    return transact('inventario', (db, user) => {
      const p = db.productos.find(p => p.id === row.producto); if (!p) throw new Error('Selecciona un producto válido.');
      const quantity = Number(row.cantidad); if (!Number.isInteger(quantity) || quantity < 0 || (row.tipo !== 'Ajuste' && quantity === 0)) throw new Error('Cantidad inválida.');
      if (!['Entrada', 'Salida', 'Ajuste'].includes(row.tipo) || !row.motivo?.trim()) throw new Error('Tipo y motivo son obligatorios.');
      const next = row.tipo === 'Entrada' ? p.stock + quantity : row.tipo === 'Salida' ? p.stock - quantity : quantity;
      if (next < 0) throw new Error('Stock insuficiente.');
      db.movimientos.unshift({ ...row, id: uid(), cantidad: quantity, diferencia: next - p.stock, usuario: user.nombre, fecha: new Date().toISOString() }); p.stock = next;
      return { action: `${row.tipo} de inventario: ${p.nombre}` };
    });
  }
  root.OpticaDB = { cedulaValida, TABLES, ROLES, today, uid, hash, seed, read, write, session, login, logout, can, save, remove, saveOrder, confirmOrder, orderStatus, movement, transact, audit };
})(typeof window !== 'undefined' ? window : globalThis);
