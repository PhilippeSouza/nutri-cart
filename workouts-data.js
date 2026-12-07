// BANCO DE DADOS DA FICHA DE TREINOS (A, B, C, D)
const INITIAL_WORKOUTS = [
  {
    id: "A",
    titulo: "Treino A",
    dias: "Seg / Qui",
    grupo: "Peito e Tríceps",
    icone: "💪",
    exercicios: [
      {
        id: "treino_a_1",
        numero: 1,
        nome: "Supino Reto na Máquina (Chest Press)",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Pegada alinhada com o meio/parte baixa do peito, costas e cabeça apoiadas.",
        videoId: "M4Iagnqx4cg",
        backupVideoId: "bKSvckCwvh4"
      },
      {
        id: "treino_a_2",
        numero: 2,
        nome: "Supino Inclinado na Máquina",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Empurre na diagonal para cima sem tirar os ombros do encosto.",
        videoId: "KNuTH1LRq0Y",
        backupVideoId: null
      },
      {
        id: "treino_a_3",
        numero: 3,
        nome: "Voador / Peck Deck (Crucifixo Máquina)",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Mãos na linha dos ombros/peito e cotovelos levemente destravados.",
        videoId: "Tq0LwCOVl4M",
        backupVideoId: "QJT52jGuyVE"
      },
      {
        id: "treino_a_4",
        numero: 4,
        nome: "Tríceps na Polia com Barra Reta",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Cotovelos colados na lateral do corpo; mova só o antebraço.",
        videoId: "Xowd3iqdBS0",
        backupVideoId: null
      },
      {
        id: "treino_a_5",
        numero: 5,
        nome: "Tríceps na Polia com Corda",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Abra as pontas da corda para os lados no final da descida.",
        videoId: "jsntw4tVAgQ",
        backupVideoId: null
      }
    ]
  },
  {
    id: "B",
    titulo: "Treino B",
    dias: "Ter / Sex",
    grupo: "Costas e Bíceps",
    icone: "🏋️",
    exercicios: [
      {
        id: "treino_b_1",
        numero: 1,
        nome: "Puxada Alta na Polia (Pulley Frente)",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Coxas presas na almofada, peito estufado, puxe até a altura do queixo/clavícula.",
        videoId: "4-PsgYmkDsM",
        backupVideoId: "QuNSF_05Gps"
      },
      {
        id: "treino_b_2",
        numero: 2,
        nome: "Remada Baixa Sentada (Triângulo)",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Coluna reta sem balançar o tronco; puxe o triângulo em direção ao umbigo.",
        videoId: "3kqjkP7kqVM",
        backupVideoId: "fZzybnfRhqA"
      },
      {
        id: "treino_b_3",
        numero: 3,
        nome: "Remada Articulada na Máquina",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Peito encostado na almofada da frente; puxe para trás com ombros baixos.",
        videoId: "Sq7rWvJtzDY",
        backupVideoId: "6fIh5HJ1gDg"
      },
      {
        id: "treino_b_4",
        numero: 4,
        nome: "Rosca Bíceps na Polia Baixa (ou Máquina)",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Cotovelos fixos ao lado do corpo; controle a descida.",
        videoId: "4-9Kh81ephA",
        backupVideoId: null
      },
      {
        id: "treino_b_5",
        numero: 5,
        nome: "Rosca Martelo na Polia Baixa (Corda)",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Palmas viradas uma para a outra, tronco firme, puxe até o peito.",
        videoId: "Z2u_WTbDlVc",
        backupVideoId: null
      }
    ]
  },
  {
    id: "C",
    titulo: "Treino C",
    dias: "Qua",
    grupo: "Ombros e Abdômen",
    icone: "🔥",
    exercicios: [
      {
        id: "treino_c_1",
        numero: 1,
        nome: "Desenvolvimento de Ombros na Máquina",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Pegadores começam na altura das orelhas; empurre sem tirar a lombar do banco.",
        videoId: "kTmKo6dSYCM",
        backupVideoId: "Xd5bgkvYdfk"
      },
      {
        id: "treino_c_2",
        numero: 2,
        nome: "Elevação Lateral na Máquina (ou Polia)",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Suba os cotovelos apenas até a linha dos ombros sem encolher o pescoço.",
        videoId: "wgEiBTHmf30",
        backupVideoId: "3vbYw9xklBc"
      },
      {
        id: "treino_c_3",
        numero: 3,
        nome: "Crucifixo Inverso na Máquina (Peck Deck Invertido)",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Sente de frente para o encosto com o peito apoiado e abra os braços para trás.",
        videoId: "EJa1ngwUraw",
        backupVideoId: "5HDkxzxe400"
      },
      {
        id: "treino_c_4",
        numero: 4,
        nome: "Abdominal na Máquina (Crunch)",
        series: 3,
        reps: "3x 12-15 reps",
        dica: "Enrole o tronco fazendo força na barriga, sem puxar com os braços.",
        videoId: "f783163as1M",
        backupVideoId: null
      },
      {
        id: "treino_c_5",
        numero: 5,
        nome: "Prancha Abdominal no Colchonete",
        series: 3,
        reps: "3x 30-45 seg",
        dica: "Cotovelos abaixo dos ombros, abdômen e glúteos contraídos em linha reta.",
        videoId: "sEw8EGZBC1w",
        backupVideoId: null
      }
    ]
  },
  {
    id: "D",
    titulo: "Treino D",
    dias: "Sáb",
    grupo: "Pernas Completas",
    icone: "🦵",
    exercicios: [
      {
        id: "treino_d_1",
        numero: 1,
        nome: "Leg Press 45°",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Lombar e quadril colados no banco; não trave os joelhos no topo.",
        videoId: "lHZUF_s3q9c",
        backupVideoId: "ptbCZAaF3S0"
      },
      {
        id: "treino_d_2",
        numero: 2,
        nome: "Cadeira Extensora",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Alinhe o joelho com o eixo da máquina e segure firme nas alças laterais.",
        videoId: "tcdgal1epsI",
        backupVideoId: null
      },
      {
        id: "treino_d_3",
        numero: 3,
        nome: "Cadeira Flexora",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Trave bem a almofada sobre as coxas e controle a volta do peso.",
        videoId: "4LbXoG1tvNE",
        backupVideoId: null
      },
      {
        id: "treino_d_4",
        numero: 4,
        nome: "Agachamento Hack na Máquina",
        series: 3,
        reps: "3x 10-12 reps",
        dica: "Ombros e costas bem apoiados; desça até ~90° nos joelhos com calcanhares firmes.",
        videoId: "TA5oAKI_Nxw",
        backupVideoId: "Whp712OHPl8"
      },
      {
        id: "treino_d_5",
        numero: 5,
        nome: "Cadeira Abdutora",
        series: 3,
        reps: "3x 12-15 reps",
        dica: "Costas apoiadas no encosto, abra as pernas sem dar trancos.",
        videoId: "S9OtoSJdMWo",
        backupVideoId: null
      },
      {
        id: "treino_d_6",
        numero: 6,
        nome: "Panturrilha Sentado na Máquina (ou Leg Press)",
        series: 3,
        reps: "3x 12-15 reps",
        dica: "Alongue bem o calcanhar para baixo e segure 1 segundo no topo.",
        videoId: "MC3J4R8aigs",
        backupVideoId: "Ua7jx6wKyMw"
      }
    ]
  }
];
