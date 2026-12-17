# Plan de desarrollo · Lauburu Glamping

Documento vivo del alcance, las reglas de negocio y las fases del producto. Describe lo que el repositorio implementa y lo que queda por confirmar; no sustituye las validaciones del cliente ni las pruebas del sistema.

## 1. Objetivo y alcance

Desarrollar el sitio de reservas de Lauburu Glamping, un alojamiento privado en la Vereda Cuchilla del Salado, Manizales, para un grupo de hasta seis huéspedes en la capacidad base. El sitio presenta el alojamiento y permite consultar disponibilidad, cotizar y reservar; la estadía puede incluir mascotas, acompañantes adicionales y cabalgata según las reglas vigentes.

La aplicación no tiene panel web de administración. Las tareas administrativas se ejecutan mediante comandos del backend. Después del pago, la persona titular debe enviar antes de la llegada una foto o PDF del documento de identidad de cada huésped registrado. Los archivos se remiten al correo administrativo y no se conservan en el servidor; en la reserva solo se registra si cada documento fue recibido.

## 2. Stack y arquitectura

- Monorepo con npm workspaces: `frontend/` (`@lauburu/frontend`) y `backend/` (`@lauburu/backend`).
- Frontend: Next.js App Router, React, TypeScript y Tailwind CSS. Las versiones vigentes están en `frontend/package.json`.
- Backend: paquete TypeScript sin servidor propio; contiene el esquema y acceso a PostgreSQL con Drizzle, reglas de precios, reservas, pagos, correo y comandos de administración.
- Pruebas del backend: Vitest. Comandos raíz: `npm run lint`, `npm run test` y `npm run build`.
- El frontend consume la lógica y la base de datos a través de `@lauburu/backend`; no debe implementar reglas de negocio ni conectarse directamente a la BD desde componentes.
- Las rutas API del frontend son delgadas y delegan al backend.

**Decisión pendiente de despliegue:** `CLAUDE.md` menciona Vercel, mientras que `backend/README.md` describe Netlify y existe `frontend/netlify.toml`. Confirmar el proveedor objetivo y mantener documentación, configuración y variables de entorno alineadas antes de definir el procedimiento de producción.

## 3. Modelo de datos principal

El esquema está en `backend/src/db.ts`; las migraciones están en `backend/drizzle/`.

- `configuracion`: tarifas, capacidad, horarios, duración del hold, versión de términos y TRM de respaldo.
- `temporadas`, `festivos` y `ajustes_fecha`: reglas de calendario, precios y bloqueos.
- `codigos_descuento`: descuentos porcentuales y sus límites de uso y vigencia.
- `reservas`: fechas, huéspedes, datos del titular, desglose, estado, origen y, opcionalmente, cabalgata.
- Servicios y `cupos_servicio`: catálogo y capacidad diaria de cabalgatas.
- Pagos y eventos de pasarela: estado del pago, TRM aplicada e idempotencia de eventos.

No añadir tablas ni duplicar información hasta comprobar que el modelo existente no cubre el requisito. La migración `0002_reservas_sin_cruce.sql` es manual y contiene la restricción crítica de reservas sin cruce.

## 4. Reglas de negocio no negociables

1. **Tarifas:** el servidor calcula el total con `backend/src/precios.ts`. Nunca confiar en montos enviados por el cliente.
2. **Fechas:** almacenar noches como `DATE` en `America/Bogota`, con llegada inclusiva y salida exclusiva.
3. **Disponibilidad:** toda reserva pasa por la restricción anti doble reserva de PostgreSQL. No eliminarla ni eludirla.
4. **Hold:** la reserva pendiente aparta las fechas durante el plazo configurado mientras se completa el pago.
5. **Confirmación:** solo un webhook válido confirma un pago. La página de retorno solo consulta y muestra el estado.
6. **Webhooks:** validar firma; responder `401` si falla; procesar cada `id_evento` de forma idempotente; comparar monto y moneda; confirmar en transacción; enviar correos después del commit.
7. **Cabalgata:** sus cupos se apartan con el hold y se vuelven a verificar al confirmar el pago, dentro de la transacción común de `confirmarReserva`.
8. **Montos y divisas:** COP se representa como entero. PayPal cobra en USD usando la TRM guardada para ese pago.
9. **Entradas:** validar en servidor con Zod. No registrar datos personales completos ni datos de tarjetas.
10. **Secretos:** solo en variables de entorno; nunca en código, logs ni componentes de cliente.
11. **Correo y archivos:** los correos al huésped y al administrador se envían después del commit. Se requiere un archivo de identidad por cada persona de la reserva antes de la llegada; se envía al correo administrativo y no se almacena en el servidor.

## 5. Estado visible en el repositorio

Las siguientes piezas ya tienen implementación en el código; su presencia no sustituye una validación de aceptación en producción:

- Página principal, página de reservas, confirmación por código y términos.
- Calendario y disponibilidad mediante `frontend/app/api/calendario/route.ts`.
- Flujo de cotización y reserva en `backend/src/reservas.ts` y lógica de tarifas en `backend/src/precios.ts`.
- Integraciones de pagos Bold y PayPal, sus webhooks y la lógica común de pagos.
- Comandos administrativos para gestionar reservas, códigos de descuento y cabalgatas.
- Pruebas Vitest para tarifas, reservas, pagos, moneda, Bold, servicios, pedidos y administración.

Hay contenido marcado con `TODO(cliente)` en la interfaz, como confirmar inclusiones, experiencias, información práctica, historia y material fotográfico. Antes de publicar, verificar cada afirmación y reemplazar los marcadores por contenido y recursos aprobados.

## 6. Fases de trabajo

### Fase 0 · Decisiones y contenido

- Confirmar proveedor de despliegue (Vercel o Netlify) y actualizar la documentación/configuración correspondiente.
- Confirmar inclusiones, condiciones de mascotas, horarios, experiencia de cabalgata y textos legales.
- Recibir y aprobar fotografías, logo y otros recursos de marca; verificar licencias y créditos.
- Revisar la vigencia de datos regulatorios, incluido el RNT, antes de publicar o renovar contenido.

### Fase 1 · Sitio público y accesibilidad

- Completar contenido de inicio, alojamiento, ubicación, preguntas frecuentes y contacto.
- Sustituir marcadores de fotos por imágenes optimizadas con texto alternativo, tamaños adecuados y créditos cuando aplique.
- Revisar navegación móvil, teclado, foco visible, contraste y preferencias de movimiento reducido.

### Fase 2 · Reserva y tarifas

- Validar cotización y disponibilidad en los límites de fechas, temporadas, festivos, bloqueos, huéspedes y mascotas.
- Probar holds vencidos, reservas concurrentes y conflictos de fechas contra PostgreSQL.
- Verificar descuentos y cupos de cabalgata, incluidos los cambios de capacidad mientras hay un pago pendiente.

### Fase 3 · Pagos y comunicaciones

- Probar Bold y PayPal en sus ambientes de prueba y luego con el procedimiento aprobado para producción.
- Verificar firmas, eventos repetidos, monto, moneda, rechazo, reembolso y reintentos de webhook.
- Confirmar que la reserva solo cambia a confirmada después del webhook y que los correos se envían después del commit.
- Probar la carga obligatoria de documentos de todos los huéspedes (adultos y menores), los envíos parciales y sus reintentos, sin almacenamiento persistente de los archivos.

### Fase 4 · Operación y salida a producción

- Preparar PostgreSQL, aplicar migraciones en las bases requeridas y revisar variables de entorno sin exponer secretos.
- Configurar dominio, TLS, webhooks y alertas según el proveedor de despliegue confirmado.
- Ejecutar `npm run lint`, `npm run test` y `npm run build`; completar pruebas manuales del recorrido de reserva y pago.
- Validar textos, precios, disponibilidad y contacto en el entorno de producción.

## 7. Criterios de aceptación

- El cliente puede consultar disponibilidad y recibir una cotización calculada en el servidor.
- No se pueden confirmar reservas con noches superpuestas ni superar la capacidad de cabalgata.
- Un retorno del navegador no confirma un pago; solo un webhook verificado puede hacerlo.
- Los eventos repetidos no duplican confirmaciones ni correos.
- Cada huésped registrado debe tener un documento válido según su categoría y debe enviar su archivo antes de la llegada; los estados de recepción no exponen números de documento en la página pública.
- La interfaz funciona en móvil y escritorio, cumple las reglas de `REGLAS_WEB.md` y no publica contenido pendiente de aprobación.
- Los comandos de lint, pruebas y build pasan; las pruebas que requieren PostgreSQL se ejecutan contra una base exclusiva de pruebas, nunca contra producción.

## 8. Referencias de mantenimiento

- Reglas de interfaz: `REGLAS_WEB.md`.
- Identidad verbal y visual: `DESIGN.md`.
- Reglas de trabajo, seguridad y negocio: `CLAUDE.md`.
- Esquema y lógica: `backend/src/` y `backend/drizzle/`.
- Instrucciones locales: `README.md`, `backend/README.md` y `frontend/README.md`.

## 9. Plan de seguridad OWASP Top 10:2025

Usar [OWASP Top 10:2025](https://owasp.org/Top10/2025/) como referencia. El mapeo siguiente es un plan de trabajo, no una certificación ni una auditoría completa.

| Riesgo | Alcance del proyecto y trabajo pendiente |
| --- | --- |
| A01 Broken Access Control | No existe panel administrativo web. Revisar acceso por código y correo a reservas, páginas de confirmación y comandos administrativos; probar autorización y exposición de datos. |
| A02 Security Misconfiguration | Se añaden cabeceras HTTP de seguridad. Confirmar proveedor de despliegue, TLS y cabeceras del edge; definir CSP después de inventariar PayPal, Bold, fuentes e iframes. |
| A03 Software Supply Chain Failures | La auditoría npm actual no reporta vulnerabilidades de producción; el árbol completo tiene 1 crítica y 11 moderadas en dependencias de desarrollo. Revisar y actualizar dependencias sin forzar cambios mayores no validados. |
| A04 Cryptographic Failures | Verificar TLS de PostgreSQL, almacenamiento y rotación de secretos, datos personales en tránsito y retención; mantener las firmas de webhooks y evitar registrar documentos o datos de tarjetas. |
| A05 Injection | Revisar validación Zod, consultas parametrizadas y límites de entradas en rutas, acciones de servidor, correos y comandos administrativos. |
| A06 Insecure Design | Preservar el cálculo de precios en servidor, la restricción anti doble reserva y la confirmación solo por webhook. Se limita el tamaño de cuerpos webhook y el rate limiter requiere base de datos en producción. |
| A07 Authentication Failures | Verificar que los flujos de reserva no se usen como autenticación general, que los códigos de confirmación no expongan datos y que los accesos operativos se protejan fuera de la aplicación. |
| A08 Software or Data Integrity Failures | Revisar firmas, idempotencia, monto/moneda y límites de confianza de eventos de Bold y PayPal; revisar dependencias y el proceso de migración/despliegue. |
| A09 Security Logging and Alerting Failures | Auditar logs y alertas para incidentes y fallas de pago sin incluir secretos, payloads sensibles, documentos, tarjetas ni datos personales completos. |
| A10 Mishandling of Exceptional Conditions | Probar fallas, timeouts y reintentos de BD, correo y pasarelas; confirmar que los errores no filtren datos y que las operaciones financieras mantengan sus invariantes. |

El hardening inicial cubre cabeceras HTTP, lectura limitada de webhooks y fallo cerrado del rate limiter sin base de datos en producción. La auditoría de dependencias, la revisión por riesgo y las pruebas de aceptación restantes siguen pendientes; ejecutar `npm audit`, `npm run lint`, `npm run test` y `npm run build` en cada tanda.
