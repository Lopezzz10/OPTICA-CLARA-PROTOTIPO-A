# Óptica Clara

Prototipo funcional de gestión óptica. Todo se guarda en el navegador: **sin backend, MySQL ni servidor local para la versión independiente**. No uses datos personales reales.

## Abrir sin servidor
Descarga y extrae el paquete `optica-clara.zip`. Abre **index.html** con Chrome, Edge o Firefox. Activa JavaScript y permite el almacenamiento del sitio. No es necesario instalar nada. Bootstrap 5, fuentes y fotografía usan internet; las reglas, formularios y estilos propios funcionan sin ellos. Si tu navegador impide LocalStorage en `file://`, habilítalo o usa otro navegador compatible. La información no se sincroniza entre navegadores ni dispositivos.

## Cuentas demo
Todas usan la contraseña **Demo1234**.

| Usuario | Email | Rol |
|---|---|---|
| admin | admin@optica.demo | Administrador |
| doctor | doctor@optica.demo | Optometrista |
| ventas | ventas@optica.demo | Vendedor |
| stock | stock@optica.demo | Inventario |

## Archivos de la versión independiente
```
index.html
css/
  style.css
js/
  assets.js
  db.js
  app.js
README.md
DOCUMENTACION.md
PRUEBAS.md
```
En el proyecto de Lovable esos archivos se encuentran en `public/optica/`; la página inicial de TanStack muestra exactamente el mismo prototipo. Las pruebas automatizadas están en `src/test/optica-rules.test.ts`.

## Uso
Inicia sesión con una cuenta demo. Crea registros desde cada sección; usa la búsqueda y los filtros de las tablas. Para una venta, selecciona paciente, receta opcional y productos, guarda el pedido y luego abre su detalle para confirmarlo. La confirmación descuenta el stock; una cancelación autorizada lo devuelve una sola vez. Los pedidos entregados no pueden cancelarse. En Configuración puedes exportar una copia JSON, importar una copia válida o restablecer la demostración. El cierre de sesión elimina el acceso de SessionStorage, no los datos.

## Desarrollo de la vista Lovable
La plataforma usa TanStack Start, React y Tailwind. Para desarrollar esta envoltura: `bun install`, `bun run dev`. Para pruebas: `bunx vitest run --maxWorkers=2`. No hace falta este paso para abrir el paquete independiente.
