# Mapa de la demo

Guía interna para la defensa: qué botón corresponde a qué objeto de base de datos y dónde está el código.
No se muestra en la app — en pantalla, la tecla **D** muestra/oculta la referencia técnica de cada pantalla
si necesitas mostrarla en vivo.

## 1. Login

| Acción del usuario | Objeto de BD | Código |
|---|---|---|
| Escribir clave incorrecta (1ra y 2da vez) | `UPDATE usuario SET intentos_fallidos = intentos_fallidos + 1 ...` | `src/controllers/auth.controller.js:34-37` |
| Escribir clave incorrecta (3ra vez) | Trigger **`trg_bloquear_usuario`** (`BEFORE UPDATE OF intentos_fallidos`, pone `bloqueado='S'` cuando `NEW.intentos_fallidos >= 3`) | `sql/panaderia_eft_extras.sql:40-46` |
| Clave correcta | `UPDATE usuario SET intentos_fallidos = 0 ...` | `src/controllers/auth.controller.js:57-60` |
| Desbloquear la cuenta (preparación, no es un botón de la app) | Procedimiento **`sp_desbloquear_usuario`** (con la excepción con nombre `e_usuario_no_existe`) | `sql/panaderia_eft_extras.sql:50-68` |

Formulario: `public/login.html` · lógica: `public/js/login.js:4-23`

## 2. Indicadores

| Acción del usuario | Objeto de BD | Código |
|---|---|---|
| Abrir la pantalla (carga automática) | Función **`pkg_panaderia.fn_total_vendido`** y **`fn_costo_producto`** (una por cada producto, en el mismo `SELECT`) | `src/controllers/indicadores.controller.js:10-19` |
| Abrir la pantalla (carga automática) | Función **`pkg_panaderia.fn_insumos_bajo_minimo`** (conteo) + `SELECT` de detalle de insumos bajo el mínimo | `src/controllers/indicadores.controller.js:21-31` |

Definición de las funciones: `sql/panaderia_ep2_completo.sql:606-639` (package body `pkg_panaderia`).
Frontend: `public/js/indicadores.js:1-26`

## 3. Ventas

| Acción del usuario | Objeto de BD | Código |
|---|---|---|
| Elegir un producto y vender | `DBMS_SESSION.SET_IDENTIFIER` (deja el usuario de la app disponible para el trigger) | `src/controllers/ventas.controller.js:35` / helper en `src/config/oracle.js:30-33` |
| Confirmar la venta | Procedimiento **`pkg_panaderia.sp_vender_producto`** | `src/controllers/ventas.controller.js:42-52` → definición en `sql/panaderia_ep2_completo.sql:642-682` |
| (dentro del mismo `sp_vender_producto`) | Trigger **`trg_subtotal_detalle`** (`BEFORE INSERT`, calcula `subtotal = cantidad * precio_unitario`) | `sql/panaderia_ep2_completo.sql:757-763` |
| (dentro del mismo `sp_vender_producto`) | Trigger **`trg_log_venta`** (de sentencia, `AFTER INSERT ... ON venta`, registra en `log_operacion` con el usuario de la app vía `SYS_CONTEXT('USERENV','CLIENT_IDENTIFIER')`) | `sql/panaderia_eft_extras.sql:149-168` (versión vigente, reemplaza la de `panaderia_ep2_completo.sql:766-782`) |
| Caso de error (stock insuficiente, producto inexistente, cantidad inválida) | `RAISE_APPLICATION_ERROR` dentro del mismo procedimiento, traducido a texto plano | `src/utils/ora-errors.js:3-21` |

Frontend: formulario y resultado en `public/js/ventas.js:20-56`

## 4. Producción

| Acción del usuario | Objeto de BD | Código |
|---|---|---|
| Elegir producto, cantidad y registrar | Procedimiento **`pkg_panaderia.sp_registrar_produccion`** | `src/controllers/produccion.controller.js:43-52` → definición en `sql/panaderia_ep2_completo.sql:684-721` |
| (si algún insumo de la receta cruza el mínimo) | Trigger **`trg_alerta_stock_insumo`** (de fila, `AFTER UPDATE OF stock_actual ON insumo`, solo si cruza el mínimo) | `sql/panaderia_ep2_completo.sql:744-754` |
| Ver las alertas generadas | `SELECT ... FROM alerta_insumo` | `src/controllers/produccion.controller.js:57-65` |
| Caso de error (sin receta, insumos insuficientes, cantidad inválida) | `RAISE_APPLICATION_ERROR`, traducido a texto plano | `src/utils/ora-errors.js:3-21` |

Frontend: `public/js/produccion.js:21-59`

## 5. Reporte

| Acción del usuario | Objeto de BD | Código |
|---|---|---|
| Elegir categoría (o "todas") y ver el reporte | Procedimiento **`sp_reporte_costo_producto`**: cursor con parámetro (`c_insumos`), `RECORD` (`t_insumo_rec`), `VARRAY` (`t_insumos_va`), loops anidados, salida por `SYS_REFCURSOR` | `src/controllers/reportes.controller.js:25-45` → definición en `sql/panaderia_eft_extras.sql:83-142` |

Frontend: `public/js/reportes.js:1-39`

## 6. Auditoría

| Acción del usuario | Objeto de BD | Código |
|---|---|---|
| Abrir la pantalla / recargar | `SELECT` sobre `log_operacion` (alimentada por `trg_log_venta`), fecha convertida de UTC a hora de Chile con `FROM_TZ(...) AT TIME ZONE 'America/Santiago'` | `src/controllers/auditoria.controller.js:9-17` |

Frontend: `public/js/auditoria.js:1-26`

## 7. Encargos (MongoDB, colección `encargos` en `panaderia_db`)

| Acción del usuario | Operación de MongoDB | Código |
|---|---|---|
| Buscar (filtros estado / etiqueta / comuna) | `find()` con filtro armado según los campos usados | `src/controllers/encargos.controller.js:9-21` |
| Crear un encargo nuevo | `insertOne()` | `src/controllers/encargos.controller.js:25-32` |
| Cambiar estado o marcar pagado (menú / casillero en la fila) | `updateOne()` con `$set` | `src/controllers/encargos.controller.js:34-47` |
| Botón "+ total" de una fila | `updateOne()` con `$inc` | `src/controllers/encargos.controller.js:49-64` |
| Botón "quitar obs." de una fila | `updateOne()` con `$unset` | `src/controllers/encargos.controller.js:66-81` |
| Botón "Entregar todos los encargos listos" | `updateMany()` con `$set` | `src/controllers/encargos.controller.js:83-92` |
| Botón "eliminar" de una fila (con confirmación) | `deleteOne()` | `src/controllers/encargos.controller.js:94-106` |
| Botón "Eliminar encargos cancelados" (con confirmación) | `deleteMany()` | `src/controllers/encargos.controller.js:108-119` |

Frontend: `public/js/encargos.js` (filtros y tabla: líneas 46-66; acciones de fila: 74-116; nuevo encargo: 119-154; acciones masivas: 157-185)

## Bonus: bloques PL/SQL de la sección 10 (no están conectados a la app)

Viven solo en `sql/panaderia_ep2_completo.sql`, se corren a mano en SQL Developer si se piden en la defensa:

| Requisito | Código |
|---|---|
| `RECORD` (ficha de un producto) | líneas 464-485 |
| `VARRAY` (estados de venta) | líneas 488-497 |
| `VARRAY` + excepción de usuario con nombre (cargos válidos) | líneas 500-521 |
| Cursor con parámetros + loops anidados (costo de insumos por producto) | líneas 524-547 |
| Excepción predefinida (`NO_DATA_FOUND`) | líneas 550-559 |

La segunda excepción de usuario con nombre del proyecto (`e_usuario_no_existe`) sí está conectada a la app: la dispara `sp_desbloquear_usuario` (`sql/panaderia_eft_extras.sql:50-68`) si se intenta desbloquear un usuario que no existe.
