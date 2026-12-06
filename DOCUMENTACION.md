# Documento técnico

## Arquitectura
Aplicación frontend de JavaScript moderno con Bootstrap 5 vía CDN y estilos semánticos propios. Scripts clásicos con rutas relativas permiten abrir `index.html` mediante `file://`. La página TanStack de Lovable incorpora la misma aplicación en un iframe de origen local; no agrega backend ni autenticación real.

- `db.js`: seed, lectura, escritura, permisos y reglas transaccionales.
- `app.js`: navegación por fragmento, renderizado seguro, búsqueda, paginación, formularios, mensajes y exportaciones.
- `assets.js`: URL de fotografía de la montura. En el paquete descargable la imagen se incluye localmente.
- `style.css`: tokens de color oklch, tipografía, estados, botones y adaptación móvil.

## Persistencia JSON
`db_optica` es la copia canónica versionada: `{ version:1, usuarios:[], pacientes:[], citas:[], recetas:[], productos:[], proveedores:[], movimientos:[], pedidos:[], auditoria:[], configuracion:{} }`.
Se mantienen además las claves `db_usuarios`, `db_pacientes`, `db_citas`, `db_recetas`, `db_productos`, `db_proveedores`, `db_movimientos`, `db_pedidos`, `db_auditoria`, `db_configuracion` mediante `localStorage.setItem(clave, JSON.stringify(datos))`. No deben editarse las claves espejo manualmente: la aplicación lee el documento canónico.

La primera apertura genera cuatro usuarios, seis pacientes, cuatro citas del día local, una receta, seis productos, dos proveedores, tres pedidos y movimientos de los pedidos confirmados. Los saldos demo ya reflejan esas salidas. Las recetas contienen objetos `od` y `oi` con `esfera`, `cilindro`, `eje`, `adicion`, `dp`. Los pedidos guardan productos y precios como instantánea, subtotal de línea y total calculado. Los movimientos contienen tipo, cantidad, diferencia cuando corresponde, motivo, referencia, usuario y fecha.

Una operación carga un documento, valida permisos, calcula todos los cambios y guarda una sola instantánea lógica. Ante cuota o bloqueo, intenta restaurar las claves anteriores y muestra un error. Una lectura corrupta no se reemplaza silenciosamente; ofrece descargarla y restablecer. Las pestañas reciben el evento `storage` y refrescan su vista. LocalStorage no proporciona concurrencia transaccional entre pestañas: evita editar simultáneamente.

## Sesión y seguridad simuladas
`optica_session` en SessionStorage contiene usuario, nombre y rol, nunca contraseña. El seed y los cambios de contraseña usan Base64 de `demo:contraseña`, una codificación reversible **no criptográfica**. Se vuelve a consultar la cuenta local activa al comprobar cada acción. Los menús y funciones comprueban permisos. Un usuario puede manipular el código o el almacenamiento; este prototipo **no protege información sensible** y no debe usarse en producción.

Los perfiles (nombre y rol) están dentro de cada usuario. El administrador accede a todo. El optometrista gestiona pacientes, citas y recetas, y consulta inventario. El vendedor gestiona pacientes y pedidos, y consulta inventario. Inventario gestiona productos, movimientos y proveedores. Todos disponen de un panel limitado a información autorizada.

Las salidas dinámicas usan escape HTML; formularios validan campos, email, teléfono, números, rangos de receta y stock entero no negativo. Las exportaciones CSV neutralizan fórmulas. Se evitan eliminaciones de registros vinculados; productos con historial se desactivan. No se permite eliminar la cuenta actual ni dejar el sistema sin administrador activo. El acceso inactivo se rechaza. La importación está limitada a 5 MB y requiere un administrador activo; es solo para copias de confianza.

## Pedidos y stock
Guardar un pedido no modifica stock. Confirmar valida todas las cantidades y agrega una salida por producto; no permite doble confirmación. Los productos repetidos se consolidan. Cancelar devuelve stock solo si hubo confirmación y solo una vez. La progresión es Pendiente → En proceso (confirmación) → Listo → Entregado; se permite cancelar antes de entregar. Ajuste significa saldo final. El precio de la venta se guarda en el pedido, sin recalcular ventas anteriores si cambia el catálogo.

## Limitaciones
Sin correos, pagos, sincronización, cifrado real, sesiones remotas ni datos clínicos reales. El cierre de la pestaña termina la sesión según el comportamiento del navegador; restaurar pestañas puede restaurar SessionStorage. Borrar datos del sitio elimina la base. Deben guardarse copias JSON. El historial y la auditoría son locales, modificables por quien controle el navegador. El navegador no requiere servidor para la versión descargable, pero el CDN de Bootstrap y las fuentes requieren internet; los estilos propios conservan la interfaz si esos servicios no cargan.
