export type IngredienteSugerido = {
  nombre: string;
  cantidad: number;
};

export type PlatoCatalogo = {
  id: string;
  nombre: string;
  categoria: string;
  ingredientes: IngredienteSugerido[];
  porciones: number;
};

export const CATEGORIAS_PLATOS = [
  "Colombianos",
  "Pastas",
  "Carnes",
  "Pescados y mariscos",
  "Pizzas",
  "Hamburguesas y perros",
  "Ensaladas",
  "Sopas",
  "Postres",
] as const;

export const CATALOGO_PLATOS: PlatoCatalogo[] = [
  {
    id: "ajiaco",
    nombre: "Ajiaco",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Pechuga de pollo", cantidad: 180 },
      { nombre: "Papa criolla", cantidad: 120 },
      { nombre: "Papa pastusa", cantidad: 100 },
      { nombre: "Papa sabanera", cantidad: 80 },
      { nombre: "Mazorca", cantidad: 60 },
      { nombre: "Guasca", cantidad: 8 },
      { nombre: "Crema de leche", cantidad: 30 },
      { nombre: "Cilantro", cantidad: 5 },
    ],
  },
  {
    id: "bandeja-paisa",
    nombre: "Bandeja paisa",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Frijol", cantidad: 120 },
      { nombre: "Arroz", cantidad: 100 },
      { nombre: "Carne molida", cantidad: 80 },
      { nombre: "Chicharrón", cantidad: 60 },
      { nombre: "Chorizo antioqueño", cantidad: 50 },
      { nombre: "Huevo AA", cantidad: 55 },
      { nombre: "Aguacate", cantidad: 60 },
      { nombre: "Arepa", cantidad: 70 },
      { nombre: "Plátano maduro", cantidad: 80 },
    ],
  },
  {
    id: "mojarra-frita",
    nombre: "Mojarra frita",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Mojarra", cantidad: 400 },
      { nombre: "Aceite vegetal", cantidad: 40 },
      { nombre: "Limón", cantidad: 20 },
      { nombre: "Patacón", cantidad: 80 },
      { nombre: "Arroz", cantidad: 90 },
    ],
  },
  {
    id: "trucha-arcoiris",
    nombre: "Trucha arcoíris",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Trucha", cantidad: 280 },
      { nombre: "Mantequilla", cantidad: 15 },
      { nombre: "Ajo", cantidad: 6 },
      { nombre: "Limón", cantidad: 15 },
      { nombre: "Papa criolla", cantidad: 120 },
    ],
  },
  {
    id: "sancocho",
    nombre: "Sancocho",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Costilla de res", cantidad: 150 },
      { nombre: "Pollo entero", cantidad: 120 },
      { nombre: "Yuca", cantidad: 100 },
      { nombre: "Papa pastusa", cantidad: 80 },
      { nombre: "Plátano hartón", cantidad: 80 },
      { nombre: "Mazorca", cantidad: 60 },
      { nombre: "Cilantro", cantidad: 6 },
    ],
  },
  {
    id: "sobrebarriga-salsa",
    nombre: "Sobrebarriga en salsa",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Sobrebarriga de res", cantidad: 220 },
      { nombre: "Tomate", cantidad: 80 },
      { nombre: "Cebolla cabezona", cantidad: 40 },
      { nombre: "Ajo", cantidad: 6 },
      { nombre: "Papa pastusa", cantidad: 120 },
      { nombre: "Arroz", cantidad: 90 },
    ],
  },
  {
    id: "churrasco",
    nombre: "Churrasco",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Lomo de res", cantidad: 250 },
      { nombre: "Papa criolla", cantidad: 120 },
      { nombre: "Aguacate", cantidad: 50 },
      { nombre: "Arepa", cantidad: 70 },
      { nombre: "Chimichurri", cantidad: 20 },
    ],
  },
  {
    id: "lomo-al-trapo",
    nombre: "Lomo al trapo",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Lomo de res", cantidad: 280 },
      { nombre: "Sal", cantidad: 8 },
      { nombre: "Papa criolla", cantidad: 120 },
      { nombre: "Yuca", cantidad: 80 },
    ],
  },
  {
    id: "arroz-con-pollo",
    nombre: "Arroz con pollo",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Pechuga de pollo", cantidad: 160 },
      { nombre: "Arroz", cantidad: 110 },
      { nombre: "Arveja", cantidad: 30 },
      { nombre: "Zanahoria", cantidad: 30 },
      { nombre: "Cebolla cabezona", cantidad: 25 },
      { nombre: "Pimentón", cantidad: 20 },
    ],
  },
  {
    id: "lechona",
    nombre: "Lechona",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Lomo de cerdo", cantidad: 180 },
      { nombre: "Arveja", cantidad: 60 },
      { nombre: "Cebolla larga", cantidad: 20 },
      { nombre: "Arepa", cantidad: 60 },
    ],
  },
  {
    id: "empanadas",
    nombre: "Empanadas",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Harina de trigo", cantidad: 80 },
      { nombre: "Papa pastusa", cantidad: 70 },
      { nombre: "Carne molida", cantidad: 50 },
      { nombre: "Aceite vegetal", cantidad: 25 },
      { nombre: "Ají", cantidad: 15 },
    ],
  },
  {
    id: "arepas-rellenas",
    nombre: "Arepas rellenas",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Harina de maíz", cantidad: 90 },
      { nombre: "Queso campesino", cantidad: 40 },
      { nombre: "Pechuga de pollo", cantidad: 60 },
      { nombre: "Mantequilla", cantidad: 8 },
    ],
  },
  {
    id: "cazuela-de-mariscos",
    nombre: "Cazuela de mariscos",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Camarón", cantidad: 80 },
      { nombre: "Calamar", cantidad: 60 },
      { nombre: "Pescado blanco", cantidad: 80 },
      { nombre: "Crema de leche", cantidad: 40 },
      { nombre: "Cebolla cabezona", cantidad: 25 },
      { nombre: "Ajo", cantidad: 6 },
      { nombre: "Arroz", cantidad: 90 },
    ],
  },
  {
    id: "corrientazo",
    nombre: "Corrientazo",
    categoria: "Colombianos",
    porciones: 1,
    ingredientes: [
      { nombre: "Sopa del día", cantidad: 250 },
      { nombre: "Arroz", cantidad: 100 },
      { nombre: "Carne de res", cantidad: 120 },
      { nombre: "Ensalada", cantidad: 60 },
      { nombre: "Jugo", cantidad: 200 },
    ],
  },
  {
    id: "carbonara",
    nombre: "Carbonara",
    categoria: "Pastas",
    porciones: 1,
    ingredientes: [
      { nombre: "Pasta", cantidad: 120 },
      { nombre: "Tocino", cantidad: 40 },
      { nombre: "Huevo AA", cantidad: 55 },
      { nombre: "Queso parmesano", cantidad: 25 },
      { nombre: "Pimienta", cantidad: 2 },
    ],
  },
  {
    id: "bolonesa",
    nombre: "Boloñesa",
    categoria: "Pastas",
    porciones: 1,
    ingredientes: [
      { nombre: "Pasta", cantidad: 120 },
      { nombre: "Carne molida", cantidad: 120 },
      { nombre: "Tomate", cantidad: 80 },
      { nombre: "Cebolla cabezona", cantidad: 30 },
      { nombre: "Ajo", cantidad: 5 },
    ],
  },
  {
    id: "alfredo",
    nombre: "Alfredo",
    categoria: "Pastas",
    porciones: 1,
    ingredientes: [
      { nombre: "Pasta", cantidad: 120 },
      { nombre: "Crema de leche", cantidad: 80 },
      { nombre: "Mantequilla", cantidad: 15 },
      { nombre: "Queso parmesano", cantidad: 25 },
      { nombre: "Ajo", cantidad: 4 },
    ],
  },
  {
    id: "lasagna",
    nombre: "Lasagna",
    categoria: "Pastas",
    porciones: 1,
    ingredientes: [
      { nombre: "Pasta", cantidad: 100 },
      { nombre: "Carne molida", cantidad: 100 },
      { nombre: "Tomate", cantidad: 70 },
      { nombre: "Queso mozzarella", cantidad: 50 },
      { nombre: "Bechamel", cantidad: 60 },
    ],
  },
  {
    id: "pesto",
    nombre: "Pesto",
    categoria: "Pastas",
    porciones: 1,
    ingredientes: [
      { nombre: "Pasta", cantidad: 120 },
      { nombre: "Albahaca", cantidad: 20 },
      { nombre: "Queso parmesano", cantidad: 20 },
      { nombre: "Aceite vegetal", cantidad: 15 },
      { nombre: "Ajo", cantidad: 4 },
    ],
  },
  {
    id: "filet-mignon",
    nombre: "Filet mignon",
    categoria: "Carnes",
    porciones: 1,
    ingredientes: [
      { nombre: "Lomo de res", cantidad: 220 },
      { nombre: "Mantequilla", cantidad: 12 },
      { nombre: "Papa criolla", cantidad: 120 },
      { nombre: "Espárragos", cantidad: 60 },
    ],
  },
  {
    id: "lomo-de-res",
    nombre: "Lomo de res",
    categoria: "Carnes",
    porciones: 1,
    ingredientes: [
      { nombre: "Lomo de res", cantidad: 240 },
      { nombre: "Papa pastusa", cantidad: 120 },
      { nombre: "Ensalada", cantidad: 60 },
    ],
  },
  {
    id: "pechuga-plancha",
    nombre: "Pechuga a la plancha",
    categoria: "Carnes",
    porciones: 1,
    ingredientes: [
      { nombre: "Pechuga de pollo", cantidad: 200 },
      { nombre: "Arroz", cantidad: 90 },
      { nombre: "Ensalada", cantidad: 70 },
      { nombre: "Limón", cantidad: 10 },
    ],
  },
  {
    id: "costilla-bbq",
    nombre: "Costilla BBQ",
    categoria: "Carnes",
    porciones: 1,
    ingredientes: [
      { nombre: "Costilla de cerdo", cantidad: 280 },
      { nombre: "Salsa BBQ", cantidad: 40 },
      { nombre: "Papa criolla", cantidad: 120 },
      { nombre: "Ensalada", cantidad: 50 },
    ],
  },
  {
    id: "bondiola-horno",
    nombre: "Bondiola al horno",
    categoria: "Carnes",
    porciones: 1,
    ingredientes: [
      { nombre: "Bondiola de cerdo", cantidad: 230 },
      { nombre: "Papa pastusa", cantidad: 120 },
      { nombre: "Cebolla cabezona", cantidad: 30 },
      { nombre: "Ajo", cantidad: 6 },
    ],
  },
  {
    id: "ceviche",
    nombre: "Ceviche",
    categoria: "Pescados y mariscos",
    porciones: 1,
    ingredientes: [
      { nombre: "Pescado blanco", cantidad: 160 },
      { nombre: "Limón", cantidad: 40 },
      { nombre: "Cebolla cabezona", cantidad: 30 },
      { nombre: "Cilantro", cantidad: 6 },
      { nombre: "Ají", cantidad: 8 },
    ],
  },
  {
    id: "camarones-ajillo",
    nombre: "Camarones al ajillo",
    categoria: "Pescados y mariscos",
    porciones: 1,
    ingredientes: [
      { nombre: "Camarón", cantidad: 180 },
      { nombre: "Ajo", cantidad: 12 },
      { nombre: "Mantequilla", cantidad: 15 },
      { nombre: "Aceite vegetal", cantidad: 10 },
      { nombre: "Arroz", cantidad: 90 },
    ],
  },
  {
    id: "salmon-plancha",
    nombre: "Salmón a la plancha",
    categoria: "Pescados y mariscos",
    porciones: 1,
    ingredientes: [
      { nombre: "Salmón", cantidad: 200 },
      { nombre: "Limón", cantidad: 12 },
      { nombre: "Espárragos", cantidad: 70 },
      { nombre: "Papa criolla", cantidad: 100 },
    ],
  },
  {
    id: "pargo-frito",
    nombre: "Pargo frito",
    categoria: "Pescados y mariscos",
    porciones: 1,
    ingredientes: [
      { nombre: "Pargo", cantidad: 380 },
      { nombre: "Aceite vegetal", cantidad: 40 },
      { nombre: "Limón", cantidad: 15 },
      { nombre: "Patacón", cantidad: 80 },
      { nombre: "Arroz", cantidad: 90 },
    ],
  },
  {
    id: "pizza-margarita",
    nombre: "Margarita",
    categoria: "Pizzas",
    porciones: 1,
    ingredientes: [
      { nombre: "Masa de pizza", cantidad: 180 },
      { nombre: "Tomate", cantidad: 60 },
      { nombre: "Queso mozzarella", cantidad: 80 },
      { nombre: "Albahaca", cantidad: 5 },
    ],
  },
  {
    id: "pizza-pepperoni",
    nombre: "Pepperoni",
    categoria: "Pizzas",
    porciones: 1,
    ingredientes: [
      { nombre: "Masa de pizza", cantidad: 180 },
      { nombre: "Tomate", cantidad: 60 },
      { nombre: "Queso mozzarella", cantidad: 80 },
      { nombre: "Pepperoni", cantidad: 40 },
    ],
  },
  {
    id: "pizza-hawaiana",
    nombre: "Hawaiana",
    categoria: "Pizzas",
    porciones: 1,
    ingredientes: [
      { nombre: "Masa de pizza", cantidad: 180 },
      { nombre: "Tomate", cantidad: 50 },
      { nombre: "Queso mozzarella", cantidad: 80 },
      { nombre: "Jamón", cantidad: 40 },
      { nombre: "Piña", cantidad: 40 },
    ],
  },
  {
    id: "pizza-cuatro-quesos",
    nombre: "Cuatro quesos",
    categoria: "Pizzas",
    porciones: 1,
    ingredientes: [
      { nombre: "Masa de pizza", cantidad: 180 },
      { nombre: "Queso mozzarella", cantidad: 40 },
      { nombre: "Queso parmesano", cantidad: 20 },
      { nombre: "Queso azul", cantidad: 20 },
      { nombre: "Queso campesino", cantidad: 30 },
    ],
  },
  {
    id: "hamburguesa-clasica",
    nombre: "Hamburguesa clásica",
    categoria: "Hamburguesas y perros",
    porciones: 1,
    ingredientes: [
      { nombre: "Pan de hamburguesa", cantidad: 80 },
      { nombre: "Carne molida", cantidad: 120 },
      { nombre: "Queso", cantidad: 20 },
      { nombre: "Lechuga", cantidad: 15 },
      { nombre: "Tomate", cantidad: 25 },
      { nombre: "Cebolla cabezona", cantidad: 15 },
    ],
  },
  {
    id: "hamburguesa-doble",
    nombre: "Hamburguesa doble",
    categoria: "Hamburguesas y perros",
    porciones: 1,
    ingredientes: [
      { nombre: "Pan de hamburguesa", cantidad: 90 },
      { nombre: "Carne molida", cantidad: 200 },
      { nombre: "Queso", cantidad: 40 },
      { nombre: "Tocineta", cantidad: 20 },
      { nombre: "Lechuga", cantidad: 15 },
      { nombre: "Tomate", cantidad: 25 },
    ],
  },
  {
    id: "perro-caliente",
    nombre: "Perro caliente",
    categoria: "Hamburguesas y perros",
    porciones: 1,
    ingredientes: [
      { nombre: "Pan de perro", cantidad: 70 },
      { nombre: "Salchicha", cantidad: 80 },
      { nombre: "Papa ripio", cantidad: 20 },
      { nombre: "Salsa de tomate", cantidad: 15 },
      { nombre: "Mayonesa", cantidad: 15 },
    ],
  },
  {
    id: "perro-suizo",
    nombre: "Perro suizo",
    categoria: "Hamburguesas y perros",
    porciones: 1,
    ingredientes: [
      { nombre: "Pan de perro", cantidad: 70 },
      { nombre: "Salchicha", cantidad: 80 },
      { nombre: "Queso mozzarella", cantidad: 30 },
      { nombre: "Tocineta", cantidad: 15 },
      { nombre: "Papa ripio", cantidad: 20 },
    ],
  },
  {
    id: "ensalada-cesar",
    nombre: "César",
    categoria: "Ensaladas",
    porciones: 1,
    ingredientes: [
      { nombre: "Lechuga", cantidad: 90 },
      { nombre: "Pechuga de pollo", cantidad: 80 },
      { nombre: "Queso parmesano", cantidad: 15 },
      { nombre: "Crutones", cantidad: 20 },
      { nombre: "Aderezo césar", cantidad: 30 },
    ],
  },
  {
    id: "ensalada-casa",
    nombre: "Ensalada de la casa",
    categoria: "Ensaladas",
    porciones: 1,
    ingredientes: [
      { nombre: "Lechuga", cantidad: 70 },
      { nombre: "Tomate", cantidad: 40 },
      { nombre: "Cebolla cabezona", cantidad: 15 },
      { nombre: "Zanahoria", cantidad: 25 },
      { nombre: "Aguacate", cantidad: 40 },
    ],
  },
  {
    id: "ensalada-tropical",
    nombre: "Ensalada tropical",
    categoria: "Ensaladas",
    porciones: 1,
    ingredientes: [
      { nombre: "Lechuga", cantidad: 60 },
      { nombre: "Mango", cantidad: 50 },
      { nombre: "Piña", cantidad: 40 },
      { nombre: "Aguacate", cantidad: 40 },
      { nombre: "Pechuga de pollo", cantidad: 70 },
    ],
  },
  {
    id: "sopa-tomate",
    nombre: "Sopa de tomate",
    categoria: "Sopas",
    porciones: 1,
    ingredientes: [
      { nombre: "Tomate", cantidad: 180 },
      { nombre: "Cebolla cabezona", cantidad: 30 },
      { nombre: "Ajo", cantidad: 5 },
      { nombre: "Crema de leche", cantidad: 20 },
      { nombre: "Albahaca", cantidad: 3 },
    ],
  },
  {
    id: "crema-champinones",
    nombre: "Crema de champiñones",
    categoria: "Sopas",
    porciones: 1,
    ingredientes: [
      { nombre: "Champiñón", cantidad: 120 },
      { nombre: "Crema de leche", cantidad: 50 },
      { nombre: "Cebolla cabezona", cantidad: 25 },
      { nombre: "Mantequilla", cantidad: 10 },
      { nombre: "Ajo", cantidad: 4 },
    ],
  },
  {
    id: "sancocho-sopa",
    nombre: "Sancocho",
    categoria: "Sopas",
    porciones: 1,
    ingredientes: [
      { nombre: "Costilla de res", cantidad: 140 },
      { nombre: "Yuca", cantidad: 90 },
      { nombre: "Papa pastusa", cantidad: 80 },
      { nombre: "Plátano hartón", cantidad: 70 },
      { nombre: "Mazorca", cantidad: 50 },
      { nombre: "Cilantro", cantidad: 5 },
    ],
  },
  {
    id: "brownie",
    nombre: "Brownie",
    categoria: "Postres",
    porciones: 1,
    ingredientes: [
      { nombre: "Chocolate", cantidad: 40 },
      { nombre: "Mantequilla", cantidad: 25 },
      { nombre: "Azúcar", cantidad: 30 },
      { nombre: "Huevo AA", cantidad: 30 },
      { nombre: "Harina de trigo", cantidad: 25 },
    ],
  },
  {
    id: "cheesecake",
    nombre: "Cheesecake",
    categoria: "Postres",
    porciones: 1,
    ingredientes: [
      { nombre: "Queso crema", cantidad: 80 },
      { nombre: "Galleta", cantidad: 30 },
      { nombre: "Azúcar", cantidad: 20 },
      { nombre: "Huevo AA", cantidad: 25 },
      { nombre: "Mantequilla", cantidad: 12 },
    ],
  },
  {
    id: "tres-leches",
    nombre: "Tres leches",
    categoria: "Postres",
    porciones: 1,
    ingredientes: [
      { nombre: "Harina de trigo", cantidad: 40 },
      { nombre: "Huevo AA", cantidad: 40 },
      { nombre: "Azúcar", cantidad: 30 },
      { nombre: "Leche entera", cantidad: 40 },
      { nombre: "Leche condensada", cantidad: 35 },
      { nombre: "Crema de leche", cantidad: 30 },
    ],
  },
];

export const platoPorId = (id: string) => CATALOGO_PLATOS.find((plato) => plato.id === id) || null;

export const normalizarNombrePlato = (nombre: string) =>
  nombre
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const ALIAS_INGREDIENTES: Record<string, string[]> = {
  queso: ["queso campesino", "queso mozzarella"],
  jamon: ["jamon serrano"],
  tocineta: ["tocino"],
  tocino: ["tocineta"],
  camaron: ["camarones"],
};

export const buscarIngredientePorNombre = <T extends { nombre: string }>(lista: T[], nombre: string) => {
  const objetivo = normalizarNombrePlato(nombre);
  const exacto = lista.find((item) => normalizarNombrePlato(item.nombre) === objetivo);
  if (exacto) return exacto;
  const alias = ALIAS_INGREDIENTES[objetivo] || [];
  for (const candidato of alias) {
    const encontrado = lista.find((item) => normalizarNombrePlato(item.nombre) === candidato);
    if (encontrado) return encontrado;
  }
  return lista.find((item) => {
    const actual = normalizarNombrePlato(item.nombre);
    return actual.startsWith(objetivo + " ") || objetivo.startsWith(actual + " ");
  }) || null;
};
