# Pruebas manuales y aceptación

Cada prueba parte de una copia limpia o de Configuración → Restablecer demostración. Contraseña demo: Demo1234. No se requieren datos reales.

- [ ] Extraer el paquete, abrir index.html directamente y verificar que no requiere instalación ni servidor.
- [ ] Ingresar como admin; ver panel con 6 pacientes, 4 citas, 3 pedidos pendientes y 3 productos con stock bajo.
- [ ] Probar contraseña incorrecta: se muestra error y no se crea sesión. Cerrar sesión: vuelve al formulario.
- [ ] Abrir las diez opciones de menú y confirmar que Inventario es visible. Verificar que no aparece ningún módulo retirado.
- [ ] Crear paciente nuevo con cédula ecuatoriana válida (módulo 10) y única; probar que una cédula inválida se rechaza, editar teléfono, buscar por nombre/documento/teléfono y eliminarlo. No eliminar un paciente con historial.
- [ ] Crear cita con paciente y optometrista, filtrar fecha, editar estado y eliminar la cita de prueba.
- [ ] Crear receta con OD/OI, editarla y eliminarla si no está vinculada. Rechazar eje mayor de 180 y campos requeridos vacíos.
- [ ] Crear proveedor nuevo, editar y eliminar antes de vincular productos.
- [ ] Crear producto con stock 10 y mínimo 5. Editar precio, buscar SKU, filtrar tipo y eliminar producto sin movimientos; desactivar si hay historial.
- [ ] Registrar entrada de 3 unidades; verificar nuevo stock. Registrar salida de 2; verificar stock y movimientos. Ajustar saldo final a 8. Rechazar salida superior al stock.
- [ ] Crear pedido con Montura Aura y cantidad 2: total $178, stock sigue en 3 antes de confirmar. Confirmar: stock 1, estado En proceso y salida de 2 unidades. Consultar db_movimientos en las herramientas del navegador.
- [ ] Intentar confirmar de nuevo: no debe descontar dos veces. Cancelar: stock vuelve a 3 y se registra entrada. No se permite segunda devolución.
- [ ] Crear pedido borrador, editarlo y eliminarlo. Confirmar otro, marcar Listo y Entregado. El pedido entregado no se cancela.
- [ ] Rechazar cantidad cero, decimal y superior al stock. Rechazar receta de otro paciente.
- [ ] Comprobar resaltado rojo del producto cuando stock es menor o igual al mínimo.
- [ ] Probar paginación creando siete pacientes. Buscar un registro que esté fuera de la primera página.
- [ ] Entrar como doctor: pacientes, citas, recetas e inventario de consulta; no pedidos ni administración. Intentar #usuarios: error y regreso al panel.
- [ ] Entrar como ventas: pacientes, pedidos e inventario de consulta; no recetas ni gestión de productos.
- [ ] Entrar como stock: productos, movimientos y proveedores; no pacientes, recetas ni usuarios.
- [ ] Como admin, crear usuario, editar rol y desactivarlo; probar rechazo del login inactivo. No permitir eliminar/desactivar la cuenta actual.
- [ ] Ver reportes, filtrar rango de ventas, revisar stock bajo y distribución de estados. Descargar CSV e imprimir.
- [ ] Cambiar datos de óptica en Configuración; recargar y verificar persistencia. Revisar acciones en auditoría.
- [ ] Exportar JSON, modificar un registro, importar la copia y comprobar restauración tras iniciar sesión nuevamente.
- [ ] Introducir texto como `<img src=x onerror=alert(1)>` en observaciones: debe mostrarse literalmente sin ejecutarse.
- [ ] Bloquear almacenamiento o simular cuota: debe mostrar error, nunca éxito falso. Corromper db_optica: ofrece descargar y restablecer, sin sobrescribir automáticamente.
- [ ] Probar ancho de pantalla de 390 px: abrir/cerrar menú, completar formulario y desplazar tablas sin que toda la página se desborde.

## Pruebas automatizadas
`src/test/optica-rules.test.ts` prueba cuatro roles, bloqueo de escrituras, cierre de sesión, usuarios inactivos, confirmación con stock y movimiento, doble confirmación, consolidación de cantidades, devolución única, stock no negativo, ajuste, receta del paciente y protección del historial. Ejecutar con `bunx vitest run src/test/optica-rules.test.ts src/test/app-routing.test.tsx --maxWorkers=2` en el proyecto de desarrollo.