// Catálogo geográfico de Colombia disponible SIN conexión (SYS-FR-146): departamentos con su
// código DIVIPOLA del DANE y sus municipios.
//
// IMPORTANTE: este archivo trae los 32 departamentos + Bogotá D.C. con su código oficial, y una
// selección de municipios (capitales y municipios agrícolas frecuentes). Para tener los ~1.100
// municipios, reemplaza el contenido de MUNICIPIOS_POR_DEPARTAMENTO con el listado oficial
// DIVIPOLA del DANE: no hay que tocar nada más, el resto de la app lo lee de aquí.
//
// Hay nombres repetidos a propósito (por ejemplo «La Unión» en 4 departamentos): sirven para
// probar el desempate por zona al importar (SYS-FR-088).

export const DEPARTAMENTOS = [
  { codigo: '05', nombre: 'Antioquia' },
  { codigo: '08', nombre: 'Atlántico' },
  { codigo: '11', nombre: 'Bogotá, D.C.' },
  { codigo: '13', nombre: 'Bolívar' },
  { codigo: '15', nombre: 'Boyacá' },
  { codigo: '17', nombre: 'Caldas' },
  { codigo: '18', nombre: 'Caquetá' },
  { codigo: '19', nombre: 'Cauca' },
  { codigo: '20', nombre: 'Cesar' },
  { codigo: '23', nombre: 'Córdoba' },
  { codigo: '25', nombre: 'Cundinamarca' },
  { codigo: '27', nombre: 'Chocó' },
  { codigo: '41', nombre: 'Huila' },
  { codigo: '44', nombre: 'La Guajira' },
  { codigo: '47', nombre: 'Magdalena' },
  { codigo: '50', nombre: 'Meta' },
  { codigo: '52', nombre: 'Nariño' },
  { codigo: '54', nombre: 'Norte de Santander' },
  { codigo: '63', nombre: 'Quindío' },
  { codigo: '66', nombre: 'Risaralda' },
  { codigo: '68', nombre: 'Santander' },
  { codigo: '70', nombre: 'Sucre' },
  { codigo: '73', nombre: 'Tolima' },
  { codigo: '76', nombre: 'Valle del Cauca' },
  { codigo: '81', nombre: 'Arauca' },
  { codigo: '85', nombre: 'Casanare' },
  { codigo: '86', nombre: 'Putumayo' },
  { codigo: '88', nombre: 'Archipiélago de San Andrés, Providencia y Santa Catalina' },
  { codigo: '91', nombre: 'Amazonas' },
  { codigo: '94', nombre: 'Guainía' },
  { codigo: '95', nombre: 'Guaviare' },
  { codigo: '97', nombre: 'Vaupés' },
  { codigo: '99', nombre: 'Vichada' },
];

const lista = (texto) => texto.split(',').map((m) => m.trim()).filter(Boolean);

export const MUNICIPIOS_POR_DEPARTAMENTO = {
  'Antioquia': lista('Medellín, Rionegro, Marinilla, La Ceja, El Carmen de Viboral, Santa Rosa de Osos, La Unión, Envigado, Itagüí, Bello, Sonsón, El Retiro, Guarne, San Vicente Ferrer, Entrerríos, Don Matías, Yarumal, Santuario, Turbo, Apartadó, Caucasia'),
  'Atlántico': lista('Barranquilla, Soledad, Malambo, Sabanalarga, Baranoa'),
  'Bogotá, D.C.': lista('Bogotá, D.C.'),
  'Bolívar': lista('Cartagena de Indias, Magangué, Turbaco, El Carmen de Bolívar, Mompós'),
  'Boyacá': lista('Tunja, Duitama, Sogamoso, Chiquinquirá, Ventaquemada, Villa de Leyva, Samacá, Paipa, Soatá, Tibasosa, Ramiriquí, Turmequé, Toca, Moniquirá'),
  'Caldas': lista('Manizales, Chinchiná, Villamaría, Palestina, Neira, Anserma, Riosucio, La Dorada, Supía'),
  'Caquetá': lista('Florencia, San Vicente del Caguán, Belén de los Andaquíes'),
  'Cauca': lista('Popayán, Santander de Quilichao, Puerto Tejada, Piendamó, Silvia, Timbío'),
  'Cesar': lista('Valledupar, Aguachica, Codazzi, La Jagua de Ibirico, Bosconia'),
  'Córdoba': lista('Montería, Lorica, Sahagún, Cereté, Montelíbano'),
  'Cundinamarca': lista('Facatativá, Madrid, Mosquera, Funza, Zipaquirá, Chía, Fusagasugá, Soacha, Cajicá, Tocancipá, Sopó, Cota, Tenjo, Tabio, Subachoque, El Rosal, Bojacá, Zipacón, Villeta, La Mesa, Girardot, Ubaté, Chocontá, Guasca, Guatavita, Gachancipá, Sesquilé, Cogua, Nemocón, Villapinzón, Lenguazaque, Une'),
  'Chocó': lista('Quibdó, Istmina, Tadó'),
  'Huila': lista('Neiva, Pitalito, Garzón, La Plata, Campoalegre, Gigante'),
  'La Guajira': lista('Riohacha, Maicao, Uribia, Fonseca'),
  'Magdalena': lista('Santa Marta, Ciénaga, Fundación, Aracataca, Plato'),
  'Meta': lista('Villavicencio, Granada, Acacías, Restrepo, Cumaral, Puerto López, San Martín, Puerto Gaitán, Guamal'),
  'Nariño': lista('Pasto, Ipiales, Túquerres, Tumaco, La Unión, Sandoná, Chachagüí, Yacuanquer, Guachucal'),
  'Norte de Santander': lista('Cúcuta, Ocaña, Pamplona, Villa del Rosario, Los Patios, Tibú'),
  'Quindío': lista('Armenia, Calarcá, Montenegro, Quimbaya, La Tebaida, Circasia, Salento'),
  'Risaralda': lista('Pereira, Dosquebradas, Santa Rosa de Cabal, La Virginia, Marsella, Apía'),
  'Santander': lista('Bucaramanga, Girón, San Gil, Socorro, Floridablanca, Piedecuesta, Barrancabermeja, Barbosa, Málaga, Vélez'),
  'Sucre': lista('Sincelejo, Corozal, Sampués, La Unión, San Marcos'),
  'Tolima': lista('Ibagué, Espinal, Honda, Chaparral, Melgar, Líbano, Mariquita, Guamo, Lérida, Purificación, Natagaima, Armero'),
  'Valle del Cauca': lista('Cali, Palmira, Tuluá, Buga, Cartago, Roldanillo, La Unión, Yumbo, Jamundí, Sevilla, Caicedonia, Zarzal, Bugalagrande, El Cerrito, Candelaria, Pradera, Florida, Dagua, Toro, Obando, La Victoria'),
  'Arauca': lista('Arauca, Saravena, Tame, Arauquita'),
  'Casanare': lista('Yopal, Aguazul, Villanueva, Tauramena, Paz de Ariporo, Monterrey'),
  'Putumayo': lista('Mocoa, Puerto Asís, Orito, Sibundoy'),
  'Archipiélago de San Andrés, Providencia y Santa Catalina': lista('San Andrés, Providencia'),
  'Amazonas': lista('Leticia'),
  'Guainía': lista('Inírida'),
  'Guaviare': lista('San José del Guaviare'),
  'Vaupés': lista('Mitú'),
  'Vichada': lista('Puerto Carreño'),
};

export const NOMBRES_DEPARTAMENTOS = DEPARTAMENTOS.map((d) => d.nombre);

// Municipios de un departamento, ordenados
export const municipiosDe = (departamento) =>
  [...new Set(MUNICIPIOS_POR_DEPARTAMENTO[departamento] ?? [])].sort((a, b) => a.localeCompare(b, 'es'));

// Todos los pares { departamento, municipio } donde aparece un nombre de municipio (sin tildes ni mayúsculas)
export function buscarMunicipio(nombre, normalizar) {
  const buscado = normalizar(nombre);
  const encontrados = [];
  for (const [departamento, municipios] of Object.entries(MUNICIPIOS_POR_DEPARTAMENTO)) {
    if (municipios.some((m) => normalizar(m) === buscado)) encontrados.push({ departamento, municipio: municipios.find((m) => normalizar(m) === buscado) });
  }
  return encontrados;
}
