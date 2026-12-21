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
    blurb: 'Turba y mezclas para que tus raíces respiren y retengan humedad.',
    image: 'img/bloque-picado-5k.webp',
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

/* precios y medidas del catálogo anterior: confírmalos con Miguel antes de publicar uwu */
export const PRODUCTS: Product[] = [
  {
    slug: 'bloque-de-fibra',
    name: 'Bloque de fibra',
    category: 'musgo-deshidratado',
    summary: 'Musgo Sphagnum blanco de fibra larga, prensado en bloque.',
    description:
      'Musgo Sphagnum blanco de fibra larga, cosechado a mano en los Andes de Junín y prensado en bloque para que llegue compacto. Al hidratarlo recupera volumen y retiene humedad por más tiempo: ideal para orquídeas, plantas carnívoras y terrarios.',
    image: 'img/bloque-fibra-5k.webp',
    onSale: true,
    variants: [
      { id: 'bf-1', label: '1 Kg', price: 40, size: '33 × 33 × 8 cm', weight: '1 Kg', stock: 45 },
      { id: 'bf-2-5', label: '2.5 Kg', price: 80, size: '33 × 33 × 30 cm', weight: '2.5 Kg', stock: 45 },
      { id: 'bf-5', label: '5 Kg', price: 160, size: '33 × 33 × 50 cm', weight: '5 Kg', stock: 45 },
    ],
  },
  {
    slug: 'bloque-picado',
    name: 'Bloque picado',
    category: 'musgo-deshidratado',
    summary: 'Musgo Sphagnum blanco picado, prensado en bloque.',
    description:
      'Sphagnum blanco picado en trozos cortos y prensado en bloque. Se mezcla fácil con sustratos y es perfecto para macetas pequeñas, esquejes y semilleros.',
    image: 'img/bloque-picado-5k.webp',
    variants: [
      { id: 'bp-2-5', label: '2.5 Kg', price: 40, size: '33 × 33 × 25 cm', weight: '2.5 Kg', stock: 45 },
      { id: 'bp-5', label: '5 Kg', price: 80, size: '33 × 33 × 45 cm', weight: '5 Kg', stock: 45 },
    ],
  },
  {
    slug: 'musgo-vivo',
    name: 'Musgo vivo Sphagnum',
    category: 'musgo-vivo',
    summary: 'Sphagnum vivo de colores, verde, rojo y rosado.',
    description:
      'Musgo Sphagnum vivo en tonos verdes, rojos y rosados, recién cosechado. Se mantiene vivo con agua sin minerales y luz indirecta. Trae vida y color a terrarios, paludarios y macetas de plantas carnívoras.',
    image: 'img/musgo-vivo-18l.webp',
    onSale: true,
    variants: [
      { id: 'mv-1', label: 'Taper 1 L', price: 20, size: 'Taper de 1 L', weight: '1 Kg', stock: 45 },
      { id: 'mv-18', label: 'Balde 18 L', price: 177, size: 'Balde de 18 L', weight: '18 Kg', stock: 45 },
    ],
  },
];
