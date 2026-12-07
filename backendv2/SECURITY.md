# Política de Seguridad – backendv2

## Objetivo

Este documento explica el estado real de seguridad del backend y cómo desplegarlo sin depender de conocimientos profundos del ecosistema Node.js.

La regla principal es separar dos cosas:
- Lo que afecta al runtime de producción.
- Lo que solo afecta herramientas de desarrollo, pruebas o generación de código.

## Estado actual

Revisión del 6 de diciembre de 2026:
- `npm audit` reporta cero vulnerabilidades en el backend y sus dependencias de desarrollo.
- Las dependencias se actualizaron de forma controlada, sin `npm audit fix --force`.
- El frontend también reporta cero vulnerabilidades tras las actualizaciones compatibles.

## Superficies de riesgo reales

### Autenticación

- El proyecto usa `bcrypt` para hashear contraseñas.
- Esto es preferible a cualquier alternativa insegura como almacenar contraseñas en texto plano.
- Si se cambia esta librería, se debe volver a validar el flujo de login, cambio de contraseña y creación de usuarios.

### Subida de archivos

- Las cargas requieren autenticación, tienen límites de tamaño y verifican extensión, MIME y firma básica del archivo.
- Los archivos Excel se limitan a `.xlsx` y 10 MB; el lector limita las hojas a 10 000 filas de datos y 50 columnas.
- Las rutas de subida deben seguir siendo consideradas una superficie de ataque y no exponerse sin autenticación.

### Archivos Excel

- La importación y exportación de Excel usa `exceljs`.
- Esta librería reemplazó a la anterior para evitar arrastrar vulnerabilidades conocidas de `xlsx`.
- Los archivos subidos siguen necesitando validación de tamaño, tipo y contenido.

### Autenticación y permisos

- El endpoint de inicio de sesión tiene un límite de 10 intentos por minuto; además, existe un límite general para la API.
- Los cambios de CIE10 e importaciones quedan reservados al rol administrador.
- La configuración de producción exige `CORS_ORIGINS` explícito y solo acepta orígenes HTTP/HTTPS válidos.
- El JWT del frontend aún se guarda en `localStorage`. Migrarlo a cookies `HttpOnly` requiere definir dominios y protección CSRF; no se cambió en esta iteración.

### Base de datos

- Prisma usa `DATABASE_URL` y el despliegue debe apuntar solo a una base controlada.
- No se debe exponer la base de datos directamente a internet.

## Qué no bloquea la producción

- Vulnerabilidades presentes solo en `devDependencies`.
- Alertas de `eslint`, `jest`, `ts-jest`, `@nestjs/cli` y herramientas parecidas.
- Cambios de auditoría que no aparecen en `npm audit --omit=dev`.

## Cuándo sí actuar

Hay que intervenir si aparece alguno de estos casos:

- `npm audit --omit=dev` vuelve a mostrar vulnerabilidades.
- Se incorpora una nueva dependencia para runtime.
- Se cambia la lógica de autenticación, subida de archivos o importación de Excel.
- Se modifica la versión de Node.js o la cadena de despliegue.

## Criterio de mantenimiento

- Se priorizan vulnerabilidades explotables en runtime.
- No se usa `npm audit fix --force` sin revisar el impacto.
- Las dependencias se actualizan de forma controlada y con build exitoso después de cada cambio.
- Node.js 20 LTS es la línea recomendada para producción.

## Verificación mínima antes de publicar

1. Ejecutar `npm install`.
2. Ejecutar `npx prisma generate`.
3. Ejecutar `npm run build`.
4. Ejecutar `npm audit --omit=dev`.
5. Confirmar que la aplicación arranca con `npm run start:prod`.

## Última revisión

6 de diciembre de 2026
