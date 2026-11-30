// BANCO DE RECEITAS BASE PRONTAS (CÁLCULO EXATO PARA CONSUMO INDIVIDUAL)
const INITIAL_RECIPES = [
  // --- GRUPO CAFÉ DA MANHÃ E LANCHE ---
  {
    id: "rec_1_pao_ovos_mucarela",
    numero: 1,
    nome: "Pão com Ovos, Muçarela e Ketchup",
    categoria: "Café / Lanche",
    icone: "🥪",
    caloriasEsperadas: 385,
    proteinasEsperadas: 26.5,
    modoPreparo: "Bata os 3 ovos com sal a gosto e mexa em fogo baixo na frigideira. Monte o sanduíche com as fatias de pão e a muçarela para derreter no calor dos ovos quentes. Finalize com o ketchup.",
    dicaMarmita: "Toste o pão antes de montar ou leve os ovos mexidos em potinho separado para o pão não amolecer.",
    ingredientes: [
      { foodId: "pao_forma", quantidade: 2, pesoDesc: "50g (2 fatias)" },
      { foodId: "ovo_inteiro", quantidade: 3, pesoDesc: "135g (3 un.)" },
      { foodId: "queijo_mucarela", quantidade: 20, pesoDesc: "20g" },
      { foodId: "ketchup", quantidade: 10, pesoDesc: "10g" }
    ]
  },
  {
    id: "rec_2_cuscuz_ovos_frango",
    numero: 2,
    nome: "Cuscuz Turbinado com Ovos e Frango",
    categoria: "Café / Lanche",
    icone: "🌽",
    caloriasEsperadas: 425,
    proteinasEsperadas: 31.5,
    modoPreparo: "Cozinhe o cuscuz hidratado no cuscuzeiro por 10 min. Em uma frigideira, mexa os 2 ovos e acrescente a sobrecoxa de frango cozida/desfiada. Misture ao cuscuz quente com a muçarela até fundir.",
    dicaMarmita: "Excelente para guardar na geladeira por até 3 dias. No micro-ondas, borrife umas gotinhas de água antes de aquecer para manter a maciez.",
    ingredientes: [
      { foodId: "cuscuz_milho", quantidade: 120, pesoDesc: "120g" },
      { foodId: "ovo_inteiro", quantidade: 2, pesoDesc: "90g (2 un.)" },
      { foodId: "frango_grelhado", quantidade: 50, pesoDesc: "50g" },
      { foodId: "queijo_mucarela", quantidade: 15, pesoDesc: "15g" }
    ]
  },
  {
    id: "rec_3_panqueca_frango",
    numero: 3,
    nome: "Panqueca Caseira Recheada com Frango",
    categoria: "Café / Lanche",
    icone: "🥞",
    caloriasEsperadas: 438,
    proteinasEsperadas: 37.8,
    modoPreparo: "Bata com garfo os 2 ovos, farinha de trigo, leite integral e sal. Despeje na frigideira antiaderente levemente untada e doure dos dois lados. Recheie com a sobrecoxa de frango desfiada aquecida com o molho de tomate.",
    dicaMarmita: "Enrole como wrap em papel-alumínio ou pote hermético. Fica saborosa tanto quente quanto fria no trabalho.",
    ingredientes: [
      { foodId: "ovo_inteiro", quantidade: 2, pesoDesc: "90g (2 un.)" },
      { foodId: "farinha_trigo", quantidade: 30, pesoDesc: "30g" },
      { foodId: "leite_integral", quantidade: 30, pesoDesc: "30ml" },
      { foodId: "frango_grelhado", quantidade: 80, pesoDesc: "80g" },
      { foodId: "molho_tomate", quantidade: 30, pesoDesc: "30g" }
    ]
  },
  {
    id: "rec_4_vitamina_banana_pao_ovo",
    numero: 4,
    nome: "Vitamina de Banana com Pão e Ovo",
    categoria: "Café / Lanche",
    icone: "🥤",
    caloriasEsperadas: 335,
    proteinasEsperadas: 15.0,
    modoPreparo: "Bata no liquidificador ou mixer o leite integral bem gelado com a banana prata até ficar cremoso. Toste a fatia de pão de forma com o ovo frito/mexido para acompanhar.",
    dicaMarmita: "Se for levar a vitamina pronta, congele a banana picada antes de bater ou use garrafa térmica com gelo.",
    ingredientes: [
      { foodId: "leite_integral", quantidade: 200, pesoDesc: "200ml" },
      { foodId: "banana_prata", quantidade: 1, pesoDesc: "80g (1 un.)" },
      { foodId: "pao_forma", quantidade: 1, pesoDesc: "25g (1 fatia)" },
      { foodId: "ovo_inteiro", quantidade: 1, pesoDesc: "45g (1 un.)" }
    ]
  },
  {
    id: "rec_5_pao_sobrecoxa_mucarela",
    numero: 5,
    nome: "Pão com Sobrecoxa Desfiada e Muçarela",
    categoria: "Café / Lanche",
    icone: "🥪",
    caloriasEsperadas: 375,
    proteinasEsperadas: 27.0,
    modoPreparo: "Aqueça os 80g de sobrecoxa desfiada na frigideira com o molho de tomate tradicional (ou ketchup). Monte o sanduíche com as 2 fatias de pão de forma e a muçarela para derreter no recheio quente.",
    dicaMarmita: "Toste o pão na sanduicheira ou leve a sobrecoxa aquecida em pote separado para rechear na hora e manter o pão fofinho.",
    ingredientes: [
      { foodId: "pao_forma", quantidade: 2, pesoDesc: "50g (2 fatias)" },
      { foodId: "frango_grelhado", quantidade: 80, pesoDesc: "80g" },
      { foodId: "queijo_mucarela", quantidade: 15, pesoDesc: "15g" },
      { foodId: "molho_tomate", quantidade: 15, pesoDesc: "15g" }
    ]
  },

  // --- GRUPO ALMOÇO (MARMITA) E JANTAR ---
  {
    id: "rec_6_frango_arroz_turbinado_abobora",
    numero: 6,
    nome: "Frango com Arroz Turbinado e Abóbora",
    categoria: "Prato Principal",
    icone: "🍛",
    caloriasEsperadas: 608,
    proteinasEsperadas: 52.9,
    modoPreparo: "Grelhe os 180g de sobrecoxa de frango sem pele com alho e sal. Cozinhe a abóbora em cubos até ficar al dente. Misture o arroz branco cozido com a cenoura ralada e o milho verde.",
    dicaMarmita: "A abóbora cabotiá não solta água excessiva, ideal para conservar a marmita perfeita por até 4 dias na geladeira.",
    ingredientes: [
      { foodId: "arroz_branco", quantidade: 120, pesoDesc: "120g" },
      { foodId: "frango_grelhado", quantidade: 180, pesoDesc: "180g" },
      { foodId: "abobora_cabotia", quantidade: 130, pesoDesc: "130g" },
      { foodId: "cenoura_cozida", quantidade: 40, pesoDesc: "40g" },
      { foodId: "milho_verde", quantidade: 30, pesoDesc: "30g" }
    ]
  },
  {
    id: "rec_7_arroz_calabresa_frango_batata",
    numero: 7,
    nome: "Arroz com Calabresa, Frango e Batata",
    categoria: "Prato Principal",
    icone: "🍲",
    caloriasEsperadas: 580,
    proteinasEsperadas: 50.6,
    modoPreparo: "Refogue a calabresa picadinha para soltar o aroma, junte os 170g de sobrecoxa de frango sem pele em cubos e doure. Cozinhe a batata inglesa em cubos e sirva com o arroz branco.",
    dicaMarmita: "O tempero da calabresa aromatiza toda a marmita, mantendo um sabor incrível mesmo reaquecida no dia seguinte.",
    ingredientes: [
      { foodId: "arroz_branco", quantidade: 110, pesoDesc: "110g" },
      { foodId: "calabresa_tempero", quantidade: 15, pesoDesc: "15g" },
      { foodId: "frango_grelhado", quantidade: 170, pesoDesc: "170g" },
      { foodId: "batata_inglesa", quantidade: 120, pesoDesc: "120g" }
    ]
  },
  {
    id: "rec_8_pernil_mandioca",
    numero: 8,
    nome: "Pernil Suíno Acebolado com Mandioca",
    categoria: "Prato Principal",
    icone: "🥩",
    caloriasEsperadas: 520,
    proteinasEsperadas: 50.0,
    modoPreparo: "Acebole os cubos de pernil suíno magro com páprica doce e chimichurri. Cozinhe a mandioca até ficar bem macia e cremosa, acompanhada de rodelas de cenoura cozida.",
    dicaMarmita: "A mandioca requentada no micro-ondas com o caldinho do pernil acebolado fica extremamente saborosa e macia.",
    ingredientes: [
      { foodId: "pernil_suino", quantidade: 170, pesoDesc: "170g" },
      { foodId: "mandioca_cozida", quantidade: 130, pesoDesc: "130g" },
      { foodId: "cenoura_cozida", quantidade: 80, pesoDesc: "80g" }
    ]
  },
  {
    id: "rec_9_moela_molho_arroz_abobora",
    numero: 9,
    nome: "Moela ao Molho com Arroz e Abóbora",
    categoria: "Prato Principal",
    icone: "🥘",
    caloriasEsperadas: 520,
    proteinasEsperadas: 58.0,
    modoPreparo: "Cozinhe a moela na panela de pressão por 25-30 min com o molho de tomate tradicional, cebola e pimentão até amaciar. Sirva sobre o arroz com a abóbora cozida.",
    dicaMarmita: "O molho encorpado impede que o arroz resseque na geladeira. Uma das marmitas mais econômicas e ricas em proteína.",
    ingredientes: [
      { foodId: "arroz_branco", quantidade: 130, pesoDesc: "130g" },
      { foodId: "moela_frango", quantidade: 180, pesoDesc: "180g" },
      { foodId: "molho_tomate", quantidade: 50, pesoDesc: "50g" },
      { foodId: "abobora_cabotia", quantidade: 120, pesoDesc: "120g" }
    ]
  },
  {
    id: "rec_10_figado_arroz_batata_doce",
    numero: 10,
    nome: "Fígado Acebolado com Arroz e Batata-Doce",
    categoria: "Prato Principal",
    icone: "🥩",
    caloriasEsperadas: 525,
    proteinasEsperadas: 48.0,
    modoPreparo: "Grelhe rapidamente os bifes de fígado bovino com cebola para não endurecer. Acompanhe com a batata-doce cozida e o arroz branco soltinho.",
    dicaMarmita: "Grelhe o fígado ao ponto para que, ao reaquecer no micro-ondas, ele não passe do ponto e continue macio.",
    ingredientes: [
      { foodId: "arroz_branco", quantidade: 110, pesoDesc: "110g" },
      { foodId: "figado_bovino", quantidade: 170, pesoDesc: "170g" },
      { foodId: "batata_doce", quantidade: 110, pesoDesc: "110g" }
    ]
  },
  {
    id: "rec_11_macarrao_proteico",
    numero: 11,
    nome: "Macarrão Proteico com Frango/Pernil",
    categoria: "Prato Principal",
    icone: "🍝",
    caloriasEsperadas: 649,
    proteinasEsperadas: 56.4,
    modoPreparo: "Em fogo médio, envolva o macarrão cozido e a sobrecoxa de frango sem pele desfiada com o molho de tomate e milho. Desligue o fogo e misture a muçarela para derreter na massa.",
    dicaMarmita: "O molho de tomate protege a massa durante o resfriamento. No micro-ondas da firma, o queijo funde novamente com aroma espetacular.",
    ingredientes: [
      { foodId: "macarrao_cozido", quantidade: 140, pesoDesc: "140g" },
      { foodId: "frango_grelhado", quantidade: 170, pesoDesc: "170g" },
      { foodId: "molho_tomate", quantidade: 60, pesoDesc: "60g" },
      { foodId: "milho_verde", quantidade: 30, pesoDesc: "30g" },
      { foodId: "queijo_mucarela", quantidade: 15, pesoDesc: "15g" }
    ]
  }
];
