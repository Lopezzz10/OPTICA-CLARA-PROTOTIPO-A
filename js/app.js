(function () {
    'use strict';
    const DB = window.OpticaDB;
    const $ = (s, base = document) => base.querySelector(s); const $$ = (s, base = document) => [...base.querySelectorAll(s)];
    const app = $('#app'); const modal = $('#modal');
    const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const money = n => new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' }).format(Number(n) || 0);
    const dateLabel = (value, time = false) => { if (!value) return '—'; const d = new Date(value.length === 10 ? value + 'T12:00' : value); return isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}) }); };
    const icons = {
        glasses: '<circle cx="6.5" cy="14" r="4.5"/><circle cx="17.5" cy="14" r="4.5"/><path d="M11 14c0-3 2-3 2 0M2 14l2-8h3m15 8-2-8h-3"/>',
        dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
        pacientes: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
        citas: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18m-13 4h2m4 0h2"/>',
        recetas: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8m-8 4h6"/>',
        inventario: '<path d="m21 8-9 5-9-5m9 5v9M3 7l9-5 9 5v10l-9 5-9-5zM7.5 4.5l9 5"/>',
        pedidos: '<path d="M6 6h15l-2 10H8L5 3H2"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
        proveedores: '<path d="M1 3h14v13H1zm14 5h4l3 4v4h-7"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/>',
        usuarios: '<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
        reportes: '<path d="M3 3v18h18M7 16v-5m5 5V7m5 9v-8"/>',
        configuracion: '<path d="m9 3-1 3-3 1-2 4 2 2v4l4 2 3-1 3 1 4-2v-4l2-2-2-4-3-1-1-3z"/><circle cx="12" cy="12" r="3"/>',
        search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
        plus: '<path d="M12 5v14M5 12h14"/>', arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>', chevron: '<path d="m9 5 7 7-7 7"/>', left: '<path d="m15 5-7 7 7 7"/>',
        bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-11 12h4"/>', logout: '<path d="M9 21H3V3h6m5 5 5 4-5 4m-8-4h13"/>', close: '<path d="m6 6 12 12M6 18 18 6"/>',
        edit: '<path d="m16 3 5 5-11 11-6 1 1-6zM14 5l5 5"/>', trash: '<path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
        check: '<path d="m5 12 4 4L19 6"/>', alert: '<path d="m12 3 10 18H2zM12 9v4m0 4h.01"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>', print: '<path d="M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6z"/>', menu: '<path d="M3 6h18M3 12h18M3 18h18"/>', shield: '<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6zM8 12l3 3 5-6"/>', movement: '<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>', dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'
    };
    const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.glasses}</svg>`;
    const btn = (label, action, name = '', primary = false, extra = '') => `<button class="btn ${primary ? 'btn-primary' : ''}" type="button" data-action="${esc(action)}" ${extra}>${name ? icon(name) : ''}${esc(label)}</button>`;
    const ibtn = (label, action, name, extra = '') => `<button type="button" class="icon-btn" title="${esc(label)}" aria-label="${esc(label)}" data-action="${esc(action)}" ${extra}>${icon(name)}</button>`;
    const badge = status => { const kind = ['Atendida', 'Listo', 'Entregado', 'Activo'].includes(status) ? 'success' : ['En proceso'].includes(status) ? 'info' : ['Cancelado', 'Cancelada', 'Stock bajo', 'Inactivo'].includes(status) ? 'danger' : ''; return `<span class="badge ${kind}"><span class="badge-dot"></span>${esc(status)}</span>`; };
    const initials = name => name.split(' ').filter(Boolean).slice(0, 2).map(s => s[0]).join('').toUpperCase();
    const avatar = (name, index = 0) => `<span class="avatar ${['', 'sky', 'rose', 'amber'][index % 4]}">${esc(initials(name))}</span>`;
    const nameOf = (table, id) => { const r = state.db[table].find(r => r.id === id); return r ? [r.nombre, r.apellidos].filter(Boolean).join(' ') : '—'; };
    const brand = () => `<div class="brand">${icon('glasses')}<div>${esc(state.db?.configuracion.nombre || 'Óptica Clara')}<div class="brand-sub">GESTIÓN ÓPTICA</div></div></div>`;
    const modules = { dashboard: 'Dashboard', pacientes: 'Pacientes', citas: 'Citas', recetas: 'Recetas ópticas', inventario: 'Inventario', pedidos: 'Pedidos / Ventas', proveedores: 'Proveedores', usuarios: 'Usuarios', reportes: 'Reportes', configuracion: 'Configuración' };
    const singular = { pacientes: 'paciente', citas: 'cita', recetas: 'receta', inventario: 'producto', pedidos: 'pedido', proveedores: 'proveedor', usuarios: 'usuario' };
    const subtitles = { pacientes: 'La información y el cuidado de tus pacientes, en un solo lugar.', citas: 'Organiza las consultas y acompaña cada visita.', recetas: 'Prescripciones y seguimiento de la salud visual.', inventario: 'Productos, existencias y movimientos de tu óptica.', pedidos: 'Cada pedido, desde la elección hasta la entrega.', proveedores: 'Tus aliados para mantener la óptica al día.', usuarios: 'Equipo, cuentas y permisos de acceso.', reportes: 'Una mirada a los resultados de tu óptica.', configuracion: 'Los datos de tu óptica y el registro de actividad.' };
    const tableFor = { pacientes: 'pacientes', citas: 'citas', recetas: 'recetas', inventario: 'productos', pedidos: 'pedidos', proveedores: 'proveedores', usuarios: 'usuarios' };
    const GO = m => `data-action="goto" data-module="${m}" tabindex="0" role="button"`;
    const backBtn = back => back ? btn('Volver', 'open-detail', 'left', false, `data-module="${esc(back.module)}" data-id="${esc(back.id)}"`) : '';
    const state = { db: null, user: null, module: 'dashboard', search: '', filter: '', date: '', page: 1, tab: 'productos', report: 'ventas', from: '', to: '', orderItems: [], view: 'semana', cursor: '', sortCol: -1, sortDir: 1 };
    function toast(message, error = false) { const node = document.createElement('div'); node.className = `toast-message ${error ? 'error' : ''}`; node.innerHTML = `${icon(error ? 'alert' : 'check')}<span>${esc(message)}</span>${ibtn('Cerrar mensaje', 'close-toast', 'close')}`; $('#toasts').append(node); while ($('#toasts').children.length > 2) $('#toasts').firstElementChild.remove(); setTimeout(() => node.remove(), 6500); }
    function actionSafe(fn) { try { fn(); } catch (e) { toast(e.message || 'No se pudo realizar la acción.', true); } }
    function refresh() { state.db = DB.read(); state.user = DB.session(); }
    function navLink(module) { if (!DB.can(module, false, state.user)) return ''; const low = state.db.productos.filter(p => p.activo && p.stock <= p.minimo).length; return `<a href="#${module}" class="nav-item ${state.module === module ? 'active' : ''}" ${state.module === module ? 'aria-current="page"' : ''}>${icon(module)}${esc(modules[module])}${module === 'inventario' && low ? `<span class="nav-count">${low}</span>` : ''}</a>`; }
    function footer() { return `<footer class="page-footer"><span>© ${new Date().getFullYear()} ${esc(state.db.configuracion.nombre)} · Todos los días, una visión mejor.</span><span class="footer-status"><span class="dot"></span>Datos guardados en este navegador</span></footer>`; }
    function render() {
        try { refresh(); } catch (e) { fatal(e.message); return; }
        if (!state.user) { loginView(); return; }
        const requested = location.hash.slice(1) || 'dashboard';
        if (!modules[requested] || !DB.can(requested, false, state.user)) { state.module = 'dashboard'; if (requested !== 'dashboard') { history.replaceState(null, '', '#dashboard'); toast('No tienes acceso a esta sección.', true); } } else state.module = requested;
        document.title = `${modules[state.module]} · ${state.db.configuracion.nombre}`;
        app.innerHTML = `<div class="app-shell"><div class="nav-overlay" data-action="close-menu"></div><aside class="sidebar">${ibtn('Cerrar menú', 'close-menu', 'close', 'class="mobile-close"')}${brand()}<div class="nav-section">PRINCIPAL</div><nav aria-label="Navegación principal">${['dashboard', 'pacientes', 'citas', 'recetas', 'inventario', 'pedidos', 'proveedores'].map(navLink).join('')}</nav>${state.user.rol === 'Administrador' ? `<div class="nav-divider"></div><div class="nav-section">ADMINISTRACIÓN</div><nav aria-label="Administración">${['usuarios', 'reportes', 'configuracion'].map(navLink).join('')}</nav>` : ''}<div class="sidebar-bottom"><div class="local-note">${icon('shield')}Entorno de demostración</div><div class="sidebar-profile">${avatar(state.user.nombre)}<div><strong>${esc(state.user.nombre)}</strong><small>${esc(state.user.rol)}</small></div>${ibtn('Cerrar sesión', 'logout', 'logout')}</div></div></aside><div class="main-shell"><header class="topbar">${ibtn('Abrir menú', 'menu', 'menu', 'data-mobile="true"')}<div class="breadcrumb">${icon('dashboard')}<span>Mi óptica</span>${icon('chevron')}<strong>${esc(modules[state.module])}</strong></div><div class="top-actions"><form id="global-search" class="global-search">${icon('search')}<input name="q" aria-label="Buscar pacientes" placeholder="Buscar un paciente..." autocomplete="off"><div class="search-suggest" id="search-suggest" hidden></div></form>${ibtn('Ver alertas de inventario', 'alerts', 'bell', state.db.productos.some(p => p.activo && p.stock <= p.minimo) ? '' : '')}${avatar(state.user.nombre)}</div></header><main class="content">${content()}${footer()}</main></div></div>`;
        const bell = $('[data-action=alerts]'); if (bell && state.db.productos.some(p => p.activo && p.stock <= p.minimo)) bell.insertAdjacentHTML('beforeend', '<span class="notification-dot"></span>');
        const menu = $('[data-action=menu]'); if (menu) menu.classList.add('mobile-menu');
        const close = $('[data-action=close-menu]', $('.sidebar')); if (close) close.classList.add('mobile-close');
    }
    function fatal(message) { app.innerHTML = `<main class="fatal"><h1>No pudimos abrir tus datos</h1><p>${esc(message)}</p><div class="heading-actions">${btn('Descargar copia local', 'raw-export', 'download')}${btn('Restablecer demostración', 'fatal-reset', 'movement')}</div></main>`; }
    function loginView() {
        app.innerHTML = `<main class="login-screen"><section class="login-visual">${brand()}<img src="${esc(window.OPTICA_GLASS_IMAGE)}" alt="Montura Aura de acetato verde oliva"><div><h1>Una visión más clara de tu día.</h1><p>Óptica Clara · Cuidado visual, atención cercana.</p></div><small class="subtle">Prototipo local · Sin conexión a servicios externos</small></section><section class="login-form-area"><div class="login-form-wrap"><div class="eyebrow"><span class="dot"></span>BIENVENIDO A TU ÓPTICA</div><h1>Iniciar sesión</h1><p>Qué bueno verte de nuevo.</p><form id="login-form"><div class="field"><label class="form-label" for="identifier">Email o usuario</label><input class="form-control" id="identifier" name="identifier" required autocomplete="username" placeholder="admin@optica.demo"></div><div class="field"><label class="form-label" for="password">Contraseña</label><input class="form-control" id="password" name="password" type="password" required autocomplete="current-password" placeholder="Tu contraseña"></div><div class="error-box" id="login-error" role="alert"></div><button type="submit" class="btn btn-primary">Ingresar ${icon('arrow')}</button></form><div class="demo-accounts"><h3>Cuentas de demostración</h3>${[['Administrador', 'admin'], ['Optometrista', 'doctor'], ['Vendedor', 'ventas'], ['Inventario', 'stock']].map(([label, user]) => btn(label, 'demo-login', '', '', `data-user="${user}"`)).join('')}<small>Contraseña de todas las cuentas: <strong>Demo1234</strong></small><small>Acceso simulado. No ingreses información personal real.</small></div></div></section></main>`;
    }
    function heading(title, description, actions = '') { return `<div class="page-heading"><div><h1>${esc(title)}</h1><p>${esc(description)}</p></div><div class="heading-actions">${actions}</div></div>`; }
    function stat(title, value, iconName, tone, note, action = '') { return `<article class="stat ${action ? 'clickable' : ''}" ${action}><div class="stat-top"><span class="stat-title">${esc(title)}</span><span class="stat-icon ${tone}">${icon(iconName)}</span></div><div class="stat-number">${esc(value)}</div><div class="stat-bottom">${note}</div></article>`; }
    function content() { if (state.module === 'dashboard') return dashboard(); if (state.module === 'configuracion') return settings(); if (state.module === 'reportes') return reports(); return listing(); }
    function dashboard() {
        const db = state.db, today = DB.today();
        const appointments = DB.can('citas') ? db.citas.filter(c => c.fecha.startsWith(today)).sort((a, b) => a.fecha.localeCompare(b.fecha)) : [];
        const low = db.productos.filter(p => p.activo && p.stock <= p.minimo);
        const openOrders = db.pedidos.filter(o => ['Pendiente', 'En proceso', 'Listo'].includes(o.estado));
        const confirmed = db.pedidos.filter(o => o.confirmado && o.estado !== 'Cancelado');
        const daySales = confirmed.filter(o => o.fecha.startsWith(today)).reduce((n, o) => n + o.total, 0);
        const weekday = new Date().toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        const greet = `<div class="page-heading"><div><div class="eyebrow"><span class="dot"></span>${esc(weekday.charAt(0).toUpperCase() + weekday.slice(1))}</div><h1>Hola, ${esc(state.user.nombre.split(' ')[0])} <span aria-hidden="true">☀</span></h1><p>Así va tu óptica hoy. Todo lo importante, de un vistazo.</p></div><div class="heading-actions">${btn(dateLabel(today), 'choose-date', 'citas')}${DB.can('citas', true) ? btn('Nueva cita', 'new-appointment', 'plus', true) : DB.can('pedidos', true) ? btn('Nuevo pedido', 'new-order', 'plus', true) : btn('Ver inventario', 'goto-inventory', 'inventario', true)}</div></div>`;
        const canClinical = DB.can('pacientes'), canOrders = DB.can('pedidos');
        const stats = `<div class="stats-grid">${stat('Pacientes registrados', canClinical ? db.pacientes.length : '—', 'pacientes', '', '<span class="positive">' + (canClinical ? `${db.pacientes.length} pacientes activos` : 'Acceso restringido') + '</span>', canClinical ? GO('pacientes') : '')}${stat('Citas de hoy', DB.can('citas') ? appointments.length : '—', 'citas', 'sky', DB.can('citas') ? `<span class="positive">${appointments.filter(c => c.estado === 'Atendida').length} atendida</span><span>· ${appointments.filter(c => c.estado === 'Pendiente').length} pendientes</span>` : 'Acceso restringido', DB.can('citas') ? GO('citas') : '')}${stat('Pedidos pendientes', canOrders ? openOrders.length : '—', 'pedidos', 'amber', canOrders ? `<span class="warning">${openOrders.filter(o => o.estado === 'Listo').length} listo para entregar</span>` : 'Acceso restringido', canOrders ? GO('pedidos') : '')}${stat('Stock bajo', low.length, 'inventario', 'rose', '<span class="stock-number">' + low.length + ' productos</span><span>necesitan reposición</span>', DB.can('inventario') ? 'data-action="alerts" tabindex="0" role="button"' : '')}</div>`;
        let chart = '';
        if (canOrders || DB.can('reportes')) {
            const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); const local = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return { date: local, label: d.toLocaleDateString('es-EC', { weekday: 'short' }).replace('.', ''), value: confirmed.filter(o => o.fecha.startsWith(local)).reduce((n, o) => n + o.total, 0) }; });
            const total = days.reduce((s, d) => s + d.value, 0); const max = Math.max(100, ...days.map(d => d.value));
            chart = `<section class="section-panel"><div class="section-head"><div><h2>Resumen de ventas</h2><p>Pedidos confirmados de los últimos 7 días</p></div><span class="badge neutral">Esta semana</span></div><div class="chart-summary"><strong>${money(total)}</strong><small>${confirmed.filter(o => days.some(d => o.fecha.startsWith(d.date))).length} pedidos confirmados</small></div><div class="chart-area"><div class="y-labels"><span>${money(max)}</span><span>${money(max * .75)}</span><span>${money(max * .5)}</span><span>${money(max * .25)}</span><span>$0</span></div><div class="bars">${days.map((d, i) => `<div class="bar-col"><div class="bar-stack"><div class="bar ${i === 6 ? 'current' : ''}" style="--bar-height:${Math.max(1, d.value / max * 100)}%" title="${esc(d.label)}: ${money(d.value)}"></div></div><span class="bar-label">${esc(d.label)}</span></div>`).join('')}</div></div><div class="chart-foot"><span class="legend-dot"></span>Ventas confirmadas · USD</div></section>`;
        }
        const agenda = DB.can('citas') ? `<section class="section-panel"><div class="section-head"><div><h2>Agenda de hoy</h2><p>${appointments.length} citas programadas</p></div><a class="btn-link" href="#citas">Ver agenda ${icon('arrow')}</a></div><div class="agenda-list">${appointments.slice(0, 4).map((c, i) => `<div class="agenda-item clickable" data-action="open-detail" data-module="citas" data-id="${esc(c.id)}" tabindex="0" role="button"><span class="agenda-time">${esc(c.fecha.slice(11, 16))}</span>${avatar(nameOf('pacientes', c.paciente), i)}<div class="agenda-info"><strong>${esc(nameOf('pacientes', c.paciente))}</strong><small>${esc(c.motivo)}</small></div>${badge(c.estado)}</div>`).join('') || empty('No hay citas para hoy.', 'citas')}</div></section>` : '';
        const panels = chart || agenda ? `<div class="overview-grid">${chart}${agenda || `<section class="section-panel"><div class="section-head"><h2>Pedidos por estado</h2></div><div class="agenda-list">${['Pendiente', 'En proceso', 'Listo', 'Entregado'].map(s => `<div class="agenda-item">${badge(s)}<strong style="margin-left:auto">${db.pedidos.filter(o => o.estado === s).length}</strong></div>`).join('')}</div></section>`}</div>` : '';
        const lowTable = `<section class="section-panel table-section"><div class="section-head"><div><h2>Productos con stock bajo <span class="badge danger">${low.length}</span></h2><p>Un pequeño recordatorio para que nada falte.</p></div><a class="btn-link" href="#inventario">Ver inventario ${icon('arrow')}</a></div><div class="table-wrap"><table><thead><tr><th>Producto</th><th>SKU</th><th>Stock actual</th><th>Stock mínimo</th><th>Estado</th><th></th></tr></thead><tbody>${low.slice(0, 4).map(p => `<tr class="row-click" tabindex="0" data-action="product-detail" data-id="${esc(p.id)}"><td>${productCell(p)}</td><td class="subtle">${esc(p.sku)}</td><td><span class="stock-number">${p.stock} unidades</span></td><td class="subtle">${p.minimo} unidades</td><td>${badge('Stock bajo')}</td><td>${DB.can('inventario', true) ? `<button type="button" class="btn-link" data-action="replenish" data-id="${esc(p.id)}">Reponer ${icon('arrow')}</button>` : ibtn('Ver producto', 'product-detail', 'eye', `data-id="${esc(p.id)}"`)}</td></tr>`).join('') || `<tr><td colspan="6">${empty('Todo está al día. No hay productos con stock bajo.', 'check')}</td></tr>`}</tbody></table></div></section>`;
        const orders = canOrders ? `<section class="section-panel table-section"><div class="section-head"><div><h2>Pedidos recientes</h2><p>El estado de las últimas entregas.</p></div><a href="#pedidos" class="btn-link">Ver todos ${icon('arrow')}</a></div><div class="table-wrap"><table><thead><tr><th>Pedido</th><th>Paciente</th><th>Fecha</th><th>Total</th><th>Estado</th><th></th></tr></thead><tbody>${db.pedidos.slice(0, 3).map(o => `<tr class="row-click" tabindex="0" data-action="order-detail" data-id="${esc(o.id)}"><td><strong>${esc(o.numero)}</strong></td><td>${esc(nameOf('pacientes', o.paciente))}</td><td class="subtle">${dateLabel(o.fecha)}</td><td>${money(o.total)}</td><td>${badge(o.estado)}</td><td>${ibtn('Ver pedido', 'order-detail', 'eye', `data-id="${esc(o.id)}"`)}</td></tr>`).join('')}</tbody></table></div></section>` : '';
        const insights = canOrders || DB.can('reportes') ? `<div class="overview-grid">${monthChart(db.pedidos, DB.can('reportes'))}${topProductsChart(db.pedidos)}</div>` : '';
        return greet + stats + panels + insights + lowTable + orders;
    }
    function empty(message, iconName = 'search') { return `<div class="empty">${icon(iconName)}<p>${esc(message)}</p></div>`; }
    function productCell(p) { return `<div class="product-cell">${p.id === 'pr1' ? `<img class="product-thumb" src="${esc(window.OPTICA_GLASS_IMAGE)}" alt="Montura Aura verde oliva">` : `<span class="product-thumb">${icon(p.tipo === 'Lentes' ? 'eye' : p.tipo === 'Monturas' ? 'glasses' : 'inventario')}</span>`}<div><strong>${esc(p.nombre)}</strong><small>${esc(p.marca)}${p.modelo ? ' · ' + esc(p.modelo) : ''}</small></div></div>`; }
    function rowActions(module, row) { const edit = DB.can(module, true); let actions = ibtn(`Ver ${singular[module]}`, 'detail', 'eye', `data-id="${esc(row.id)}"`); if (edit && !(module === 'pedidos' && (row.confirmado || row.estado === 'Cancelado'))) actions += ibtn(`Editar ${singular[module]}`, 'edit', 'edit', `data-id="${esc(row.id)}"`); if (edit && !(module === 'pedidos' && row.confirmado)) actions += ibtn(`Eliminar ${singular[module]}`, 'delete', 'trash', `data-id="${esc(row.id)}"`); return `<div class="row-actions">${actions}</div>`; }
    const columns = {
        pacientes: ['Paciente', 'Documento', 'Teléfono', 'Email', 'Acciones'], citas: ['Paciente', 'Fecha y hora', 'Motivo', 'Optometrista', 'Estado', 'Acciones'], recetas: ['Paciente', 'Fecha', 'Optometrista', 'OD · Esf / Cil / Eje', 'OI · Esf / Cil / Eje', 'Acciones'], inventario: ['Producto', 'SKU', 'Tipo', 'Precio', 'Stock', 'Estado', 'Acciones'], proveedores: ['Proveedor', 'Contacto', 'Teléfono', 'Email', 'Acciones'], usuarios: ['Usuario', 'Email', 'Rol', 'Estado', 'Acciones'], pedidos: ['Pedido', 'Paciente', 'Fecha', 'Productos', 'Total', 'Estado', 'Acciones']
    };
    function rowCells(module, r, index) {
        let cells;
        if (module === 'pacientes') cells = [`<div class="product-cell">${avatar(`${r.nombre} ${r.apellidos}`, index)}<strong>${esc(r.nombre)} ${esc(r.apellidos)}</strong></div>`, esc(r.documento), esc(r.telefono), esc(r.email) || '—'];
        if (module === 'citas') cells = [patientLink(r.paciente), dateLabel(r.fecha, true), esc(r.motivo), esc(nameOf('usuarios', r.optometrista)), badgeLink(r.estado)];
        if (module === 'recetas') cells = [patientLink(r.paciente), dateLabel(r.fecha), esc(nameOf('usuarios', r.optometrista)), esc(`${r.od.esfera} / ${r.od.cilindro} / ${r.od.eje}°`), esc(`${r.oi.esfera} / ${r.oi.cilindro} / ${r.oi.eje}°`)];
        if (module === 'inventario') cells = [productCell(r), esc(r.sku), esc(r.tipo), money(r.precio), `<span class="${r.stock <= r.minimo ? 'stock-number' : ''}">${esc(r.stock)} <small class="subtle">/ mín. ${esc(r.minimo)}</small></span>`, (st => st === 'Activo' ? badge(st) : badgeLink(st, st === 'Stock bajo' ? 'bajo' : 'inactivo'))(!r.activo ? 'Inactivo' : r.stock <= r.minimo ? 'Stock bajo' : 'Activo')];
        if (module === 'proveedores') cells = [`<strong>${esc(r.nombre)}</strong>`, esc(r.contacto), esc(r.telefono), esc(r.email)];
        if (module === 'usuarios') cells = [`<div class="product-cell">${avatar(r.nombre, index)}<div><strong>${esc(r.nombre)}</strong><small>@${esc(r.username)}</small></div></div>`, esc(r.email), esc(r.rol), badge(r.activo ? 'Activo' : 'Inactivo')];
        if (module === 'pedidos') cells = [`<strong>${esc(r.numero)}</strong>`, patientLink(r.paciente), dateLabel(r.fecha), `${r.items.reduce((sum, i) => sum + i.cantidad, 0)} unidades`, money(r.total), badgeLink(r.estado)];
        return (cells || []).map(c => `<td>${c}</td>`).join('') + `<td>${rowActions(module, r)}</td>`;
    }
    const sortKeys = {
        pacientes: [r => `${r.nombre} ${r.apellidos}`, r => r.documento, r => r.telefono, r => r.email || ''],
        citas: [r => nameOf('pacientes', r.paciente), r => r.fecha, r => r.motivo, r => nameOf('usuarios', r.optometrista), r => r.estado],
        recetas: [r => nameOf('pacientes', r.paciente), r => r.fecha, r => nameOf('usuarios', r.optometrista)],
        inventario: [r => r.nombre, r => r.sku, r => r.tipo, r => r.precio, r => r.stock, r => r.stock - r.minimo],
        proveedores: [r => r.nombre, r => r.contacto, r => r.telefono, r => r.email],
        usuarios: [r => r.nombre, r => r.email, r => r.rol, r => (r.activo ? 0 : 1)],
        pedidos: [r => r.numero, r => nameOf('pacientes', r.paciente), r => r.fecha, r => r.items.reduce((n, i) => n + i.cantidad, 0), r => r.total, r => r.estado]
    };
    function filteredRows() {
        const module = state.module, q = state.search.trim().toLocaleLowerCase();
        let rows = state.db[tableFor[module]] || [];
        if (q) rows = rows.filter(r => { const values = module === 'pacientes' ? [r.nombre, r.apellidos, r.documento, r.telefono] : module === 'usuarios' ? [r.nombre, r.username, r.email, r.rol] : module === 'inventario' ? [r.nombre, r.sku, r.marca, r.modelo] : ['citas', 'recetas', 'pedidos'].includes(module) ? [nameOf('pacientes', r.paciente), r.numero, r.motivo] : [r.nombre, r.contacto, r.telefono, r.email]; return values.filter(Boolean).join(' ').toLocaleLowerCase().includes(q); });
        if (state.date && module === 'citas' && state.view === 'tabla') rows = rows.filter(c => c.fecha.startsWith(state.date));
        if (state.filter) {
            if (module === 'inventario') rows = rows.filter(p => state.filter === 'bajo' ? p.activo && p.stock <= p.minimo : state.filter === 'inactivo' ? !p.activo : p.tipo === state.filter);
            else rows = rows.filter(r => r.estado === state.filter || r.rol === state.filter);
        }
        const key = sortKeys[module]?.[state.sortCol];
        if (key) rows = [...rows].sort((a, b) => { const x = key(a), y = key(b); const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''), 'es', { numeric: true }); return c * state.sortDir; });
        return rows;
    }
    function filterOptions() { const module = state.module; let options = []; if (module === 'inventario') options = [['Monturas', 'Monturas'], ['Lentes', 'Lentes'], ['Accesorios', 'Accesorios'], ['Otros', 'Otros'], ['bajo', 'Stock bajo'], ['inactivo', 'Inactivos']]; if (module === 'citas') options = ['Pendiente', 'Atendida', 'Cancelada'].map(s => [s, s]); if (module === 'pedidos') options = ['Pendiente', 'En proceso', 'Listo', 'Entregado', 'Cancelado'].map(s => [s, s]); if (module === 'usuarios') options = Object.keys(DB.ROLES).map(s => [s, s]); return options.length ? `<select class="form-select" id="list-filter" aria-label="Filtrar ${esc(modules[module])}"><option value="">${module === 'inventario' ? 'Todos los productos' : 'Todos'}</option>${options.map(([value, label]) => `<option value="${esc(value)}" ${state.filter === value ? 'selected' : ''}>${esc(label)}</option>`).join('')}</select>` : ''; }
    function tableRows() {
        const rows = filteredRows(); const pages = Math.max(1, Math.ceil(rows.length / 6)); state.page = Math.min(state.page, pages); const slice = rows.slice((state.page - 1) * 6, state.page * 6);
        return `<div class="table-wrap"><table><thead><tr>${columns[state.module].map((c, i) => sortKeys[state.module]?.[i] ? `<th class="sortable" tabindex="0" data-action="sort" data-col="${i}" aria-sort="${state.sortCol === i ? (state.sortDir === 1 ? 'ascending' : 'descending') : 'none'}">${esc(c)}<span class="sort-ind">${state.sortCol === i ? (state.sortDir === 1 ? '▲' : '▼') : '↕'}</span></th>` : `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${slice.map((r, i) => `<tr class="row-click" tabindex="0" data-action="detail" data-id="${esc(r.id)}">${rowCells(state.module, r, i)}</tr>`).join('') || `<tr><td colspan="${columns[state.module].length}">${empty(state.search || state.filter || state.date ? 'No se encontraron resultados con estos filtros.' : 'Todavía no hay registros.', 'search')}</td></tr>`}</tbody></table></div><div class="table-footer"><span>${rows.length ? (state.page - 1) * 6 + 1 : 0}–${Math.min(state.page * 6, rows.length)} de ${rows.length} registros</span><div class="pagination">${ibtn('Página anterior', 'prev-page', 'left', state.page === 1 ? 'disabled' : '')}<span class="icon-btn page-current">${state.page}</span>${ibtn('Página siguiente', 'next-page', 'chevron', state.page === pages ? 'disabled' : '')}</div></div>`;
    }
    function updateRows() { const target = $('#list-table'); if (target) target.innerHTML = listBody(); }
    const listBody = () => state.module === 'citas' && state.view !== 'tabla' ? calendarView() : tableRows();
    const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const addDays = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return ymd(d); };
    const startOfWeek = s => addDays(s, -((new Date(s + 'T12:00').getDay() + 6) % 7));
    const viewSwitch = () => `<div class="view-switch" role="group" aria-label="Vista de la agenda">${[['semana', 'Semana'], ['mes', 'Mes'], ['tabla', 'Tabla']].map(([v, l]) => `<button type="button" class="${state.view === v ? 'active' : ''}" data-action="cal-view" data-view="${v}" aria-pressed="${state.view === v}">${l}</button>`).join('')}</div>`;
    function calEvent(c) { const kind = c.estado === 'Atendida' ? 'success' : c.estado === 'Cancelada' ? 'danger' : ''; return `<button type="button" class="cal-event ${kind}" ${DB.can('citas', true) ? 'draggable="true"' : ''} data-action="detail" data-id="${esc(c.id)}" title="${esc(c.motivo)} · ${esc(c.estado)}"><b>${esc(c.fecha.slice(11, 16))}</b> ${esc(nameOf('pacientes', c.paciente))}<small>${esc(c.motivo)}</small></button>`; }
    function calendarView() {
        const today = DB.today(), cur = state.cursor || today, week = state.view === 'semana', rows = filteredRows();
        const first = new Date(cur.slice(0, 7) + '-01T12:00');
        const start = week ? startOfWeek(cur) : startOfWeek(ymd(first));
        const days = Array.from({ length: week ? 7 : 42 }, (_, i) => addDays(start, i));
        const label = week ? `${dateLabel(days[0])} – ${dateLabel(days[6])}` : first.toLocaleDateString('es-EC', { month: 'long', year: 'numeric' });
        const nav = `<div class="cal-nav">${ibtn('Anterior', 'cal-prev', 'left')}<strong>${esc(label)}</strong>${ibtn('Siguiente', 'cal-next', 'chevron')}${btn('Hoy', 'cal-today')}</div>`;
        const heads = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
        const cell = (day, i) => {
            const list = rows.filter(c => c.fecha.startsWith(day)).sort((a, b) => a.fecha.localeCompare(b.fecha)); const max = week ? 99 : 3; const out = day.slice(0, 7) !== cur.slice(0, 7) && !week;
            return `<div class="cal-day ${day === today ? 'today' : ''} ${out ? 'out' : ''}" data-date="${day}"><button type="button" class="cal-daynum" data-action="cal-day" data-date="${day}" aria-label="Ver semana del ${esc(dateLabel(day))}"><span class="cal-dow">${heads[i % 7]}</span> ${Number(day.slice(8))}</button>${DB.can('citas', true) ? `<button type="button" class="cal-add" data-action="new-on-date" data-date="${day}" title="Nueva cita" aria-label="Nueva cita el ${esc(dateLabel(day))}">+</button>` : ''}${list.slice(0, max).map(calEvent).join('')}${list.length > max ? `<button type="button" class="cal-more" data-action="cal-day" data-date="${day}">+${list.length - max} más</button>` : ''}${week && !list.length ? '<small class="cal-empty">Sin citas</small>' : ''}</div>`;
        };
        return `${nav}<div class="cal-grid ${week ? 'week' : 'month'}">${days.map(cell).join('')}</div>`;
    }
    function listing() {
        const module = state.module; const canEdit = DB.can(module, true); const actions = `${btn('Exportar', 'export', 'download')}${canEdit ? btn(`${['citas', 'recetas'].includes(module) ? 'Nueva' : 'Nuevo'} ${singular[module]}`, 'new', 'plus', true) : ''}`;
        let top = heading(modules[module], subtitles[module], actions);
        if (module === 'inventario') {
            const products = state.db.productos; top += `<div class="stats-grid">${stat('Productos registrados', products.length, 'inventario', '', 'Catálogo de la óptica')}${stat('Unidades disponibles', products.filter(p => p.activo).reduce((n, p) => n + p.stock, 0), 'glasses', 'sky', 'Stock activo actual')}${stat('Valor del inventario', money(products.reduce((n, p) => n + p.stock * p.compra, 0)), 'reportes', 'amber', 'A precio de compra')}${stat('Stock bajo', products.filter(p => p.activo && p.stock <= p.minimo).length, 'alert', 'rose', 'Productos por reponer')}</div><div class="tabs"><button type="button" class="tab ${state.tab === 'productos' ? 'active' : ''}" data-action="inventory-tab" data-tab="productos">Productos</button><button type="button" class="tab ${state.tab === 'movimientos' ? 'active' : ''}" data-action="inventory-tab" data-tab="movimientos">Movimientos</button></div>`;
            if (state.tab === 'movimientos') return top + movementsView();
            if (!canEdit) top += '<div class="info-strip">Inventario disponible para consulta. La gestión corresponde al administrador y al responsable de inventario.</div>';
        }
        return top + `<section class="section-panel table-section"><div class="toolbar"><div class="filter-group"><div class="search-input">${icon('search')}<input class="form-control" id="list-search" aria-label="Buscar ${esc(modules[module])}" placeholder="${module === 'pacientes' ? 'Buscar nombre, documento o teléfono...' : module === 'inventario' ? 'Buscar producto, SKU o marca...' : 'Buscar...'}" value="${esc(state.search)}"></div>${filterOptions()}${module === 'citas' ? viewSwitch() + (state.view === 'tabla' ? `<input type="date" class="form-control" id="agenda-date" aria-label="Fecha de agenda" value="${esc(state.date)}">` : '') : ''}</div><span class="subtle"><small>${state.db[tableFor[module]].length} registros</small></span></div><div id="list-table">${listBody()}</div></section>`;
    }
    function movementsView() { const rows = state.db.movimientos; return `<section class="section-panel table-section"><div class="section-head"><h2>Historial de movimientos</h2>${DB.can('inventario', true) ? btn('Nuevo movimiento', 'new-movement', 'plus', true) : ''}</div><div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Motivo / referencia</th><th>Usuario</th></tr></thead><tbody>${rows.slice((state.page - 1) * 10, state.page * 10).map(m => `<tr><td>${dateLabel(m.fecha, true)}</td><td>${esc(nameOf('productos', m.producto))}</td><td>${badge(m.tipo)}</td><td>${esc(m.cantidad)}${m.tipo === 'Ajuste' ? ` <small class="subtle">(saldo final)</small>` : ''}</td><td>${esc(m.motivo)}<br><small class="subtle">${esc(m.referencia)}</small></td><td>${esc(m.usuario)}</td></tr>`).join('') || `<tr><td colspan="6">${empty('Sin movimientos registrados.', 'movement')}</td></tr>`}</tbody></table></div><div class="table-footer"><span>${rows.length} movimientos · Página ${state.page}</span><div class="pagination">${ibtn('Página anterior', 'movement-prev', 'left', state.page === 1 ? 'disabled' : '')}${ibtn('Página siguiente', 'movement-next', 'chevron', state.page * 10 >= rows.length ? 'disabled' : '')}</div></div></section>`; }
    const field = (name, label, value = '', type = 'text', required = false, extra = '', full = false) => `<div class="field ${full ? 'full' : ''}"><label class="form-label" for="f-${esc(name)}">${esc(label)}${required ? ' *' : ''}</label>${type === 'textarea' ? `<textarea class="form-control" id="f-${esc(name)}" name="${esc(name)}" ${required ? 'required' : ''} ${extra}>${esc(value)}</textarea>` : `<input class="form-control" id="f-${esc(name)}" name="${esc(name)}" type="${esc(type)}" value="${esc(value)}" ${required ? 'required' : ''} ${extra}>`}</div>`;
    const select = (name, label, value, options, required = true, full = false) => `<div class="field ${full ? 'full' : ''}"><label class="form-label" for="f-${esc(name)}">${esc(label)}${required ? ' *' : ''}</label><select class="form-select" id="f-${esc(name)}" name="${esc(name)}" ${required ? 'required' : ''}><option value="">Seleccionar...</option>${options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(value) === String(v) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select></div>`;
    const check = (name, label, value = true) => `<div class="field"><div class="form-check"><input type="checkbox" name="${name}" id="f-${name}" ${value ? 'checked' : ''}><label for="f-${name}">${esc(label)}</label></div></div>`;
    function showModal(title, body, actions = '', formId = '') { modal.innerHTML = `${formId ? `<form id="${formId}">` : ''}<div class="modal-head"><h2 id="modal-title">${esc(title)}</h2>${ibtn('Cerrar ventana', 'close-modal', 'close')}</div><div class="modal-body">${body}<div class="error-box" id="form-error" role="alert"></div></div><div class="modal-actions">${btn('Cerrar', 'close-modal')}${actions}</div>${formId ? '</form>' : ''}`; if (!modal.open) modal.showModal(); }
    const submitButton = label => `<button class="btn btn-primary" type="submit">${icon('check')}${esc(label)}</button>`;
    function formView(module, id = '', prefill = {}) {
        if (!DB.can(module, true)) { toast('No tienes permiso para editar esta sección.', true); return; }
        if (module === 'pedidos') { orderForm(id, prefill); return; }
        const row = state.db[tableFor[module]].find(r => r.id === id) || prefill;
        const patients = state.db.pacientes.map(p => [p.id, `${p.nombre} ${p.apellidos}`]); const doctors = state.db.usuarios.filter(u => u.activo && u.rol === 'Optometrista').map(u => [u.id, u.nombre]);
        let fields = '';
        if (module === 'pacientes') fields = field('nombre', 'Nombre', row.nombre, 'text', true, 'maxlength="80"') + field('apellidos', 'Apellidos', row.apellidos, 'text', true, 'maxlength="100"') + field('documento', 'Cédula', row.documento, 'text', true, 'inputmode="numeric" pattern="[0-9]{10}" maxlength="10" title="Cédula ecuatoriana de 10 dígitos"') + field('nacimiento', 'Fecha de nacimiento', row.nacimiento, 'date', true, `max="${DB.today()}"`) + field('telefono', 'Teléfono', row.telefono, 'tel', true, 'pattern="[+0-9 ()-]{7,20}" maxlength="20"') + field('email', 'Email', row.email, 'email', false, 'maxlength="120"') + field('direccion', 'Dirección', row.direccion, 'text', false, 'maxlength="200"', true) + field('observaciones', 'Observaciones', row.observaciones, 'textarea', false, 'maxlength="1500"', true);
        if (module === 'citas') fields = select('paciente', 'Paciente', row.paciente, patients) + select('optometrista', 'Optometrista', row.optometrista || doctors[0]?.[0], doctors) + field('fecha', 'Fecha y hora', row.fecha || `${DB.today()}T09:00`, 'datetime-local', true) + select('estado', 'Estado', row.estado || 'Pendiente', ['Pendiente', 'Atendida', 'Cancelada']) + field('motivo', 'Motivo de consulta', row.motivo, 'textarea', true, 'maxlength="500"', true);
        if (module === 'recetas') {
            fields = select('paciente', 'Paciente', row.paciente, patients) + select('optometrista', 'Optometrista', row.optometrista || doctors[0]?.[0], doctors) + field('fecha', 'Fecha', row.fecha || DB.today(), 'date', true);
            for (const [eye, label] of [['od', 'Ojo derecho (OD)'], ['oi', 'Ojo izquierdo (OI)']]) fields += `<div class="field full"><div class="eye-heading">${label}</div><div class="eye-grid">${[['esfera', 'Esfera', '-30', '30', '.25'], ['cilindro', 'Cilindro', '-15', '15', '.25'], ['eje', 'Eje (°)', '0', '180', '1'], ['adicion', 'Adición', '0', '6', '.25'], ['dp', 'DP (mm)', '15', '45', '.5']].map(([name, label, min, max, step]) => field(`${eye}_${name}`, label, row[eye]?.[name] ?? (name === 'dp' ? 31 : 0), 'number', true, `min="${min}" max="${max}" step="${step}"`)).join('')}</div></div>`;
            fields += field('observaciones', 'Observaciones', row.observaciones, 'textarea', false, 'maxlength="1500"', true);
        }
        if (module === 'inventario') fields = field('nombre', 'Nombre del producto', row.nombre, 'text', true, 'maxlength="100"') + field('sku', 'SKU / código', row.sku, 'text', true, 'maxlength="40"') + select('tipo', 'Tipo', row.tipo || 'Monturas', ['Monturas', 'Lentes', 'Accesorios', 'Otros']) + select('proveedor', 'Proveedor', row.proveedor, state.db.proveedores.map(s => [s.id, s.nombre]), false) + field('marca', 'Marca', row.marca, 'text', true, 'maxlength="80"') + field('modelo', 'Modelo', row.modelo, 'text', false, 'maxlength="80"') + field('compra', 'Precio de compra ($)', row.compra ?? 0, 'number', true, 'min="0" step=".01"') + field('precio', 'Precio de venta ($)', row.precio ?? 0, 'number', true, 'min="0" step=".01"') + field('stock', 'Stock actual', row.stock ?? 0, 'number', true, 'min="0" step="1"') + field('minimo', 'Stock mínimo', row.minimo ?? 5, 'number', true, 'min="0" step="1"') + field('descripcion', 'Descripción', row.descripcion, 'textarea', false, 'maxlength="1000"', true) + check('activo', 'Producto activo', row.activo ?? true);
        if (module === 'proveedores') fields = field('nombre', 'Nombre / empresa', row.nombre, 'text', true, 'maxlength="120"') + field('contacto', 'Persona de contacto', row.contacto, 'text', true, 'maxlength="100"') + field('telefono', 'Teléfono', row.telefono, 'tel', true, 'pattern="[+0-9 ()-]{7,20}"') + field('email', 'Email', row.email, 'email', true) + field('direccion', 'Dirección', row.direccion, 'textarea', false, 'maxlength="300"', true);
        if (module === 'usuarios') fields = field('nombre', 'Nombre completo', row.nombre, 'text', true, 'maxlength="100"') + field('username', 'Usuario', row.username, 'text', true, 'pattern="[A-Za-z0-9_.-]{3,30}"') + field('email', 'Email', row.email, 'email', true) + select('rol', 'Rol', row.rol || 'Vendedor', Object.keys(DB.ROLES)) + field('password', id ? 'Nueva contraseña (opcional)' : 'Contraseña', '', 'password', !id, 'minlength="8" autocomplete="new-password"') + check('activo', 'Usuario activo', row.activo ?? true);
        showModal(`${id ? 'Editar' : ['citas', 'recetas'].includes(module) ? 'Nueva' : 'Nuevo'} ${singular[module]}`, `<input type="hidden" name="id" value="${esc(id)}"><input type="hidden" name="module" value="${module}"><div class="form-grid">${fields}</div>`, submitButton('Guardar'), 'record-form');
    }
    function detail(module, id, back = null) {
        if (!DB.can(module)) throw new Error('No tienes acceso a esta sección.');
        const row = state.db[tableFor[module]]?.find(r => r.id === id); if (!row) throw new Error('Registro no encontrado.');
        if (module === 'pedidos') { orderDetail(id, back); return; }
        const labels = { nombre: 'Nombre', apellidos: 'Apellidos', documento: 'Documento', nacimiento: 'Fecha de nacimiento', telefono: 'Teléfono', email: 'Email', direccion: 'Dirección', observaciones: 'Observaciones', sku: 'SKU', tipo: 'Tipo', marca: 'Marca', modelo: 'Modelo', descripcion: 'Descripción', compra: 'Precio de compra', precio: 'Precio de venta', stock: 'Stock actual', minimo: 'Stock mínimo', activo: 'Estado', proveedor: 'Proveedor', contacto: 'Contacto', username: 'Usuario', rol: 'Rol', paciente: 'Paciente', optometrista: 'Optometrista', fecha: 'Fecha', motivo: 'Motivo', estado: 'Estado' };
        let body = '<dl class="detail-list">' + Object.entries(labels).filter(([k]) => row[k] !== undefined).map(([key, label]) => { let value = row[key]; if (key === 'paciente') value = nameOf('pacientes', value); if (key === 'optometrista') value = nameOf('usuarios', value); if (key === 'proveedor') value = nameOf('proveedores', value); if (key === 'activo') value = value ? 'Activo' : 'Inactivo'; if (['fecha', 'nacimiento'].includes(key)) value = dateLabel(value, key === 'fecha'); if (['precio', 'compra'].includes(key)) value = money(value); const shown = esc(value || '—'); const html = value && key === 'email' ? `<a href="mailto:${esc(value)}">${shown}</a>` : value && key === 'telefono' ? `<a href="tel:${esc(String(value).replace(/[^+0-9]/g, ''))}">${shown}</a>` : shown; const copy = ['documento', 'telefono', 'email', 'sku'].includes(key) && value ? `<button type="button" class="copy-btn" data-action="copy" data-text="${esc(value)}" title="Copiar">Copiar</button>` : ''; return `<div><dt>${label}</dt><dd>${html}${copy}</dd></div>`; }).join('') + '</dl>';
        if (module === 'recetas') body += `<div class="table-wrap"><table><thead><tr><th>Ojo</th><th>Esfera</th><th>Cilindro</th><th>Eje</th><th>Adición</th><th>DP</th></tr></thead><tbody>${['od', 'oi'].map(eye => `<tr><td>${eye.toUpperCase()}</td>${['esfera', 'cilindro', 'eje', 'adicion', 'dp'].map(k => `<td>${esc(row[eye][k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        if (module === 'pacientes') {
            body += '<h3 class="eye-heading">Historial del paciente</h3>';
            const entries = [];
            if (DB.can('citas')) for (const c of state.db.citas.filter(c => c.paciente === id)) entries.push({ fecha: c.fecha, label: `Consulta: ${c.motivo} · ${c.estado}`, module: 'citas', id: c.id });
            if (DB.can('recetas')) for (const r of state.db.recetas.filter(r => r.paciente === id)) entries.push({ fecha: r.fecha, label: `Receta óptica · ${nameOf('usuarios', r.optometrista)}`, module: 'recetas', id: r.id });
            if (DB.can('pedidos')) for (const o of state.db.pedidos.filter(o => o.paciente === id)) entries.push({ fecha: o.fecha, label: `${o.numero} · ${money(o.total)} · ${o.estado}`, module: 'pedidos', id: o.id });
            body += entries.sort((a, b) => b.fecha.localeCompare(a.fecha)).map(e => `<div class="history-item clickable" role="button" tabindex="0" data-action="open-detail" data-module="${e.module}" data-id="${esc(e.id)}" data-from-module="pacientes" data-from-id="${esc(id)}">${esc(e.label)}<br><small>${dateLabel(e.fecha, true)}</small></div>`).join('') || '<p class="subtle">Sin historial disponible para tu rol.</p>';
        }
        let actions = backBtn(back);
        if (DB.can(module, true)) actions += btn('Editar', 'edit-from-detail', 'edit', false, `data-module="${module}" data-id="${esc(id)}"`);
        if (module === 'pacientes') for (const [k, l] of [['citas', 'Nueva cita'], ['recetas', 'Nueva receta'], ['pedidos', 'Nuevo pedido']]) if (DB.can(k, true)) actions += btn(l, 'new-for-patient', k, false, `data-kind="${k}" data-id="${esc(id)}"`);
        if (['citas', 'recetas'].includes(module) && DB.can('pacientes')) actions += btn('Ver paciente', 'open-detail', 'pacientes', false, `data-module="pacientes" data-id="${esc(row.paciente)}"`);
        if (module === 'citas' && DB.can('citas', true) && row.estado === 'Pendiente') actions += btn('Cancelar cita', 'quick-status', 'close', false, `data-id="${esc(id)}" data-status="Cancelada"`) + btn('Marcar atendida', 'quick-status', 'check', true, `data-id="${esc(id)}" data-status="Atendida"`);
        if (module === 'inventario' && DB.can('inventario', true)) actions += btn('Registrar movimiento', 'replenish', 'movement', false, `data-id="${esc(id)}"`);
        showModal(`Detalle de ${singular[module]}`, body, actions);
    }
    function movementForm(product = '') { if (!DB.can('inventario', true)) throw new Error('No tienes permiso para gestionar el stock.'); showModal('Movimiento de inventario', `<div class="form-grid">${select('producto', 'Producto', product, state.db.productos.filter(p => p.activo).map(p => [p.id, `${p.nombre} · ${p.stock} unidades`]), true, true)}${select('tipo', 'Tipo de movimiento', 'Entrada', ['Entrada', 'Salida', 'Ajuste'])}${field('cantidad', 'Cantidad', 1, 'number', true, 'min="0" step="1"')}${field('motivo', 'Motivo', '', 'text', true, 'maxlength="300"', true)}${field('referencia', 'Referencia', '', 'text', false, 'maxlength="100"', true)}<div class="field full field-help">En un ajuste, la cantidad será el stock final del producto.</div></div>`, submitButton('Registrar movimiento'), 'movement-form'); }
    function orderForm(id = '', prefill = {}) {
        if (!DB.can('pedidos', true)) throw new Error('No tienes permiso para crear pedidos.');
        const row = state.db.pedidos.find(o => o.id === id) || prefill; if (row.confirmado) throw new Error('El pedido confirmado no permite editar productos.');
        state.orderItems = (row.items || []).map(i => ({ ...i }));
        const body = `<input type="hidden" name="id" value="${esc(id)}"><div class="form-grid">${select('paciente', 'Paciente', row.paciente, state.db.pacientes.map(p => [p.id, `${p.nombre} ${p.apellidos}`]))}${select('receta', 'Receta (opcional)', row.receta, state.db.recetas.filter(r => r.paciente === row.paciente).map(r => [r.id, `Receta · ${dateLabel(r.fecha)}`]), false)}</div><h3 class="eye-heading">Productos del pedido</h3><div class="order-add"><select id="order-product" class="form-select" aria-label="Producto a agregar"><option value="">Seleccionar producto...</option>${state.db.productos.filter(p => p.activo).map(p => `<option value="${esc(p.id)}">${esc(p.nombre)} · ${money(p.precio)} · Stock: ${p.stock}</option>`).join('')}</select>${btn('Agregar', 'add-order-item', 'plus')}</div><div id="order-lines"></div><div class="order-total"><span>Total</span><span id="order-total">${money(0)}</span></div>`;
        showModal(id ? 'Editar pedido' : 'Nuevo pedido', body, submitButton('Guardar pedido'), 'order-form'); renderOrderLines();
    }
    function renderOrderLines() { $('#order-lines').innerHTML = state.orderItems.map((i, index) => `<div class="order-line"><span>${esc(i.nombre)}<br><small class="subtle">${money(i.precio)} / unidad</small></span><input class="form-control" type="number" min="1" step="1" value="${i.cantidad}" aria-label="Cantidad de ${esc(i.nombre)}" data-item-index="${index}" required><strong>${money(i.precio * i.cantidad)}</strong>${ibtn('Quitar producto', 'remove-order-item', 'close', `data-index="${index}"`)}</div>`).join(''); $('#order-total').textContent = money(state.orderItems.reduce((s, i) => s + i.precio * i.cantidad, 0)); }
    function orderDetail(id, back = null) {
        if (!DB.can('pedidos')) throw new Error('No tienes acceso a los pedidos.');
        const o = state.db.pedidos.find(o => o.id === id); if (!o) throw new Error('Pedido no encontrado.');
        let body = `<dl class="detail-list"><div><dt>Paciente</dt><dd>${esc(nameOf('pacientes', o.paciente))}</dd></div><div><dt>Estado</dt><dd>${badge(o.estado)}</dd></div><div><dt>Fecha</dt><dd>${dateLabel(o.fecha, true)}</dd></div><div><dt>Receta</dt><dd>${o.receta ? esc(o.receta) : 'Sin receta asociada'}</dd></div></dl><div class="table-wrap"><table><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead><tbody>${o.items.map(i => `<tr><td>${esc(i.nombre)}</td><td>${i.cantidad}</td><td>${money(i.precio)}</td><td>${money(i.precio * i.cantidad)}</td></tr>`).join('')}</tbody></table></div><div class="order-total"><span>Total</span><span>${money(o.total)}</span></div>`;
        let actions = backBtn(back);
        if (DB.can('pacientes')) actions += btn('Ver paciente', 'open-detail', 'pacientes', false, `data-module="pacientes" data-id="${esc(o.paciente)}"`);
        if (DB.can('pedidos', true)) {
            if (o.estado === 'Pendiente') actions += btn('Confirmar pedido', 'confirm-order', 'check', true, `data-id="${esc(id)}"`);
            if (o.estado === 'En proceso') actions += btn('Marcar listo', 'status-order', 'check', true, `data-id="${esc(id)}" data-status="Listo"`);
            if (o.estado === 'Listo') actions += btn('Entregar pedido', 'status-order', 'check', true, `data-id="${esc(id)}" data-status="Entregado"`);
            if (['Pendiente', 'En proceso', 'Listo'].includes(o.estado)) actions += btn('Cancelar pedido', 'cancel-order', 'close', false, `data-id="${esc(id)}"`);
        }
        showModal(o.numero, body, actions);
    }
    function settings() {
        const c = state.db.configuracion;
        return heading('Configuración', subtitles.configuracion) + `<div class="tabs"><button class="tab ${state.tab === 'auditoria' ? '' : 'active'}" data-action="settings-tab" data-tab="general">General</button><button class="tab ${state.tab === 'auditoria' ? 'active' : ''}" data-action="settings-tab" data-tab="auditoria">Auditoría</button></div>` + (state.tab === 'auditoria' ? auditView() : `<div class="settings-content"><section class="settings-section"><h2>Datos de la óptica</h2><form id="settings-form"><div class="form-grid">${field('nombre', 'Nombre de la óptica', c.nombre, 'text', true, 'maxlength="40"')}${field('email', 'Email', c.email, 'email')}${field('telefono', 'Teléfono', c.telefono, 'tel', false, 'pattern="[+0-9 ()-]{7,20}"')}${field('direccion', 'Dirección', c.direccion)}${field('moneda', 'Moneda', 'USD', 'text', true, 'readonly')}</div><div style="margin-top:20px">${submitButton('Guardar cambios')}</div></form></section><section class="settings-section"><h2>Copia de seguridad</h2><p>La información se guarda únicamente en este navegador. Conserva una copia antes de borrar los datos del sitio.</p><div class="heading-actions">${btn('Exportar todos los datos', 'backup', 'download')}${btn('Importar copia JSON', 'import', 'movement')}<input type="file" id="import-file" accept="application/json,.json" hidden></div></section><section class="settings-section"><h2>Datos de demostración</h2><p>El acceso y las contraseñas son simulados, no seguros para uso real. Restablecer elimina los cambios de este navegador.</p>${btn('Restablecer demostración', 'reset', 'movement')}</section></div>`);
    }
    function auditView() { const rows = state.db.auditoria; return `<section class="section-panel table-section"><div class="section-head"><h2>Registro de actividad</h2>${btn('Exportar auditoría', 'audit-export', 'download')}</div><div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th></tr></thead><tbody>${rows.slice((state.page - 1) * 10, state.page * 10).map(a => `<tr><td>${dateLabel(a.fecha, true)}</td><td>${esc(a.usuario)}</td><td>${esc(a.accion)}</td></tr>`).join('')}</tbody></table></div><div class="table-footer"><span>${rows.length} acciones · Página ${state.page}</span><div class="pagination">${ibtn('Página anterior', 'audit-prev', 'left', state.page === 1 ? 'disabled' : '')}${ibtn('Página siguiente', 'audit-next', 'chevron', state.page * 10 >= rows.length ? 'disabled' : '')}</div></div></section>`; }
    const soldOrders = orders => orders.filter(o => o.confirmado && o.estado !== 'Cancelado');
    const costOf = item => (state.db.productos.find(p => p.id === item.producto)?.compra || 0) * item.cantidad;
    function monthlySales(orders, n = 6) {
        const now = new Date();
        const months = Array.from({ length: n }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1); return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleDateString('es-EC', { month: 'short' }).replace('.', ''), ventas: 0, margen: 0 }; });
        for (const o of soldOrders(orders)) { const m = months.find(m => m.key === o.fecha.slice(0, 7)); if (m) { m.ventas += o.total; m.margen += o.items.reduce((sum, i) => sum + i.cantidad * i.precio - costOf(i), 0); } }
        return months;
    }
    function productStats(orders) {
        const map = new Map();
        for (const o of soldOrders(orders)) for (const i of o.items) { const r = map.get(i.producto) || { nombre: i.nombre, unidades: 0, ingresos: 0, costo: 0 }; r.unidades += i.cantidad; r.ingresos += i.cantidad * i.precio; r.costo += costOf(i); map.set(i.producto, r); }
        return [...map.values()].map(r => ({ ...r, margen: r.ingresos - r.costo, pct: r.ingresos ? (r.ingresos - r.costo) / r.ingresos * 100 : 0 }));
    }
    function monthChart(orders, withMargin) {
        const months = monthlySales(orders), max = Math.max(1, ...months.map(m => m.ventas));
        return `<section class="section-panel"><div class="section-head"><div><h2>Ventas por mes</h2><p>Últimos 6 meses · pedidos confirmados</p></div></div><div class="mchart">${months.map(m => `<div class="mchart-col"><div class="mchart-bars"><div class="mbar" style="--h:${m.ventas / max * 100}%" title="${esc(m.label)}: ${money(m.ventas)}"></div>${withMargin ? `<div class="mbar alt" style="--h:${Math.max(0, m.margen) / max * 100}%" title="Margen ${esc(m.label)}: ${money(m.margen)}"></div>` : ''}</div><span class="bar-label">${esc(m.label)}</span><small class="mchart-val">${money(m.ventas)}</small>${withMargin ? `<small class="mchart-val alt">${money(m.margen)}</small>` : ''}</div>`).join('')}</div><div class="chart-foot"><span class="legend-dot"></span>Ventas${withMargin ? ' <span class="legend-dot alt"></span>Margen' : ''} · USD</div></section>`;
    }
    function hbarChart(title, subtitle, rows, iconName = 'reportes') {
        const max = Math.max(1, ...rows.map(r => r.value));
        return `<section class="section-panel"><div class="section-head"><div><h2>${esc(title)}</h2><p>${esc(subtitle)}</p></div></div><div class="hbars">${rows.map(r => `<div class="hbar"><div class="hbar-top"><strong>${esc(r.name)}</strong><small>${esc(r.note)}</small></div><div class="hbar-track"><div class="hbar-fill" style="width:${Math.max(2, r.value / max * 100)}%"></div></div></div>`).join('') || empty('Aún no hay ventas confirmadas.', iconName)}</div></section>`;
    }
    const topProductsChart = orders => hbarChart('Productos más vendidos', 'Por unidades · pedidos confirmados', productStats(orders).sort((a, b) => b.unidades - a.unidades || b.ingresos - a.ingresos).slice(0, 5).map(r => ({ name: r.nombre, value: r.unidades, note: `${r.unidades} uds · ${money(r.ingresos)}` })));
    const marginChart = orders => hbarChart('Margen por producto', 'Margen bruto · precio de venta menos costo de compra', productStats(orders).sort((a, b) => b.margen - a.margen).slice(0, 6).map(r => ({ name: r.nombre, value: Math.max(0, r.margen), note: `${money(r.margen)} · ${r.pct.toFixed(0)}%` })));
    function reportOrders() { return state.db.pedidos.filter(o => (!state.from || o.fecha.slice(0, 10) >= state.from) && (!state.to || o.fecha.slice(0, 10) <= state.to)); }
    function reports() {
        let top = heading('Reportes', subtitles.reportes, btn('Exportar CSV', 'report-export', 'download') + btn('Imprimir', 'print', 'print'));
        top += `<div class="tabs">${[['ventas', 'Ventas'], ['margen', 'Margen'], ['stock', 'Stock bajo'], ['estados', 'Pedidos por estado']].map(([value, label]) => `<button class="tab ${state.report === value ? 'active' : ''}" data-action="report-tab" data-tab="${value}">${label}</button>`).join('')}</div>`;
        const orders = reportOrders();
        if (state.report === 'ventas') {
            const sales = orders.filter(o => o.confirmado && o.estado !== 'Cancelado'); const total = sales.reduce((n, o) => n + o.total, 0);
            return top + `<div class="filter-group">${field('from', 'Desde', state.from, 'date')}${field('to', 'Hasta', state.to, 'date')}</div><div class="report-summary">${stat('Ventas confirmadas', money(total), 'reportes', '', 'Total del rango seleccionado')}${stat('Pedidos confirmados', sales.length, 'pedidos', 'sky', 'No incluye cancelados')}${stat('Ticket promedio', money(sales.length ? total / sales.length : 0), 'glasses', 'amber', 'Promedio por pedido')}</div><div class="overview-grid">${monthChart(orders, true)}${topProductsChart(orders)}</div><section class="section-panel table-section"><div class="section-head"><h2>Detalle de ventas</h2></div><div class="table-wrap"><table><thead><tr><th>Pedido</th><th>Fecha</th><th>Paciente</th><th>Total</th><th>Estado</th></tr></thead><tbody>${sales.map(o => `<tr><td>${esc(o.numero)}</td><td>${dateLabel(o.fecha)}</td><td>${esc(nameOf('pacientes', o.paciente))}</td><td>${money(o.total)}</td><td>${badge(o.estado)}</td></tr>`).join('') || `<tr><td colspan="5">${empty('Sin ventas confirmadas en este rango.', 'reportes')}</td></tr>`}</tbody></table></div></section>`;
        }
        if (state.report === 'margen') {
            const rows = productStats(orders).sort((a, b) => b.margen - a.margen); const ing = rows.reduce((n, r) => n + r.ingresos, 0), cost = rows.reduce((n, r) => n + r.costo, 0);
            return top + `<div class="filter-group">${field('from', 'Desde', state.from, 'date')}${field('to', 'Hasta', state.to, 'date')}</div><div class="report-summary">${stat('Ingresos', money(ing), 'reportes', '', 'Ventas confirmadas del rango')}${stat('Costo de ventas', money(cost), 'inventario', 'amber', 'Según precio de compra actual')}${stat('Margen bruto', money(ing - cost), 'check', 'sky', `${ing ? ((ing - cost) / ing * 100).toFixed(1) : '0.0'}% sobre ventas`)}</div><div class="overview-grid">${marginChart(orders)}${monthChart(orders, true)}</div><section class="section-panel table-section"><div class="section-head"><h2>Margen por producto</h2></div><div class="table-wrap"><table><thead><tr><th>Producto</th><th>Unidades</th><th>Ingresos</th><th>Costo</th><th>Margen</th><th>Margen %</th></tr></thead><tbody>${rows.map(r => `<tr><td><strong>${esc(r.nombre)}</strong></td><td>${r.unidades}</td><td>${money(r.ingresos)}</td><td>${money(r.costo)}</td><td>${money(r.margen)}</td><td>${r.pct.toFixed(1)}%</td></tr>`).join('') || `<tr><td colspan="6">${empty('Sin ventas confirmadas en este rango.', 'reportes')}</td></tr>`}</tbody></table></div></section>`;
        }
        if (state.report === 'stock') return top + `<section class="section-panel table-section"><div class="section-head"><h2>Productos por reponer</h2></div><div class="table-wrap"><table><thead><tr><th>Producto</th><th>SKU</th><th>Stock</th><th>Mínimo</th><th>Unidades para mínimo</th></tr></thead><tbody>${state.db.productos.filter(p => p.activo && p.stock <= p.minimo).map(p => `<tr><td>${productCell(p)}</td><td>${esc(p.sku)}</td><td class="stock-number">${p.stock}</td><td>${p.minimo}</td><td>${Math.max(0, p.minimo - p.stock)}</td></tr>`).join('') || `<tr><td colspan="5">${empty('No hay productos por reponer.', 'check')}</td></tr>`}</tbody></table></div></section>`;
        return top + `<section class="section-panel table-section"><div class="section-head"><h2>Distribución de pedidos</h2></div><div class="table-wrap"><table><thead><tr><th>Estado</th><th>Pedidos</th><th>Valor</th></tr></thead><tbody>${['Pendiente', 'En proceso', 'Listo', 'Entregado', 'Cancelado'].map(s => { const rows = state.db.pedidos.filter(o => o.estado === s); return `<tr><td>${badge(s)}</td><td>${rows.length}</td><td>${money(rows.reduce((sum, o) => sum + o.total, 0))}</td></tr>`; }).join('')}</tbody></table></div></section>`;
    }
    function download(filename, text, type = 'application/json') { const url = URL.createObjectURL(new Blob([text], { type })); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
    function csvDownload(filename, rows) { const escapeCSV = value => { let s = String(value ?? ''); if (/^[=+@-]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }; download(filename, '\uFEFF' + rows.map(r => r.map(escapeCSV).join(',')).join('\r\n'), 'text/csv;charset=utf-8'); }
    function confirmModal(title, message, action, id = '', status = '') { showModal(title, `<p>${esc(message)}</p>`, btn('Confirmar', action, 'check', true, `data-id="${esc(id)}" data-status="${esc(status)}"`)); }
    function go(module) { if (!DB.can(module)) throw new Error('No tienes acceso a esta sección.'); if (location.hash === `#${module}`) render(); else location.hash = module; }
    function suggest(q) {
        const box = $('#search-suggest'); if (!box) return; q = q.trim().toLocaleLowerCase();
        if (!q || !DB.can('pacientes')) { box.hidden = true; box.innerHTML = ''; return; }
        const hits = state.db.pacientes.filter(p => [p.nombre, p.apellidos, p.documento, p.telefono].join(' ').toLocaleLowerCase().includes(q)).slice(0, 5);
        box.innerHTML = hits.map((p, i) => `<button type="button" class="suggest-item" data-action="open-detail" data-module="pacientes" data-id="${esc(p.id)}">${avatar(`${p.nombre} ${p.apellidos}`, i)}<span><strong>${esc(p.nombre)} ${esc(p.apellidos)}</strong><small>${esc(p.documento)} · ${esc(p.telefono)}</small></span></button>`).join('') || '<div class="suggest-empty">Sin coincidencias</div>';
        box.hidden = false;
    }
    function copyText(text) {
        const legacy = () => { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } t.remove(); toast(ok ? `Copiado: ${text}` : 'No se pudo copiar.', !ok); };
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => toast(`Copiado: ${text}`), legacy); else legacy();
    }
    const patientLink = id => DB.can('pacientes') ? `<button type="button" class="link-btn" data-action="open-detail" data-module="pacientes" data-id="${esc(id)}">${esc(nameOf('pacientes', id))}</button>` : esc(nameOf('pacientes', id));
    const badgeLink = (status, value = status) => `<button type="button" class="badge-btn" data-action="filter-by" data-value="${esc(value)}" title="Filtrar por ${esc(status)}">${badge(status)}</button>`;
    function afterSave(message) { modal.close(); render(); toast(message); }
    app.addEventListener('submit', e => {
        e.preventDefault(); const form = e.target;
        if (form.getAttribute('id') === 'login-form') { try { const data = new FormData(form); DB.login(data.get('identifier'), data.get('password')); location.hash = 'dashboard'; render(); toast('Bienvenido a Óptica Clara.'); } catch (error) { $('#login-error').textContent = error.message; $('#login-error').classList.add('visible'); } }
        if (form.getAttribute('id') === 'global-search') actionSafe(() => { state.search = new FormData(form).get('q').trim(); state.filter = ''; state.date = ''; state.page = 1; go('pacientes'); });
        if (form.getAttribute('id') === 'settings-form') actionSafe(() => { const data = Object.fromEntries(new FormData(form)); data.nombre = data.nombre.trim(); if (!data.nombre) throw new Error('El nombre es obligatorio.'); DB.transact('configuracion', db => { db.configuracion = { ...data, moneda: 'USD' }; return { action: 'Actualización de datos de la óptica' }; }); render(); toast('Configuración guardada.'); });
    });
    modal.addEventListener('submit', e => {
        e.preventDefault(); const form = e.target;
        try {
            if (!form.checkValidity()) { form.reportValidity(); return; }
            const data = Object.fromEntries(new FormData(form)); for (const key of Object.keys(data)) if (typeof data[key] === 'string') data[key] = data[key].trim();
            if (form.getAttribute('id') === 'record-form') {
                const module = data.module; delete data.module;
                for (const name of ['nombre', 'apellidos', 'documento', 'motivo', 'sku', 'marca', 'contacto', 'username']) if (form.elements.namedItem(name) && !data[name]) throw new Error('Completa los campos obligatorios.');
                if (['usuarios', 'inventario'].includes(module)) data.activo = form.elements.namedItem('activo').checked;
                if (module === 'inventario') for (const key of ['compra', 'precio', 'stock', 'minimo']) data[key] = Number(data[key]);
                if (module === 'recetas') for (const eye of ['od', 'oi']) { data[eye] = {}; for (const key of ['esfera', 'cilindro', 'eje', 'adicion', 'dp']) { data[eye][key] = Number(data[`${eye}_${key}`]); delete data[`${eye}_${key}`]; } }
                if (module === 'pacientes') data.creado = state.db.pacientes.find(p => p.id === data.id)?.creado || new Date().toISOString();
                DB.save(module, data); afterSave('Registro guardado correctamente.');
            }
            if (form.getAttribute('id') === 'order-form') { DB.saveOrder({ ...data, items: state.orderItems }); afterSave('Pedido guardado. Confírmalo para descontar el stock.'); }
            if (form.getAttribute('id') === 'movement-form') { DB.movement({ ...data, cantidad: Number(data.cantidad) }); afterSave('Movimiento registrado y stock actualizado.'); }
        } catch (error) { const box = $('#form-error'); box.textContent = error.message; box.classList.add('visible'); }
    });
    document.addEventListener('click', e => {
        if (!e.target.closest('.global-search')) { const sb = $('#search-suggest'); if (sb) sb.hidden = true; }
        if (e.target.closest('.nav-item')) { $('.sidebar')?.classList.remove('open'); $('.nav-overlay')?.classList.remove('open'); }
        const el = e.target.closest('[data-action]'); if (!el) return; const action = el.dataset.action, id = el.dataset.id;
        actionSafe(() => {
            if (action === 'close-modal') modal.close();
            if (action === 'close-toast') el.closest('.toast-message').remove();
            if (action === 'menu') { $('.sidebar').classList.add('open'); $('.nav-overlay').classList.add('open'); }
            if (action === 'close-menu') { $('.sidebar').classList.remove('open'); $('.nav-overlay').classList.remove('open'); }
            if (action === 'demo-login') { $('#identifier').value = el.dataset.user; $('#password').value = 'Demo1234'; $('#login-form').requestSubmit(); }
            if (action === 'logout') { DB.logout(); state.search = ''; state.filter = ''; state.date = ''; history.replaceState(null, '', '#dashboard'); render(); }
            if (action === 'new') formView(state.module);
            if (action === 'new-appointment') formView('citas');
            if (action === 'new-order') orderForm();
            if (action === 'edit') formView(state.module, id);
            if (action === 'detail') detail(state.module, id);
            if (action === 'copy') copyText(el.dataset.text);
            if (action === 'filter-by') { state.filter = state.filter === el.dataset.value ? '' : el.dataset.value; state.page = 1; const sel = $('#list-filter'); if (sel) sel.value = state.filter; updateRows(); }
            if (action === 'open-detail') { const sb = $('#search-suggest'); if (sb) sb.hidden = true; detail(el.dataset.module, id, el.dataset.fromModule ? { module: el.dataset.fromModule, id: el.dataset.fromId } : null); }
            if (action === 'edit-from-detail') formView(el.dataset.module, id);
            if (action === 'new-for-patient') { const kind = el.dataset.kind; if (kind === 'pedidos') orderForm('', { paciente: id }); else formView(kind, '', { paciente: id }); }
            if (action === 'quick-status') { DB.save('citas', { ...state.db.citas.find(c => c.id === id), estado: el.dataset.status }); afterSave('Estado de la cita actualizado.'); }
            if (action === 'new-on-date') formView('citas', '', { fecha: `${el.dataset.date}T09:00` });
            if (action === 'goto') { state.search = ''; state.filter = ''; state.date = ''; state.page = 1; go(el.dataset.module); }
            if (action === 'sort') { const col = Number(el.dataset.col); if (state.sortCol === col) state.sortDir *= -1; else { state.sortCol = col; state.sortDir = 1; } state.page = 1; updateRows(); }
            if (action === 'product-detail') detail('inventario', id);
            if (action === 'order-detail') orderDetail(id);
            if (action === 'delete') confirmModal('Eliminar registro', 'Esta acción elimina el registro y no se puede deshacer. Los registros con historial asociado están protegidos.', 'delete-confirm', id);
            if (action === 'delete-confirm') { DB.remove(state.module, id); afterSave('Registro eliminado.'); }
            if (action === 'prev-page') { state.page = Math.max(1, state.page - 1); updateRows(); }
            if (action === 'next-page') { state.page++; updateRows(); }
            if (action === 'inventory-tab') { state.tab = el.dataset.tab; state.page = 1; render(); }
            if (action === 'settings-tab') { state.tab = el.dataset.tab; state.page = 1; render(); }
            if (action === 'report-tab') { state.report = el.dataset.tab; render(); }
            if (action === 'replenish') movementForm(id);
            if (action === 'new-movement') movementForm();
            if (action === 'movement-prev' || action === 'audit-prev') { state.page = Math.max(1, state.page - 1); render(); }
            if (action === 'movement-next' || action === 'audit-next') { state.page++; render(); }
            if (action === 'goto-inventory' || action === 'alerts') { state.filter = action === 'alerts' ? 'bajo' : ''; state.search = ''; state.tab = 'productos'; go('inventario'); }
            if (action === 'cal-view') { state.view = el.dataset.view; state.page = 1; render(); }
            if (action === 'cal-day') { state.view = 'semana'; state.cursor = el.dataset.date; updateRows(); $$('[data-action="cal-view"]').forEach(b => { b.classList.toggle('active', b.dataset.view === 'semana'); }); }
            if (action === 'cal-prev' || action === 'cal-next') { const n = action === 'cal-next' ? 1 : -1; const c = state.cursor || DB.today(); if (state.view === 'semana') state.cursor = addDays(c, 7 * n); else { const d = new Date(c.slice(0, 7) + '-01T12:00'); d.setMonth(d.getMonth() + n); state.cursor = ymd(d); } updateRows(); }
            if (action === 'cal-today') { state.cursor = DB.today(); updateRows(); }
            if (action === 'choose-date') { if (DB.can('citas')) { state.date = DB.today(); state.cursor = DB.today(); go('citas'); } else toast(dateLabel(DB.today())); }
            if (action === 'add-order-item') { const product = state.db.productos.find(p => p.id === $('#order-product').value); if (!product) throw new Error('Selecciona un producto.'); const item = state.orderItems.find(i => i.producto === product.id); if ((item?.cantidad || 0) + 1 > product.stock) throw new Error('Stock insuficiente.'); if (item) item.cantidad++; else state.orderItems.push({ producto: product.id, nombre: product.nombre, precio: product.precio, cantidad: 1 }); renderOrderLines(); }
            if (action === 'remove-order-item') { state.orderItems.splice(Number(el.dataset.index), 1); renderOrderLines(); }
            if (action === 'confirm-order') confirmModal('Confirmar pedido', 'Se descontará el stock y se registrarán automáticamente las salidas de inventario.', 'confirm-order-final', id);
            if (action === 'confirm-order-final') { DB.confirmOrder(id); afterSave('Pedido confirmado. Stock y movimientos actualizados.'); }
            if (action === 'status-order') { DB.orderStatus(id, el.dataset.status); afterSave('Estado del pedido actualizado.'); }
            if (action === 'cancel-order') confirmModal('Cancelar pedido', 'Si el pedido está confirmado, sus productos volverán al inventario.', 'cancel-order-final', id);
            if (action === 'cancel-order-final') { DB.orderStatus(id, 'Cancelado'); afterSave('Pedido cancelado. Se devolvió el stock cuando correspondía.'); }
            if (action === 'export') { if (!DB.can(state.module)) throw new Error('Acceso restringido.'); const rows = filteredRows(); const keys = Object.keys(rows[0] || {}).filter(k => k !== 'password'); csvDownload(`optica-${state.module}.csv`, [keys, ...rows.map(r => keys.map(k => typeof r[k] === 'object' ? JSON.stringify(r[k]) : r[k]))]); toast('Archivo exportado.'); }
            if (action === 'backup') { if (!DB.can('configuracion')) throw new Error('Acceso restringido.'); DB.audit('Exportación de copia de seguridad'); download(`optica-clara-${DB.today()}.json`, JSON.stringify(DB.read(), null, 2)); }
            if (action === 'raw-export') download('optica-recuperacion.json', localStorage.getItem('db_optica') || '{}');
            if (action === 'audit-export') { if (!DB.can('configuracion')) throw new Error('Acceso restringido.'); csvDownload('auditoria.csv', [['Fecha', 'Usuario', 'Acción'], ...state.db.auditoria.map(a => [a.fecha, a.usuario, a.accion])]); }
            if (action === 'print') window.print();
            if (action === 'report-export') {
                if (!DB.can('reportes')) throw new Error('Acceso restringido.');
                if (state.report === 'ventas') csvDownload('ventas.csv', [['Pedido', 'Fecha', 'Paciente', 'Total', 'Estado'], ...reportOrders().filter(o => o.confirmado && o.estado !== 'Cancelado').map(o => [o.numero, o.fecha, nameOf('pacientes', o.paciente), o.total, o.estado])]);
                if (state.report === 'margen') csvDownload('margen.csv', [['Producto', 'Unidades', 'Ingresos', 'Costo', 'Margen', 'Margen %'], ...productStats(reportOrders()).map(r => [r.nombre, r.unidades, r.ingresos.toFixed(2), r.costo.toFixed(2), r.margen.toFixed(2), r.pct.toFixed(1)])]);
                if (state.report === 'stock') csvDownload('stock-bajo.csv', [['SKU', 'Producto', 'Stock', 'Mínimo'], ...state.db.productos.filter(p => p.activo && p.stock <= p.minimo).map(p => [p.sku, p.nombre, p.stock, p.minimo])]);
                if (state.report === 'estados') csvDownload('pedidos-por-estado.csv', [['Estado', 'Cantidad', 'Valor'], ...['Pendiente', 'En proceso', 'Listo', 'Entregado', 'Cancelado'].map(s => { const rows = state.db.pedidos.filter(o => o.estado === s); return [s, rows.length, rows.reduce((n, o) => n + o.total, 0)]; })]);
            }
            if (action === 'import') $('#import-file').click();
            if (action === 'reset' || action === 'fatal-reset') confirmModal('Restablecer datos', 'Se borrarán todos los cambios y se restaurarán los datos de demostración. Descarga una copia antes de continuar.', 'reset-final');
            if (action === 'reset-final') { if (state.user && !DB.can('configuracion')) throw new Error('Acceso restringido.'); DB.write(DB.seed()); sessionStorage.removeItem('optica_session'); modal.close(); render(); toast('Datos de demostración restablecidos.'); }
            if (action === 'import-final') { if (!DB.can('configuracion')) throw new Error('Acceso restringido.'); DB.write(state.pendingImport); state.pendingImport = null; sessionStorage.removeItem('optica_session'); modal.close(); render(); toast('Copia importada. Inicia sesión nuevamente.'); }
        });
    });
    app.addEventListener('input', e => {
        if (e.target.id === 'list-search') { state.search = e.target.value; state.page = 1; updateRows(); }
        if (e.target.name === 'q' && e.target.closest('#global-search')) suggest(e.target.value);
    });
    app.addEventListener('change', e => {
        if (e.target.id === 'list-filter') { state.filter = e.target.value; state.page = 1; updateRows(); }
        if (e.target.id === 'agenda-date') { state.date = e.target.value; state.page = 1; updateRows(); }
        if (['f-from', 'f-to'].includes(e.target.id)) { const name = e.target.name; state[name] = e.target.value; if (state.from && state.to && state.from > state.to) { toast('La fecha inicial no puede ser posterior a la final.', true); state[name] = ''; } render(); }
        if (e.target.id === 'import-file' && e.target.files[0]) { const file = e.target.files[0]; if (file.size > 5000000) { toast('La copia supera el límite de 5 MB.', true); return; } const reader = new FileReader(); reader.onload = () => { actionSafe(() => { const data = JSON.parse(reader.result); if (data.version !== 1 || DB.TABLES.some(t => !Array.isArray(data[t])) || !data.configuracion || !data.usuarios.some(u => u.activo && u.rol === 'Administrador')) throw new Error('La copia no tiene una estructura válida o no contiene un administrador activo.'); state.pendingImport = data; confirmModal('Importar copia de seguridad', 'Se reemplazarán todos los datos actuales. La sesión se cerrará después de importar.', 'import-final'); }); }; reader.onerror = () => toast('No se pudo leer el archivo.', true); reader.readAsText(file); }
    });
    modal.addEventListener('change', e => {
        if (e.target.name === 'paciente' && $('#order-form')) { const patient = e.target.value; const options = state.db.recetas.filter(r => r.paciente === patient); $('#f-receta').innerHTML = '<option value="">Sin receta</option>' + options.map(r => `<option value="${esc(r.id)}">Receta · ${dateLabel(r.fecha)}</option>`).join(''); }
        if (e.target.dataset.itemIndex !== undefined) { const index = Number(e.target.dataset.itemIndex); const quantity = Number(e.target.value); if (!Number.isInteger(quantity) || quantity < 1) { e.target.reportValidity(); return; } state.orderItems[index].cantidad = quantity; renderOrderLines(); }
    });
    document.addEventListener('dragstart', e => { const ev = e.target.closest?.('.cal-event[draggable="true"]'); if (ev) { e.dataTransfer.setData('text/plain', ev.dataset.id); e.dataTransfer.effectAllowed = 'move'; } });
    document.addEventListener('dragover', e => { const day = e.target.closest?.('.cal-day'); if (day) { e.preventDefault(); $$('.cal-day.drop').forEach(d => d !== day && d.classList.remove('drop')); day.classList.add('drop'); } });
    let pendingDrop = null;
    const runDrop = () => {
        if (!pendingDrop) return; const { id, date } = pendingDrop; pendingDrop = null;
        actionSafe(() => {
            const cita = state.db.citas.find(c => c.id === id); if (!cita || cita.fecha.startsWith(date)) return;
            DB.save('citas', { ...cita, fecha: date + cita.fecha.slice(10) }); afterSave('Cita reprogramada.');
        });
    };
    document.addEventListener('dragend', () => { $$('.cal-day.drop').forEach(d => d.classList.remove('drop')); setTimeout(runDrop, 0); });
    document.addEventListener('drop', e => {
        const day = e.target.closest?.('.cal-day'); if (!day) return; e.preventDefault(); day.classList.remove('drop');
        pendingDrop = { id: e.dataTransfer.getData('text/plain'), date: day.dataset.date };
        setTimeout(runDrop, 300);
    });
    document.addEventListener('keydown', e => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-action][role="button"], tr.row-click, th.sortable')) { e.preventDefault(); e.target.click(); return; }
        const typing = e.target.matches?.('input, textarea, select');
        if (!modal.open && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
            if (e.key === 'n') { const nb = $('[data-action="new"]'); if (nb) { e.preventDefault(); nb.click(); } }
            if (e.key === 'ArrowRight') $('[data-action="next-page"]:not([disabled])')?.click();
            if (e.key === 'ArrowLeft') $('[data-action="prev-page"]:not([disabled])')?.click();
        }
        if (e.key === '/' && !modal.open && !typing) { const input = $('#list-search') || $('#global-search input'); if (input) { e.preventDefault(); input.focus(); } }
        if (e.key === 'Escape') { const sb = $('#search-suggest'); if (sb) sb.hidden = true; }
    });
    modal.addEventListener('click', e => { if (e.target === modal && !modal.querySelector('form')) modal.close(); });
    window.addEventListener('hashchange', () => { if (modal.open) modal.close(); state.page = 1; state.tab = 'productos'; state.sortCol = -1; state.sortDir = 1; render(); });
    window.addEventListener('storage', () => { if (modal.open) modal.close(); render(); toast('Datos actualizados desde otra ventana.'); });
    render();
})();