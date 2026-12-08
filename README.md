# Sistema de gestión de panadería — EFT Taller de Base de Datos

Proyecto para la Evaluación Final Transversal de Taller de Base de Datos (BDY1103), Duoc UC.
Caso: panadería de Puerto Montt. App full stack sobre Oracle 19c (Docker) y MongoDB Atlas.

## Stack

- Node.js + Express (monolito), frontend en HTML/CSS/JS servidos como estáticos.
- `oracledb` para Oracle, `mongodb` (driver nativo) para Atlas.
- Sesión de login con `express-session` (en memoria).

## Estructura

```
server.js                   arranque de express
src/config/                 pool oracledb, cliente mongodb
src/middlewares/             auth (exige sesión)
src/routes/ + controllers/   una pareja por pantalla
src/utils/ora-errors.js      traduce ORA-20xxx a mensajes claros
public/                      una página por pantalla + css/js
sql/panaderia_ep2_completo.sql   modelo, datos, package y triggers (EP2)
sql/panaderia_eft_extras.sql     tabla usuario, bloqueo, reporte con refcursor (EFT)
sql/preparar_demo.sql            deja los datos listos justo antes de presentar
mongo/panaderia_ep3.mongodb.js   carga inicial de encargos (EP3)
docs/mapa_demo.md                guía interna: pantalla → objeto de BD → archivo:línea
```

## 0. Levantar Oracle en Docker

Si el contenedor ya existe (quedó creado de una sesión anterior):

```bash
docker start oracle-taller
```

Si es la primera vez en esta máquina:

```bash
docker run -d --name oracle-taller -p 1521:1521 \
  -e ORACLE_PASSWORD=<clave_sys_que_elijas> \
  gvenzl/oracle-free:latest
```

Espera un par de minutos a que termine de inicializar (`docker logs -f oracle-taller` hasta que diga que está listo) antes de conectarte o de correr los scripts.

## 1. Base de datos

### Oracle

Conéctate con SQL Developer como `USUARIO_DESARROLLADOR` y ejecuta, **en este orden y completos (F5)**:

1. `sql/panaderia_ep2_completo.sql` — modelo, datos de ejemplo, `pkg_panaderia` y los triggers base.
2. `sql/panaderia_eft_extras.sql` — agrega la tabla `usuario`, el bloqueo de login, el reporte con `SYS_REFCURSOR` y actualiza `trg_log_venta` para que registre el usuario de la app. Es idempotente, se puede volver a correr en la misma sesión.
   - Crea la tabla `usuario` con un usuario de prueba: `admin` / `admin123`.
   - Crea `trg_bloquear_usuario` (bloquea la cuenta al 3er intento fallido) y `sp_desbloquear_usuario` (para repetir la demo).
   - Crea `sp_reporte_costo_producto` (cursor con parámetro, `RECORD`, `VARRAY`, `SYS_REFCURSOR`) para la pantalla de Reporte.
   - Al final deja pruebas de evidencia (bloqueo, desbloqueo, excepción, refcursor) y un `COMMIT`.

Si en algún momento el usuario `admin` queda bloqueado y quieres repetir una prueba puntual:

```sql
BEGIN sp_desbloquear_usuario('admin'); END;
/
```

### MongoDB Atlas

Abre `mongo/panaderia_ep3.mongodb.js` en MongoDB for VS Code (o Compass) contra tu cluster y ejecuta los bloques en orden (0 → 1 → 2 → 3 → 4) para dejar la colección `encargos` en `panaderia_db` con la carga inicial.

## 2. Variables de entorno

```bash
cp .env.example .env
```

Completa en `.env`: `ORACLE_PASSWORD`, `ORACLE_CONNECT_STRING` (ej. `localhost:1521/FREEPDB1`) y `MONGO_URI`. `.env` no se sube a git (ver `.gitignore`).

## 3. Instalar y correr

```bash
npm install
npm start
```

Abre `http://localhost:3000` → redirige a `login.html`. Usuario de prueba: `admin` / `admin123`.

## 4. Antes de presentar

Corre `sql/preparar_demo.sql` completo (F5) contra tu Oracle. Deja los insumos sobre su mínimo (salvo la harina, justo encima para poder cruzarlo en vivo), el usuario `admin` desbloqueado y la tabla de alertas vacía — sin borrar el historial de ventas/producción. Al final muestra el estado de insumos y del usuario para confirmar que quedó listo.

## 5. Pantallas

Cada pantalla tiene oculta una etiqueta con el objeto de base de datos que ejecuta — se muestra/oculta con la tecla **D** (sin botón visible), por si necesitas apoyarte en ella durante la defensa. El detalle completo, con archivo y línea de cada caso, está en `docs/mapa_demo.md`.

1. **Login** — tabla `usuario` + `trg_bloquear_usuario`. 3 claves erróneas bloquean la cuenta.
2. **Indicadores** — `pkg_panaderia.fn_total_vendido`, `fn_costo_producto`, `fn_insumos_bajo_minimo`.
3. **Ventas** — `pkg_panaderia.sp_vender_producto` + `trg_subtotal_detalle` + `trg_log_venta`. Muestra stock antes/después y traduce los errores `ORA-20001`, `ORA-20002`, `ORA-20010`.
4. **Producción** — `pkg_panaderia.sp_registrar_produccion` + `trg_alerta_stock_insumo`. Muestra las alertas generadas en `alerta_insumo`.
5. **Reporte** — `sp_reporte_costo_producto` (cursor con parámetro, loops anidados, `RECORD`, `VARRAY`, `SYS_REFCURSOR`).
6. **Auditoría** — tabla `log_operacion`, alimentada por `trg_log_venta`; fechas convertidas a hora de Chile.
7. **Encargos** — MongoDB: `find` (filtros por estado/etiqueta/comuna), `insertOne`, `updateOne` (`$set`/`$inc`/`$unset`), `updateMany`, `deleteOne`, `deleteMany`.

## Notas

- La clave del usuario se guarda en texto plano: simplificación aceptada para esta demo académica, no usar este esquema en producción.
- `.env` no se sube a git (ver `.gitignore`); usa `.env.example` como plantilla.
