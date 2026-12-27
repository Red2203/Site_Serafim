/**
 * ============================================================================
 * SERAFIM STORE (@serafimsstore) — CONFIGURAÇÕES E CATÁLOGO DE PRODUTOS
 * ============================================================================
 * Edite este arquivo para atualizar facilmente:
 *  - Dados de contato (Instagram, WhatsApp, E-mail)
 *  - Preços (price)
 *  - Status de estoque (inStock: true para "Em estoque" | false para "Fora de estoque")
 *  - Links/caminhos das imagens (image: ex. "images/produto-1.jpg")
 */

const STORE_CONFIG = {
  brandName: "Serafim",
  storeFullName: "Serafim Store",
  instagramHandle: "@serafimsstore",
  instagramUrl: "https://instagram.com/serafimsstore",
  // Número no formato internacional sem '+' ou espaços (ex: 5511999999999)
  whatsappNumber: "5500999999999",
  whatsappDisplay: "(00) 99999-9999",
  email: "contato@serafimsstore.com",
};

const PRODUCTS = [
  // ==========================================================================
  // PULSEIRAS E BRACELETES
  // ==========================================================================
  {
    id: "pulseira-tachas-piramide",
    name: "Pulseira de couro preta com tachas pirâmide prateadas",
    category: "Pulseiras/Braceletes",
    price: "R$ 18,80",
    inStock: true,
    images: [
      "images/pulseira-tachas-piramide.jpg",
      "images/pulseira-tachas-piramide-2.jpg",
    ],
    description: "Couro sintético preto com fileira de tachas pirâmide metálicas em prata.",
  },
  {
    id: "pulseira-tachas-estrela",
    name: "Pulseira de couro preta com tachas de estrela",
    category: "Pulseiras/Braceletes",
    price: "R$ 18,80",
    inStock: true,
    images: [
      "images/pulseira-tachas-estrela.jpg",
      "images/pulseira-tachas-estrela-2.jpg",
    ],
    description: "Pulseira em couro preto com rebites metálicos em formato de estrela.",
  },
  {
    id: "kit-pulseiras-ilhos",
    name: "Kit de pulseiras de couro com tachas e ilhós",
    category: "Pulseiras/Braceletes",
    price: "R$ 18,80",
    inStock: true,
    images: [
      "images/kit-pulseiras-ilhos.jpg",
      "images/kit-pulseiras-ilhos-2.jpg",
      "images/kit-pulseiras-ilhos-3.jpg",
    ],
    description: "Conjunto coordenado de pulseiras pretas com ilhós e tachas metálicas.",
  },
  {
    id: "bracelete-spikes",
    name: "Bracelete de couro com spikes",
    category: "Pulseiras/Braceletes",
    price: "R$ 18,80",
    inStock: false,
    images: [
      "images/bracelete-spikes.jpg",
      "images/bracelete-spikes-2.jpg",
      "images/bracelete-spikes-3.jpg",
      "images/bracelete-spikes-4.jpg",
    ],
    description: "Bracelete largo em couro preto estruturado com spikes pontiagudos.",
  },

  // ==========================================================================
  // COLARES E CHOKERS
  // ==========================================================================
  {
    id: "colar-cruz-gotica-dourado",
    name: "Colar Cruz Gótica ornamentada em dourado/envelhecido",
    category: "Colares",
    price: "R$ 00,00",
    inStock: true,
    images: [
      "images/colar-cruz-gotica-dourado.jpg",
      "images/colar-cruz-gotica-dourado-2.jpg",
      "images/colar-cruz-gotica-dourado-3.jpg",
    ],
    description: "Pingente de cruz gótica ricamente ornamentada com acabamento dourado envelhecido.",
  },
  {
    id: "colar-lua-crescente-dourado",
    name: "Colar Lua Crescente dourado/envelhecido",
    category: "Colares",
    price: "R$ 00,00",
    inStock: true,
    images: [
      "images/colar-lua-crescente-dourado.jpg",
      "images/colar-lua-crescente-dourado-2.jpg",
      "images/colar-lua-crescente-dourado-3.jpg",
    ],
    description: "Colar delicado com pingente de lua crescente em tom dourado vintage.",
  },
  {
    id: "colar-fada-na-lua",
    name: "Colar Fada na Lua prateado",
    category: "Colares",
    price: "R$ 00,00",
    inStock: true,
    images: [
      "images/colar-fada-na-lua.jpg",
      "images/colar-fada-na-lua-2.jpg",
      "images/colar-fada-na-lua-3.jpg",
    ],
    description: "Pingente detalhado de fada repousando sobre lua crescente em prata envelhecida.",
  },
  {
    id: "colar-relicario-morcego",
    name: "Colar Relicário Coração com Morcego prateado",
    category: "Colares",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/colar-relicario-morcego.jpg",
    ],
    description: "Relicário em formato de coração adornado com morcego em relevo prateado.",
  },
  {
    id: "colar-coracao-vazado-cruz",
    name: "Colar Coração vazado com Cruz prateada",
    category: "Colares",
    price: "R$ 00,00",
    inStock: true,
    images: [
      "images/colar-coracao-vazado-cruz.jpg",
      "images/colar-coracao-vazado-cruz-2.jpg",
      "images/colar-coracao-vazado-cruz-3.jpg",
    ],
    description: "Pingente de coração vazado com cruz central em metal prateado.",
  },
  {
    id: "colar-cordao-cruz",
    name: "Colar com cordão preto e pingente de cruz",
    category: "Colares",
    price: "R$ 00,00",
    inStock: true,
    images: [
      "images/colar-cordao-cruz.jpg",
      "images/colar-cordao-cruz-2.jpg",
    ],
    description: "Cordão preto ajustável acompanhado de pingente minimalista de cruz.",
  },
  {
    id: "choker-renda-gotica",
    name: "Choker preta de renda estilo gótico",
    category: "Chokers",
    price: "R$ 00,00",
    inStock: true,
    images: [
      "images/choker-renda-gotica.jpg",
    ],
    description: "Choker em renda preta trabalhada com estética vitoriana e gótica.",
  },

  // ==========================================================================
  // CINTOS
  // ==========================================================================
  {
    id: "cinto-corrente-cruz",
    name: "Cinto corrente com pingentes de cruz",
    category: "Cintos",
    price: "R$ 00,00",
    inStock: true,
    images: [
      "images/cinto-corrente-cruz.jpg",
      "images/cinto-corrente-cruz-2.jpg",
    ],
    description: "Cinto de corrente metálica prateada com pingentes de cruz ao longo da peça.",
  },
  {
    id: "cinto-tachas-piramide-dupla",
    name: "Cinto preto com tachas pirâmide fileira dupla",
    category: "Cintos",
    price: "R$ 37,00",
    inStock: true,
    images: [
      "images/cinto-tachas-piramide-dupla.jpg",
      "images/cinto-tachas-piramide-dupla-2.jpg",
      "images/cinto-tachas-piramide-dupla-3.jpg",
    ],
    description: "Cinto preto clássico punk/gótico com duas fileiras contínuas de tachas pirâmide.",
  },
  {
    id: "cinto-bala-rebites",
    name: "Cinto preto estilo bala/rebites metálicos",
    category: "Cintos",
    price: "R$ 37,00",
    inStock: false,
    images: [
      "images/cinto-bala-rebites.jpg",
      "images/cinto-bala-rebites-2.jpg",
      "images/cinto-bala-rebites-3.jpg",
      "images/cinto-bala-rebites-4.jpg",
    ],
    description: "Cinto preto de couro com detalhes prateados em formato de balas, unissex.",
  },

  // ==========================================================================
  // ANÉIS
  // ==========================================================================
  {
    id: "conjunto-aneis-pedra-preta",
    name: "Conjunto de anéis góticos com pedra preta",
    category: "Anéis",
    price: "R$ 00,00",
    inStock: true,
    images: [
      "images/conjunto-aneis-pedra-preta.jpg",
      "images/conjunto-aneis-pedra-preta-2.jpg",
    ],
    description: "Kit com anéis de estética gótica e pedras pretas facetadas.",
  },
  {
    id: "anel-morcego-pedra-vermelha",
    name: "Anel de morcego preto com pedra vermelha",
    category: "Anéis",
    price: "R$ 00,00",
    inStock: true,
    images: [
      "images/anel-morcego-pedra-vermelha.jpg",
      "images/anel-morcego-pedra-vermelha-2.jpg",
      "images/anel-morcego-pedra-vermelha-3.jpg",
    ],
    description: "Anel escurecido em formato de morcego com pedra central em vermelho sangue.",
  },
  {
    id: "aneis-vintage-caveira",
    name: "Anéis prateados variados estilo vintage/caveira",
    category: "Anéis",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/aneis-vintage-caveira.jpg",
      "images/aneis-vintage-caveira-2.jpg",
    ],
    description: "Seleção de anéis prateados com acabamento envelhecido e detalhes de caveira.",
  },

  // ==========================================================================
  // NOVIDADES E DEMAIS PEÇAS DO INSTAGRAM (@serafimsstore)
  // ==========================================================================
  {
    id: "colar-angelic-faith",
    name: "Angelic Faith — Colar prateado com asas",
    category: "Colares",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/colar-angelic-faith.jpg",
      "images/colar-angelic-faith-2.jpg",
      "images/colar-angelic-faith-3.jpg",
    ],
    description: "Colar prateado com pingente de asas angelicais detalhadas.",
  },
  {
    id: "colar-mavis-morcego",
    name: "Mavis — Colar com pingente de morcego",
    category: "Colares",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/colar-mavis-morcego.jpg",
      "images/colar-mavis-morcego-2.jpg",
      "images/colar-mavis-morcego-3.jpg",
    ],
    description: "Colar prateado com pingente de morcego detalhado e efeito envelhecido.",
  },
  {
    id: "colar-pedra-da-lua",
    name: "Pedra da Lua — Colar místico",
    category: "Colares",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/colar-pedra-da-lua.jpg",
      "images/colar-pedra-da-lua-2.jpg",
      "images/colar-pedra-da-lua-3.jpg",
    ],
    description: "Colar com pedra da lua de estética mística e alternativa.",
  },
  {
    id: "choker-veludo-flor-de-lis",
    name: "Gargantilha de Veludo com Cruz Flor-de-Lis",
    category: "Chokers",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/choker-veludo-flor-de-lis.jpg",
      "images/choker-veludo-flor-de-lis-2.jpg",
    ],
    description: "Gargantilha preta em veludo com pingente de cruz flor-de-lis.",
  },
  {
    id: "colar-cruz-vazada-ornamentada",
    name: "Colar Pingente Cruz Vazada Ornamentada",
    category: "Colares",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/colar-cruz-vazada-ornamentada.jpg",
    ],
    description: "Pingente de cruz vazada com detalhes ornamentados em prata.",
  },
  {
    id: "colar-cruz-prata",
    name: "Colar Pingente de Cruz Prata",
    category: "Colares",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/colar-cruz-prata.jpg",
    ],
    description: "Colar prateado clássico com pingente de cruz.",
  },
  {
    id: "aneis-black-broken-rose",
    name: "Black Broken Rose — Conjunto de Anéis com Rosas Negras",
    category: "Anéis",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/aneis-black-broken-rose.jpg",
    ],
    description: "Conjunto de anéis góticos com rosas negras e acabamento envelhecido.",
  },
  {
    id: "presilhas-her-bones",
    name: "Her Bones — Presilhas de Osso",
    category: "Outros",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/presilhas-her-bones-2.jpg",
    ],
    description: "Par de presilhas de cabelo em formato de osso.",
  },
  {
    id: "meia-midnight-garden",
    name: "Midnight Garden — Meia-Calça Arrastão Floral",
    category: "Outros",
    price: "R$ 00,00",
    inStock: false,
    images: [
      "images/meia-midnight-garden.jpg",
    ],
    description: "Meia-calça arrastão preta com estampa floral gótica.",
  },
];
