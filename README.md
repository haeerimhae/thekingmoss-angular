# The King Moss · Tienda en Angular

Rediseño de thekingmoss.com en Angular 18 (componentes standalone y signals).

## Correr en tu compu

```bash
npm install
npm start
```

Abre http://localhost:4200

## Correr con Docker Desktop

```bash
docker compose up --build
```

Abre http://localhost:8080

## Qué tiene

- Inicio, Nosotros, Productos (filtro por categoría, búsqueda y orden), detalle con presentaciones, carrito, procesar pedido, contacto, mi cuenta, términos, centro de ayuda y privacidad.
- Buscador, acceso de clientas, contador del carrito, menú en celular, newsletter, cambio de moneda PEN/USD y pedido por WhatsApp.
- El catálogo está en `src/app/data/products.data.ts` y los datos de la empresa en `src/app/data/site.data.ts`.
- Por ahora el carrito, la cuenta y los pedidos se guardan en el navegador (localStorage) hasta conectar la API.
