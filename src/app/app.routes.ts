import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', title: 'The King Moss · Musgo Sphagnum de los Andes', loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent) },
  { path: 'nosotros', title: 'Nosotros · The King Moss', loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent) },
  { path: 'productos', title: 'Productos · The King Moss', loadComponent: () => import('./pages/products/products.component').then((m) => m.ProductsComponent) },
  { path: 'productos/:slug', title: 'Producto · The King Moss', loadComponent: () => import('./pages/product-detail/product-detail.component').then((m) => m.ProductDetailComponent) },
  { path: 'carrito', title: 'Mi carrito · The King Moss', loadComponent: () => import('./pages/cart/cart.component').then((m) => m.CartComponent) },
  { path: 'procesar-pedido', title: 'Procesar pedido · The King Moss', loadComponent: () => import('./pages/checkout/checkout.component').then((m) => m.CheckoutComponent) },
  { path: 'contacto', title: 'Contacto · The King Moss', loadComponent: () => import('./pages/contact/contact.component').then((m) => m.ContactComponent) },
  { path: 'mi-cuenta', title: 'Mi cuenta · The King Moss', loadComponent: () => import('./pages/account/account.component').then((m) => m.AccountComponent) },
  { path: 'legal/:page', title: 'Información · The King Moss', loadComponent: () => import('./pages/legal/legal.component').then((m) => m.LegalComponent) },
  { path: 'mi-carrito', redirectTo: 'carrito' },
  { path: 'iniciar-sesion', redirectTo: 'mi-cuenta' },
  { path: 'terminos-y-condiciones', redirectTo: 'legal/terminos-y-condiciones' },
  { path: 'centro-de-ayuda', redirectTo: 'legal/centro-de-ayuda' },
  { path: 'seguridad-y-politica-de-privacidad', redirectTo: 'legal/privacidad' },
  { path: '**', title: 'Página no encontrada · The King Moss', loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent) },
];
