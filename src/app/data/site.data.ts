import { PaymentMethod } from '../core/models';

export const BRAND = 'The King Moss';
export const COMPANY = 'Grupo Empresarial King Moss SAC';
export const PHONE_DISPLAY = '(+51) 983 929 015';
export const WHATSAPP_NUMBER = '51983929015';
export const EMAIL = 'info@thekingmoss.com';
export const ADDRESS = 'Río Negro, Satipo, Junín · Perú';
export const MAP_EMBED = 'https://www.google.com/maps?q=R%C3%ADo+Negro,+Satipo,+Jun%C3%ADn,+Per%C3%BA&output=embed';
export const DEVELOPER_URL = 'https://migueltfd.com';

export const USD_RATE = 3.75;

export const NAV = [
  { path: '/', label: 'Inicio', exact: true },
  { path: '/nosotros', label: 'Nosotros', exact: false },
  { path: '/productos', label: 'Productos', exact: false },
  { path: '/contacto', label: 'Contacto', exact: false },
];

export const SERVICES = [
  { icon: 'fa-comments', title: 'Atención personalizada', text: 'Te asesoramos para elegir el musgo justo para tu planta o proyecto.' },
  { icon: 'fa-tags', title: 'Precios competitivos', text: 'Compramos directo en origen, por eso nuestros precios se diferencian.' },
  { icon: 'fa-truck-fast', title: 'Envíos a nivel nacional', text: 'Llegamos a todo el Perú por courier o agencia de tu preferencia.' },
  { icon: 'fa-earth-americas', title: 'Envíos internacionales*', text: 'Exportamos por volumen. *Consulta disponibilidad y condiciones.' },
];

export const STATS = [
  { value: 1000, suffix: '+', label: 'clientes atendidos' },
  { value: 24, suffix: '', label: 'departamentos con cobertura' },
  { value: 3900, suffix: ' m', label: 'de altura donde cosechamos' },
];

export const VALUES = [
  { icon: 'fa-leaf', title: 'Prácticas eco-amigables', text: 'Cosechamos a mano y por zonas, para que el musgo vuelva a crecer.' },
  { icon: 'fa-people-group', title: 'Equipo capacitado', text: 'Un equipo comprometido a resolver tus dudas de principio a fin.' },
  { icon: 'fa-face-smile', title: '100% satisfacción', text: 'Revisamos cada pedido antes de que salga del almacén.' },
  { icon: 'fa-warehouse', title: 'Infraestructura moderna', text: 'Secado, prensado y almacenaje cuidados para conservar la fibra.' },
];

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; logo: string; hint: string }[] = [
  { id: 'yape', label: 'Yape', logo: 'img/pagos/yape.png', hint: 'Te enviamos el número por WhatsApp' },
  { id: 'plin', label: 'Plin', logo: 'img/pagos/plin.png', hint: 'Te enviamos el número por WhatsApp' },
  { id: 'bcp', label: 'BCP', logo: 'img/pagos/bcp.png', hint: 'Transferencia en soles' },
  { id: 'bbva', label: 'BBVA', logo: 'img/pagos/bbva.png', hint: 'Transferencia en soles' },
  { id: 'bn', label: 'Banco de la Nación', logo: 'img/pagos/bn.png', hint: 'Depósito en cuenta de ahorros' },
];

export const DEPARTMENTS = [
  'Amazonas', 'Áncash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca', 'Callao', 'Cusco',
  'Huancavelica', 'Huánuco', 'Ica', 'Junín', 'La Libertad', 'Lambayeque', 'Lima', 'Loreto',
  'Madre de Dios', 'Moquegua', 'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali',
];

export const FAQ = [
  { q: '¿Hacen envíos a todo el Perú?', a: 'Sí. Enviamos a los 24 departamentos por agencia o a domicilio. El costo del envío depende del destino y del peso, y te lo confirmamos por WhatsApp antes de que pagues.' },
  { q: '¿Cómo pago mi pedido?', a: 'Al procesar tu pedido eliges Yape, Plin o transferencia (BCP, BBVA o Banco de la Nación). Te enviamos los datos por WhatsApp y, cuando recibimos la constancia, preparamos tu envío.' },
  { q: '¿Cuánto demora en llegar?', a: 'Despachamos en 24 a 48 horas hábiles después de confirmar el pago. El tiempo de viaje depende de la agencia y del destino.' },
  { q: '¿Qué diferencia hay entre musgo vivo y deshidratado?', a: 'El vivo llega verde o rojizo y sigue creciendo si lo cuidas. El deshidratado viene prensado en bloque: al hidratarlo recupera volumen y sirve como sustrato que retiene humedad.' },
  { q: '¿Venden por volumen o al extranjero?', a: 'Sí, atendemos pedidos grandes y exportación. Escríbenos por WhatsApp o desde Contacto con la cantidad y el destino.' },
];

export const LEGAL_PAGES: Record<string, { title: string; intro: string; sections: { h: string; p: string }[] }> = {
  'terminos-y-condiciones': {
    title: 'Términos y condiciones',
    intro: 'Estas condiciones aplican a las compras hechas en thekingmoss.com.',
    sections: [
      { h: 'Pedidos', p: 'Un pedido se confirma cuando recibimos la constancia de pago. Hasta entonces el stock no queda reservado.' },
      { h: 'Precios', p: 'Los precios están en soles e incluyen impuestos. El precio en dólares es referencial. El envío se cotiza aparte según destino y peso.' },
      { h: 'Envíos', p: 'Despachamos en 24 a 48 horas hábiles desde la confirmación del pago. El tiempo de entrega depende de la agencia elegida.' },
      { h: 'Cambios y devoluciones', p: 'Si tu producto llega dañado, escríbenos dentro de las 48 horas de recibido con fotos del paquete y del producto para darte una solución.' },
    ],
  },
  'centro-de-ayuda': {
    title: 'Centro de ayuda',
    intro: 'Respuestas rápidas a lo que más nos preguntan.',
    sections: [],
  },
  'privacidad': {
    title: 'Seguridad y política de privacidad',
    intro: 'Cuidamos los datos que nos compartes.',
    sections: [
      { h: 'Qué datos usamos', p: 'Tu nombre, teléfono, correo y dirección de envío, solo para atender y enviar tu pedido.' },
      { h: 'Con quién los compartimos', p: 'Únicamente con la agencia de envío que lleva tu paquete. No vendemos ni cedemos tus datos.' },
      { h: 'Pagos', p: 'No guardamos datos de tarjetas. Los pagos se hacen por Yape, Plin o transferencia bancaria.' },
      { h: 'Tus derechos', p: `Puedes pedir que actualicemos o borremos tus datos escribiendo a ${'info@thekingmoss.com'}.` },
    ],
  },
};
