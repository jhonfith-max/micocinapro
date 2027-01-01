export type CatalogoItem = {
  id: string;
  nombre: string;
  categoria: string;
  unidad: string;
  precio_referencia: number;
};

export const CATALOGO: CatalogoItem[] = [
  // Carnes y proteínas
  { id: "c1", nombre: "Pechuga de pollo", categoria: "Carnes", unidad: "kg", precio_referencia: 16500 },
  { id: "c2", nombre: "Pernil de pollo", categoria: "Carnes", unidad: "kg", precio_referencia: 9500 },
  { id: "c3", nombre: "Pollo entero", categoria: "Carnes", unidad: "kg", precio_referencia: 8800 },
  { id: "c4", nombre: "Sobrebarriga de res", categoria: "Carnes", unidad: "kg", precio_referencia: 18000 },
  { id: "c5", nombre: "Lomo de res", categoria: "Carnes", unidad: "kg", precio_referencia: 32000 },
  { id: "c6", nombre: "Costilla de res", categoria: "Carnes", unidad: "kg", precio_referencia: 16500 },
  { id: "c7", nombre: "Bola de pierna", categoria: "Carnes", unidad: "kg", precio_referencia: 19000 },
  { id: "c8", nombre: "Falda de res", categoria: "Carnes", unidad: "kg", precio_referencia: 17500 },
  { id: "c9", nombre: "Lomo de cerdo", categoria: "Carnes", unidad: "kg", precio_referencia: 14500 },
  { id: "c10", nombre: "Costilla de cerdo", categoria: "Carnes", unidad: "kg", precio_referencia: 13000 },
  { id: "c11", nombre: "Bondiola de cerdo", categoria: "Carnes", unidad: "kg", precio_referencia: 15000 },
  { id: "c12", nombre: "Espinazo de cerdo", categoria: "Carnes", unidad: "kg", precio_referencia: 9000 },
  { id: "c13", nombre: "Cordero", categoria: "Carnes", unidad: "kg", precio_referencia: 38000 },
  { id: "c14", nombre: "Pavo", categoria: "Carnes", unidad: "kg", precio_referencia: 22000 },
  { id: "c15", nombre: "Trucha", categoria: "Carnes", unidad: "kg", precio_referencia: 24000 },
  { id: "c16", nombre: "Mojarra", categoria: "Carnes", unidad: "kg", precio_referencia: 18000 },
  { id: "c17", nombre: "Huevo AA", categoria: "Carnes", unidad: "unidad", precio_referencia: 550 },

  // Charcutería
  { id: "ch1", nombre: "Jamón serrano", categoria: "Charcutería", unidad: "kg", precio_referencia: 85000 },
  { id: "ch2", nombre: "Chorizo español", categoria: "Charcutería", unidad: "kg", precio_referencia: 42000 },
  { id: "ch3", nombre: "Chorizo antioqueño", categoria: "Charcutería", unidad: "kg", precio_referencia: 18000 },
  { id: "ch4", nombre: "Longaniza", categoria: "Charcutería", unidad: "kg", precio_referencia: 16500 },
  { id: "ch5", nombre: "Chorizo boyacense", categoria: "Charcutería", unidad: "kg", precio_referencia: 19000 },
  { id: "ch6", nombre: "Tocino", categoria: "Charcutería", unidad: "kg", precio_referencia: 22000 },
  { id: "ch7", nombre: "Salchicha", categoria: "Charcutería", unidad: "kg", precio_referencia: 12500 },
  { id: "ch8", nombre: "Butifarra", categoria: "Charcutería", unidad: "kg", precio_referencia: 15000 },
  { id: "ch9", nombre: "Morcilla", categoria: "Charcutería", unidad: "kg", precio_referencia: 14000 },

  // Lácteos
  { id: "l1", nombre: "Leche entera", categoria: "Lácteos", unidad: "litro", precio_referencia: 3400 },
  { id: "l2", nombre: "Queso campesino", categoria: "Lácteos", unidad: "kg", precio_referencia: 18000 },
  { id: "l3", nombre: "Queso costeño", categoria: "Lácteos", unidad: "kg", precio_referencia: 16000 },
  { id: "l4", nombre: "Queso Paipa", categoria: "Lácteos", unidad: "kg", precio_referencia: 28000 },
  { id: "l5", nombre: "Queso de cabra", categoria: "Lácteos", unidad: "kg", precio_referencia: 45000 },
  { id: "l6", nombre: "Crema de leche", categoria: "Lácteos", unidad: "litro", precio_referencia: 9500 },
  { id: "l7", nombre: "Mantequilla", categoria: "Lácteos", unidad: "kg", precio_referencia: 22000 },
  { id: "l8", nombre: "Suero costeño", categoria: "Lácteos", unidad: "litro", precio_referencia: 4500 },

  // Vegetales y tubérculos
  { id: "v1", nombre: "Papa criolla", categoria: "Vegetales", unidad: "kg", precio_referencia: 3800 },
  { id: "v2", nombre: "Papa pastusa", categoria: "Vegetales", unidad: "kg", precio_referencia: 2900 },
  { id: "v3", nombre: "Papa sabanera", categoria: "Vegetales", unidad: "kg", precio_referencia: 2700 },
  { id: "v4", nombre: "Yuca", categoria: "Vegetales", unidad: "kg", precio_referencia: 2200 },
  { id: "v5", nombre: "Arracacha", categoria: "Vegetales", unidad: "kg", precio_referencia: 4500 },
  { id: "v6", nombre: "Cubios", categoria: "Vegetales", unidad: "kg", precio_referencia: 5200 },
  { id: "v7", nombre: "Hibias", categoria: "Vegetales", unidad: "kg", precio_referencia: 5800 },
  { id: "v8", nombre: "Chuguas", categoria: "Vegetales", unidad: "kg", precio_referencia: 5500 },
  { id: "v9", nombre: "Plátano hartón", categoria: "Vegetales", unidad: "kg", precio_referencia: 2400 },
  { id: "v10", nombre: "Plátano maduro", categoria: "Vegetales", unidad: "kg", precio_referencia: 2800 },
  { id: "v11", nombre: "Ahuyama", categoria: "Vegetales", unidad: "kg", precio_referencia: 1800 },
  { id: "v12", nombre: "Tomate", categoria: "Vegetales", unidad: "kg", precio_referencia: 4200 },
  { id: "v13", nombre: "Cebolla cabezona", categoria: "Vegetales", unidad: "kg", precio_referencia: 2600 },
  { id: "v14", nombre: "Cebolla larga", categoria: "Vegetales", unidad: "kg", precio_referencia: 2400 },
  { id: "v15", nombre: "Habichuela", categoria: "Vegetales", unidad: "kg", precio_referencia: 4800 },
  { id: "v16", nombre: "Arveja", categoria: "Vegetales", unidad: "kg", precio_referencia: 5500 },
  { id: "v17", nombre: "Habas", categoria: "Vegetales", unidad: "kg", precio_referencia: 6000 },
  { id: "v18", nombre: "Mazorca", categoria: "Vegetales", unidad: "kg", precio_referencia: 3200 },
  { id: "v19", nombre: "Zanahoria", categoria: "Vegetales", unidad: "kg", precio_referencia: 1900 },
  { id: "v20", nombre: "Lechuga", categoria: "Vegetales", unidad: "kg", precio_referencia: 3500 },
  { id: "v21", nombre: "Aguacate", categoria: "Vegetales", unidad: "kg", precio_referencia: 7500 },

  // Granos y básicos
  { id: "g1", nombre: "Arroz", categoria: "Granos", unidad: "kg", precio_referencia: 4200 },
  { id: "g2", nombre: "Lenteja", categoria: "Granos", unidad: "kg", precio_referencia: 6800 },
  { id: "g3", nombre: "Frijol", categoria: "Granos", unidad: "kg", precio_referencia: 6500 },
  { id: "g4", nombre: "Garbanzo", categoria: "Granos", unidad: "kg", precio_referencia: 7200 },
  { id: "g5", nombre: "Harina de trigo", categoria: "Granos", unidad: "kg", precio_referencia: 3800 },
  { id: "g6", nombre: "Panela", categoria: "Granos", unidad: "kg", precio_referencia: 4500 },
  { id: "g7", nombre: "Aceite vegetal", categoria: "Granos", unidad: "litro", precio_referencia: 11500 },
  { id: "g8", nombre: "Sal", categoria: "Granos", unidad: "kg", precio_referencia: 1200 },
  { id: "g9", nombre: "Azúcar", categoria: "Granos", unidad: "kg", precio_referencia: 4800 },
  { id: "g10", nombre: "Café molido", categoria: "Granos", unidad: "kg", precio_referencia: 28000 },
  { id: "g11", nombre: "Guasca", categoria: "Granos", unidad: "kg", precio_referencia: 12000 },
  { id: "g12", nombre: "Cilantro", categoria: "Granos", unidad: "kg", precio_referencia: 8500 },
  { id: "g13", nombre: "Ajo", categoria: "Granos", unidad: "kg", precio_referencia: 9500 },
  { id: "g14", nombre: "Pimentón", categoria: "Granos", unidad: "kg", precio_referencia: 6200 },

  // Frutas
  { id: "f1", nombre: "Lulo", categoria: "Frutas", unidad: "kg", precio_referencia: 5500 },
  { id: "f2", nombre: "Mora", categoria: "Frutas", unidad: "kg", precio_referencia: 6800 },
  { id: "f3", nombre: "Maracuyá", categoria: "Frutas", unidad: "kg", precio_referencia: 5200 },
  { id: "f4", nombre: "Uchuva", categoria: "Frutas", unidad: "kg", precio_referencia: 12000 },
  { id: "f5", nombre: "Feijoa", categoria: "Frutas", unidad: "kg", precio_referencia: 7500 },
  { id: "f6", nombre: "Mango", categoria: "Frutas", unidad: "kg", precio_referencia: 4200 },
  { id: "f7", nombre: "Guayaba", categoria: "Frutas", unidad: "kg", precio_referencia: 3800 },
];