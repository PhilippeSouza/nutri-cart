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

// ==========================================================================
// BANCO DE DADOS NUTRICIONAL PADRÃO - PERFIL DELA (Base TACO / Dia a Dia)
// ==========================================================================
const INITIAL_FOODS_HER = [
  // --- PROTEÍNAS ---
  {
    id: "her_peito_frango",
    nome: "Peito de frango grelhado/desfiado",
    categoria: "Proteínas",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 159,
    proteinas: 32.0,
    padrao: true
  },
  {
    id: "her_sobrecoxa_frango",
    nome: "Sobrecoxa de frango sem pele (pronta)",
    categoria: "Proteínas",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 195,
    proteinas: 26.0,
    padrao: true
  },
  {
    id: "her_patinho_moido",
    nome: "Carne moída magra (patinho) cozida",
    categoria: "Proteínas",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 219,
    proteinas: 35.9,
    padrao: true
  },
  {
    id: "her_tilapia_grelhada",
    nome: "Filé de tilápia grelhado",
    categoria: "Proteínas",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 128,
    proteinas: 26.2,
    padrao: true
  },
  {
    id: "her_atum_agua",
    nome: "Atum sólido em água (escorrido)",
    categoria: "Proteínas",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 116,
    proteinas: 25.5,
    padrao: true
  },
  {
    id: "her_ovo_inteiro",
    nome: "Ovo de galinha inteiro (unid. 50g)",
    categoria: "Proteínas",
    tipo: "unidade",
    pesoPorUnidade: 50,
    porcaoReferencia: 1,
    unidadeMedida: "unid",
    calorias: 72,
    proteinas: 6.3,
    padrao: true
  },
  {
    id: "her_clara_ovo",
    nome: "Clara de ovo cozida/mexida (unid.)",
    categoria: "Proteínas",
    tipo: "unidade",
    pesoPorUnidade: 33,
    porcaoReferencia: 1,
    unidadeMedida: "unid",
    calorias: 17,
    proteinas: 3.6,
    padrao: true
  },
  {
    id: "her_whey_protein",
    nome: "Whey Protein concentrado (scoop 30g)",
    categoria: "Proteínas",
    tipo: "unidade",
    pesoPorUnidade: 30,
    porcaoReferencia: 1,
    unidadeMedida: "scoop",
    calorias: 120,
    proteinas: 24.0,
    padrao: true
  },

  // --- CARBOIDRATOS E GRÃOS ---
  {
    id: "her_arroz_branco",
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
    id: "her_arroz_integral",
    nome: "Arroz integral cozido",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 124,
    proteinas: 2.6,
    padrao: true
  },
  {
    id: "her_feijao_cozido",
    nome: "Feijão carioca/preto cozido",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 76,
    proteinas: 4.8,
    padrao: true
  },
  {
    id: "her_macarrao_cozido",
    nome: "Macarrão cozido",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 155,
    proteinas: 5.0,
    padrao: true
  },
  {
    id: "her_batata_inglesa",
    nome: "Batata inglesa cozida/airfryer",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 52,
    proteinas: 1.2,
    padrao: true
  },
  {
    id: "her_batata_doce",
    nome: "Batata-doce cozida/assada",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 77,
    proteinas: 0.6,
    padrao: true
  },
  {
    id: "her_mandioca_cozida",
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
    id: "her_cuscuz_milho",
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
    id: "her_tapioca",
    nome: "Goma de tapioca hidratada",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 240,
    proteinas: 0.0,
    padrao: true
  },
  {
    id: "her_aveia_flocos",
    nome: "Aveia em flocos / farelo de aveia",
    categoria: "Carboidratos e Raízes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 394,
    proteinas: 13.9,
    padrao: true
  },
  {
    id: "her_pao_forma",
    nome: "Pão de forma integral/tradicional (fatia 25g)",
    categoria: "Carboidratos e Raízes",
    tipo: "unidade",
    pesoPorUnidade: 25,
    porcaoReferencia: 1,
    unidadeMedida: "fatia",
    calorias: 63,
    proteinas: 2.3,
    padrao: true
  },
  {
    id: "her_pao_frances",
    nome: "Pão francês (unidade 50g)",
    categoria: "Carboidratos e Raízes",
    tipo: "unidade",
    pesoPorUnidade: 50,
    porcaoReferencia: 1,
    unidadeMedida: "unid",
    calorias: 150,
    proteinas: 4.0,
    padrao: true
  },

  // --- LATICÍNIOS E QUEIJOS ---
  {
    id: "her_iogurte_natural",
    nome: "Iogurte natural desnatado/integral",
    categoria: "Laticínios e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 61,
    proteinas: 4.1,
    padrao: true
  },
  {
    id: "her_leite_desnatado",
    nome: "Leite desnatado/semidesnatado",
    categoria: "Laticínios e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "ml",
    calorias: 42,
    proteinas: 3.3,
    padrao: true
  },
  {
    id: "her_leite_integral",
    nome: "Leite integral",
    categoria: "Laticínios e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "ml",
    calorias: 61,
    proteinas: 3.2,
    padrao: true
  },
  {
    id: "her_queijo_minas",
    nome: "Queijo minas frescal / branco",
    categoria: "Laticínios e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 264,
    proteinas: 17.4,
    padrao: true
  },
  {
    id: "her_queijo_mucarela",
    nome: "Queijo muçarela",
    categoria: "Laticínios e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 320,
    proteinas: 22.0,
    padrao: true
  },
  {
    id: "her_requeijao_light",
    nome: "Requeijão cremoso light",
    categoria: "Laticínios e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 180,
    proteinas: 10.0,
    padrao: true
  },
  {
    id: "her_pasta_amendoim",
    nome: "Pasta de amendoim integral",
    categoria: "Laticínios e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 588,
    proteinas: 25.0,
    padrao: true
  },
  {
    id: "her_azeite_oliva",
    nome: "Azeite de oliva extravirgem (colher 10ml)",
    categoria: "Laticínios e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "ml",
    calorias: 884,
    proteinas: 0.0,
    padrao: true
  },
  {
    id: "her_molho_tomate",
    nome: "Molho de tomate tradicional",
    categoria: "Laticínios e Complementos",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 38,
    proteinas: 1.5,
    padrao: true
  },

  // --- FRUTAS, LEGUMES E VERDURAS ---
  {
    id: "her_banana_prata",
    nome: "Banana prata/nanica (unid. 80g)",
    categoria: "Frutas e Legumes",
    tipo: "unidade",
    pesoPorUnidade: 80,
    porcaoReferencia: 1,
    unidadeMedida: "unid",
    calorias: 75,
    proteinas: 1.0,
    padrao: true
  },
  {
    id: "her_maca",
    nome: "Maçã gala/fuji (unid. 130g)",
    categoria: "Frutas e Legumes",
    tipo: "unidade",
    pesoPorUnidade: 130,
    porcaoReferencia: 1,
    unidadeMedida: "unid",
    calorias: 72,
    proteinas: 0.4,
    padrao: true
  },
  {
    id: "her_mamao",
    nome: "Mamão formosa/papaia",
    categoria: "Frutas e Legumes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 45,
    proteinas: 0.8,
    padrao: true
  },
  {
    id: "her_morango",
    nome: "Morango fresco",
    categoria: "Frutas e Legumes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 30,
    proteinas: 0.9,
    padrao: true
  },
  {
    id: "her_abacate",
    nome: "Abacate",
    categoria: "Frutas e Legumes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 96,
    proteinas: 1.2,
    padrao: true
  },
  {
    id: "her_abobora_cabotia",
    nome: "Abóbora cabotiá cozida",
    categoria: "Frutas e Legumes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 48,
    proteinas: 1.4,
    padrao: true
  },
  {
    id: "her_cenoura",
    nome: "Cenoura cozida/ralada",
    categoria: "Frutas e Legumes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 30,
    proteinas: 0.8,
    padrao: true
  },
  {
    id: "her_brocolis",
    nome: "Brócolis cozido",
    categoria: "Frutas e Legumes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 25,
    proteinas: 2.1,
    padrao: true
  },
  {
    id: "her_salada_folhas",
    nome: "Salada (alface, tomate, pepino)",
    categoria: "Frutas e Legumes",
    tipo: "peso",
    porcaoReferencia: 100,
    unidadeMedida: "g",
    calorias: 15,
    proteinas: 1.0,
    padrao: true
  }
];
