# Lecturas para Todos

Aplicación web para consultar el catálogo y los préstamos de una biblioteca. Permite filtrar libros por género, revisar sus copias disponibles y prestadas, y consultar el historial de préstamos de cada usuario con sus fechas de devolución.

Desarrollada con React, Redux, React Router y Tailwind CSS. Utiliza servicios REST y GraphQL simulados con datos de muestra. Toda la información es de consulta y no requiere iniciar sesión.

## Ejecutar el proyecto

Desde la carpeta del proyecto:

```bash
npm install
npm run dev
```

Abre en el navegador la dirección que aparece en la terminal. No es necesario iniciar un backend adicional.

## Pruebas

```bash
npm run test:coverage
npm run test:e2e
```

Las pruebas utilizan Jest, React Testing Library y Cypress.
