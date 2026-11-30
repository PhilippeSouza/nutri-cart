// Banco de dados nutricional inicial (alimentos pré-cadastrados aprovados)
// Base: 'peso' (valores por 100g/ml) ou 'unidade' (valores por unidade/fatia)
const INITIAL_FOODS = [
  // --- PROTEÍNAS ---
  {
    id: "frango_grelhado",
    nome: "Sobrecoxa de frango sem pele (pronta)",
    categoria: "Proteínas",
    tipo: "peso", // por 100g
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 195,
    proteinas: 26.0,
    padrao: true
  },
  {
    id: "pernil_suino",
    nome: "Pernil suíno magro cozido/assado",
    categoria: "Proteínas",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 195,
    proteinas: 28.0,
    padrao: true
  },
  {
    id: "moela_frango",
    nome: "Moela de frango cozida",
    categoria: "Proteínas",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 154,
    proteinas: 30.0,
    padrao: true
  },
  {
    id: "figado_bovino",
    nome: "Fígado bovino grelhado",
    categoria: "Proteínas",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 175,
    proteinas: 26.0,
    padrao: true
  },
  {
    id: "ovo_inteiro",
    nome: "Ovo de galinha inteiro (unid. 50g)",
    categoria: "Proteínas",
    tipo: "unidade", // unidade com peso estimado de 50g
    pesoPorUnidade: 50,
    porcaoReferencia: 1,
    unidadeMedida: "unid",
    calorias: 72,
    proteinas: 6.3,
    padrao: true
  },
  {
    id: "calabresa_tempero",
    nome: "Linguiça calabresa (apenas tempero)",
    categoria: "Proteínas",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 300,
    proteinas: 15.0,
    padrao: true
  },

  // --- CARBOIDRATOS E RAÍZES ---
  {
    id: "arroz_branco",
    nome: "Arroz branco cozido",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 128,
    proteinas: 2.5,
    padrao: true
  },
  {
    id: "macarrao_cozido",
    nome: "Macarrão espaguete/parafuso cozido",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 155,
    proteinas: 5.0,
    padrao: true
  },
  {
    id: "cuscuz_milho",
    nome: "Cuscuz de milho cozido",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 113,
    proteinas: 2.2,
    padrao: true
  },
  {
    id: "batata_inglesa",
    nome: "Batata inglesa cozida",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 52,
    proteinas: 1.2,
    padrao: true
  },
  {
    id: "batata_doce",
    nome: "Batata-doce cozida",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 77,
    proteinas: 0.6,
    padrao: true
  },
  {
    id: "mandioca_cozida",
    nome: "Mandioca cozida",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 125,
    proteinas: 0.6,
    padrao: true
  },
  {
    id: "pao_forma",
    nome: "Pão de forma tradicional (fatia 25g)",
    categoria: "Carboidratos e Raízes",
    tipo: "unidade",
    pesoPorUnidade: 25,
    porcaoReferencia: 1,
    unidadeMedida: "fatia",
    calorias: 63,
    proteinas: 2.0,
    padrao: true
  },
  {
    id: "farinha_trigo",
    nome: "Farinha de trigo branca",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 360,
    proteinas: 9.8,
    padrao: true
  },

  // --- LEGUMES, FRUTAS E COMPLEMENTOS ---
  {
    id: "abobora_cabotia",
    nome: "Abóbora cabotiá cozida",
    categoria: "Legumes, Frutas e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 48,
    proteinas: 1.4,
    padrao: true
  },
  {
    id: "cenoura_cozida",
    nome: "Cenoura cozida/ralada",
    categoria: "Legumes, Frutas e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 30,
    proteinas: 0.8,
    padrao: true
  },
  {
    id: "milho_verde",
    nome: "Milho verde cozido/lata",
    categoria: "Legumes, Frutas e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 98,
    proteinas: 3.2,
    padrao: true
  },
  {
    id: "banana_prata",
    nome: "Banana prata/nanica (unid. 80g)",
    categoria: "Legumes, Frutas e Complementos",
    tipo: "unidade",
    pesoPorUnidade: 80,
    porcaoReferencia: 1,
    unidadeMedida: "unid",
    calorias: 75,
    proteinas: 1.0,
    padrao: true
  },
  {
    id: "leite_integral",
    nome: "Leite integral",
    categoria: "Legumes, Frutas e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "ml",
    calorias: 61,
    proteinas: 3.2,
    padrao: true
  },
  {
    id: "queijo_mucarela",
    nome: "Queijo muçarela",
    categoria: "Legumes, Frutas e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 320,
    proteinas: 22.0,
    padrao: true
  },
  {
    id: "molho_tomate",
    nome: "Molho de tomate tradicional",
    categoria: "Legumes, Frutas e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 38,
    proteinas: 1.5,
    padrao: true
  },
  {
    id: "ketchup",
    nome: "Ketchup tradicional",
    categoria: "Legumes, Frutas e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 112,
    proteinas: 1.2,
    padrao: true
  },
  {
    id: "suco_clight",
    nome: "Suco em pó zero Clight (preparado)",
    categoria: "Legumes, Frutas e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "ml",
    calorias: 0,
    proteinas: 0.0,
    padrao: true
  }
];
