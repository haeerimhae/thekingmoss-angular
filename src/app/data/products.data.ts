import { Category, Product } from '../core/models';

export const CATEGORIES: Category[] = [
  {
    slug: 'musgo-vivo',
    name: 'Musgo vivo',
    blurb: 'Sphagnum fresco y lleno de color para terrarios, orquídeas y plantas carnívoras.',
    image: 'img/servicio-2.webp',
    icon: 'fa-seedling',
    tone: 'moss',
  },
  {
    slug: 'musgo-deshidratado',
    name: 'Musgo deshidratado',
    blurb: 'Bloques prensados de fibra larga o picada, listos para hidratar.',
    image: 'img/servicio-5.webp',
    icon: 'fa-cubes-stacked',
    tone: 'sage',
  },
  {
    slug: 'plantas-carnivoras',
    name: 'Plantas carnívoras',
    blurb: 'Atrapamoscas, droseras y sarracenias que crecen felices en sphagnum.',
    image: 'img/banda-roja.webp',
    icon: 'fa-leaf',
    tone: 'trap',
  },
  {
    slug: 'sustratos',
    name: 'Sustratos',
    blurb: 'Turba rubia y perlita para que tus raíces respiren y retengan humedad.',
    image: 'img/cat-sustratos.webp',
    icon: 'fa-mound',
    tone: 'straw',
  },
  {
    slug: 'accesorios',
    name: 'Accesorios',
    blurb: 'Lo que necesitas para cultivar, mantener y regar tu musgo.',
    image: 'img/servicio-6.webp',
    icon: 'fa-hand-holding-droplet',
    tone: 'mist',
  },
];

/* productos y precios en soles tomados de thekingmoss.com/productos (dic. 2026).
   Su web solo muestra rangos: los precios marcados "por confirmar" son provisionales, confírmalos con Miguel uwu */
export const PRODUCTS: Product[] = [
  {
    slug: 'bloque-de-fibra',
    name: 'Bloque de fibra',
    category: 'musgo-deshidratado',
    summary: 'Musgo Sphagnum blanco de fibra larga, prensado en bloque.',
    description:
      'Bloque prensado de Sphagnum blanco de fibra larga, cosechado a mano en los Andes de Junín. Retiene mucha agua y su fibra dura bastante. Al ser compacto se guarda y se transporta fácil. Sirve para orquídeas, plantas carnívoras, terrarios, huertos urbanos, arreglos florales y paisajismo; el de 5 Kg rinde para proyectos grandes.',
    image: 'img/prod-bloque-fibra-real.webp',
    // fotos reales enviadas por King Moss (dic. 2026)
    gallery: ['img/fibra-real-pila.webp', 'img/fibra-real-1kg.webp', 'img/fibra-real-bulto.webp', 'img/fibra-real-bultos.webp', 'img/fibra-real-almacen.webp'],
    onSale: true,
    variants: [
      { id: 'bf-1', label: '1 Kg', price: 19.99, size: '33 × 33 × 8 cm', weight: '1 Kg', stock: 45 },
      { id: 'bf-2-5', label: '2.5 Kg', price: 47.99, size: '33 × 33 × 30 cm', weight: '2.5 Kg', stock: 45 }, // precio por confirmar
      { id: 'bf-5', label: '5 Kg', price: 87.99, size: '33 × 33 × 50 cm', weight: '5 Kg', stock: 45 },
    ],
  },
  {
    slug: 'musgo-vivo',
    name: 'Musgo vivo Sphagnum',
    category: 'musgo-vivo',
    summary: 'Sphagnum vivo de colores que guarda la humedad de tus plantas.',
    description:
      'Musgo Sphagnum vivo en tonos verdes, rojos y rosados, recién cosechado. Guarda la humedad, mantiene estable la temperatura del sustrato y protege a tus plantas del calor fuerte, así riegas menos. Las cantidades chicas van en taper transparente y las grandes en balde blanco.',
    image: 'img/prod-musgo-vivo.webp',
    onSale: true,
    variants: [
      { id: 'mv-2', label: '2 L', price: 14.99, size: 'Taper de 2 L', weight: '2 L', stock: 45 },
      { id: 'mv-4', label: '4 L', price: 27.99, size: 'Taper de 4 L', weight: '4 L', stock: 45 }, // precio por confirmar
      { id: 'mv-6', label: '6 L', price: 39.99, size: 'Balde de 6 L', weight: '6 L', stock: 45 },
    ],
  },
  {
    slug: 'perlita',
    name: 'Perlita',
    category: 'sustratos',
    summary: 'Perlita volcánica ultraligera para drenaje y aireación.',
    description:
      'Perlita volcánica premium: un sustrato muy liviano y poroso que mejora el drenaje y deja respirar a las raíces. Evita que la tierra se compacte o se encharque. Ideal para plantas carnívoras, cactus, suculentas, esquejes e hidroponía.',
    image: 'img/prod-perlita.webp',
    variants: [
      { id: 'pe-1', label: '1 Litro', price: 1.49, size: 'Bolsa de 1 L', weight: 'N/D', stock: 45 },
      { id: 'pe-saco', label: '1 Saco', price: 119.99, size: 'Saco', weight: 'N/D', stock: 45 },
    ],
  },
  {
    slug: 'turba-rubia',
    name: 'Turba rubia',
    category: 'sustratos',
    summary: 'Turba orgánica de pH ácido para carnívoras y acidófilas.',
    description:
      'Turba rubia orgánica de pH bajo, sin sales ni minerales. Retiene bien la humedad y ayuda a que las raíces crezcan sanas y parejas. Pensada para plantas carnívoras y acidófilas, tanto para quien empieza como para cultivadores con experiencia.',
    image: 'img/prod-turba-rubia.webp',
    onSale: true,
    variants: [
      { id: 'tr-1', label: '1 L', price: 1.49, size: 'Bolsa de 1 L', weight: 'N/D', stock: 45 },
      { id: 'tr-300', label: '300 L', price: 279.99, size: 'Saco de 300 L', weight: 'N/D', stock: 45 },
    ],
  },
  {
    slug: 'bloque-picado',
    name: 'Bloque picado',
    category: 'musgo-deshidratado',
    summary: 'Musgo Sphagnum blanco picado, prensado en bloque.',
    description:
      'Sphagnum blanco picado en trozos cortos y prensado en bloque. Se mezcla fácil con sustratos y es perfecto para macetas pequeñas, esquejes y semilleros.',
    image: 'img/prod-bloque-picado.webp', // recorte de la foto real del bulto
    variants: [
      { id: 'bp-2-5', label: '2.5 Kg', price: 40, size: '33 × 33 × 25 cm', weight: '2.5 Kg', stock: 45 },
      { id: 'bp-5', label: '5 Kg', price: 80, size: '33 × 33 × 45 cm', weight: '5 Kg', stock: 45 },
    ],
  },
];
