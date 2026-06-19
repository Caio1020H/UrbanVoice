/* ═══════════════════════════════════════════════════════════════
   URBAN VOICE — DATA LAYER
   data.js — localStorage CRUD + seed data
═══════════════════════════════════════════════════════════════ */

const DB_KEYS = {
  REPORTS: 'uv_reports',
  USERS:   'uv_users',
};

/* ─────────────────────────────────────────
   REPORTS
───────────────────────────────────────── */
function getReports() {
  try {
    const data = localStorage.getItem(DB_KEYS.REPORTS);
    if (!data) return [];
    return JSON.parse(data);
  } catch { return []; }
}

function saveReports(reports) {
  localStorage.setItem(DB_KEYS.REPORTS, JSON.stringify(reports));
}

function getReportById(id) {
  return getReports().find(r => r.id === id) || null;
}

function addReport(report) {
  const reports = getReports();
  reports.unshift(report);
  saveReports(reports);
  return report;
}

function updateReport(updatedReport) {
  const reports = getReports();
  const idx = reports.findIndex(r => r.id === updatedReport.id);
  if (idx === -1) return false;
  reports[idx] = updatedReport;
  saveReports(reports);
  return true;
}

/* ─────────────────────────────────────────
   USERS
───────────────────────────────────────── */
function getUsers() {
  try {
    const data = localStorage.getItem(DB_KEYS.USERS);
    if (!data) return [];
    return JSON.parse(data);
  } catch { return []; }
}

function saveUsers(users) {
  localStorage.setItem(DB_KEYS.USERS, JSON.stringify(users));
}

function getUserById(id) {
  return getUsers().find(u => u.id === id) || null;
}

function getUserByEmail(email) {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

function addUser(user) {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
  return user;
}

function updateUser(updatedUser) {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === updatedUser.id);
  if (idx === -1) return false;
  users[idx] = updatedUser;
  saveUsers(users);
  return true;
}

/* ─────────────────────────────────────────
   GENERATE ID
───────────────────────────────────────── */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ─────────────────────────────────────────
   CATEGORY HELPERS
───────────────────────────────────────── */
const CATEGORY_INFO = {
  buraco:     { emoji: '🕳️', label: 'Buraco / Cratera' },
  saneamento: { emoji: '💧', label: 'Saneamento / Esgoto' },
  iluminacao: { emoji: '💡', label: 'Iluminação Pública' },
  eletricidade: { emoji: '⚡', label: 'Eletricidade / Fiação' },
  alagamento: { emoji: '🌊', label: 'Alagamento / Enchente' },
  calcada:    { emoji: '🚶', label: 'Calçada / Acessibilidade' },
  lixo:       { emoji: '🗑️', label: 'Lixo / Descarte Irregular' },
  outro:      { emoji: '📍', label: 'Outro' },
};

function getCategoryInfo(cat) {
  return CATEGORY_INFO[cat] || CATEGORY_INFO.outro;
}

/* ─────────────────────────────────────────
   STATUS HELPERS
───────────────────────────────────────── */
const STATUS_INFO = {
  criada:    { label: 'Criada',                emoji: '📝', cssClass: 'status-criada' },
  validacao: { label: 'Em Validação',          emoji: '🔍', cssClass: 'status-validacao' },
  confirmada:{ label: 'Confirmada',            emoji: '✅', cssClass: 'status-confirmada' },
  reportada: { label: 'Reportada Oficialmente',emoji: '📢', cssClass: 'status-reportada' },
  analise:   { label: 'Em Análise',            emoji: '⚙️', cssClass: 'status-analise' },
  resolvida: { label: 'Resolvida',             emoji: '🎉', cssClass: 'status-resolvida' },
  arquivada: { label: 'Arquivada',             emoji: '📦', cssClass: 'status-arquivada' },
};

function getStatusInfo(status) {
  return STATUS_INFO[status] || STATUS_INFO.criada;
}

/* ─────────────────────────────────────────
   SEED DATA — Realistic São Paulo Reports
───────────────────────────────────────── */
function seedData() {
  if (getReports().length > 0) return; // already seeded

  const demoUserId = 'demo-user-001';
  const user2 = 'user-002';
  const user3 = 'user-003';
  const user4 = 'user-004';

  // Seed users including demo account
  if (getUsers().length === 0) {
    saveUsers([
      {
        id: demoUserId,
        name: 'Demo User',
        email: 'demo@urbanvoice.app',
        password: 'demo123',
        neighborhood: 'Vila Madalena',
        createdAt: new Date(Date.now() - 30*24*60*60*1000).toISOString(),
        reputation: 78,
        validatedCount: 14,
        reportsCount: 5,
      },
      { id: user2, name: 'Maria Santos', email: 'maria@ex.com', password: '123456', neighborhood: 'Pinheiros', createdAt: new Date(Date.now() - 60*24*60*60*1000).toISOString(), reputation: 92, validatedCount: 31, reportsCount: 8 },
      { id: user3, name: 'João Oliveira', email: 'joao@ex.com', password: '123456', neighborhood: 'Mooca', createdAt: new Date(Date.now() - 90*24*60*60*1000).toISOString(), reputation: 65, validatedCount: 9, reportsCount: 12 },
      { id: user4, name: 'Ana Costa', email: 'ana@ex.com', password: '123456', neighborhood: 'Capão Redondo', createdAt: new Date(Date.now() - 14*24*60*60*1000).toISOString(), reputation: 45, validatedCount: 3, reportsCount: 2 },
    ]);
  }

  const now = Date.now();
  const day = 24*60*60*1000;

  const reports = [
    {
      id: generateId(),
      title: 'Buraco gigante bloqueia faixa de rolamento na Av. Paulista',
      description: 'Cratera de aproximadamente 2 metros de diâmetro e 40cm de profundidade no cruzamento com a Rua Consolação. Veículos estão desviando pela calçada, causando risco a pedestres. Já ocorreram dois acidentes desde ontem.',
      category: 'buraco',
      imageBase64: null,
      lat: -23.5618,
      lng: -46.6565,
      address: 'Av. Paulista, 1578 - Bela Vista, São Paulo',
      createdAt: new Date(now - 3*day).toISOString(),
      status: 'confirmada',
      authorId: user3,
      severity: 5,
      affectedPeople: 850,
      confirmations: [demoUserId, user2, user4, 'u5', 'u6', 'u7', 'u8'],
      likes: [demoUserId, user2, user3, user4, 'u5', 'u6'],
      comments: [
        { id: generateId(), userId: user2, userName: 'Maria Santos', text: 'Confirmado! Passei ali de manhã, está péssimo. Dois carros já bateram.', createdAt: new Date(now - 2.5*day).toISOString() },
        { id: generateId(), userId: demoUserId, userName: 'Demo User', text: 'A Prefeitura precisa agir urgente. Reportei também pelo 156.', createdAt: new Date(now - 1*day).toISOString() },
        { id: generateId(), userId: user4, userName: 'Ana Costa', text: 'Moto caiu ali ontem à noite!', createdAt: new Date(now - 0.5*day).toISOString() },
      ],
      urgencyScore: 0,
      statusHistory: [
        { status: 'criada', date: new Date(now - 3*day).toISOString(), note: 'Denúncia registrada.' },
        { status: 'validacao', date: new Date(now - 2.8*day).toISOString(), note: 'Aguardando confirmações.' },
        { status: 'confirmada', date: new Date(now - 2*day).toISOString(), note: '7 usuários confirmaram o problema.' },
      ],
    },
    {
      id: generateId(),
      title: 'Esgoto a céu aberto há 6 dias na Rua das Flores',
      description: 'Tubulação rompida jogando esgoto diretamente na via pública. Cheiro insuportável, crianças passando na rua antes de ir à escola. Risco sério de contaminação. O bueiro transbordou depois das chuvas.',
      category: 'saneamento',
      imageBase64: null,
      lat: -23.5951,
      lng: -46.6388,
      address: 'Rua das Flores, 340 - Vila Mariana, São Paulo',
      createdAt: new Date(now - 6*day).toISOString(),
      status: 'reportada',
      authorId: demoUserId,
      severity: 4,
      affectedPeople: 320,
      confirmations: [user2, user3, 'u5', 'u6', 'u7'],
      likes: [user2, user3, user4],
      comments: [
        { id: generateId(), userId: user3, userName: 'João Oliveira', text: 'Confirmado. O cheiro está tomendo o quarteirão todo.', createdAt: new Date(now - 5*day).toISOString() },
      ],
      urgencyScore: 0,
      statusHistory: [
        { status: 'criada', date: new Date(now - 6*day).toISOString(), note: 'Denúncia registrada.' },
        { status: 'validacao', date: new Date(now - 5.5*day).toISOString(), note: 'Aguardando confirmações.' },
        { status: 'confirmada', date: new Date(now - 4*day).toISOString(), note: '5 confirmações recebidas.' },
        { status: 'reportada', date: new Date(now - 2*day).toISOString(), note: 'Denúncia enviada à SABESP via protocolo #2026-04-1123.' },
      ],
    },
    {
      id: generateId(),
      title: '12 postes sem luz na Rua Capitão Antônio Rosa',
      description: 'Toda a extensão da rua está às escuras. Já houve dois assaltos nos últimos 3 dias após o apagão. Moradores estão com medo de sair à noite. A Enel foi acionada duas vezes sem resposta.',
      category: 'iluminacao',
      imageBase64: null,
      lat: -23.5629,
      lng: -46.6933,
      address: 'R. Cap. Antônio Rosa, 700 - Pinheiros, São Paulo',
      createdAt: new Date(now - 9*day).toISOString(),
      status: 'analise',
      authorId: user2,
      severity: 4,
      affectedPeople: 440,
      confirmations: [demoUserId, user3, user4, 'u5', 'u6', 'u7', 'u8', 'u9', 'u10'],
      likes: [demoUserId, user3, 'u5', 'u6', 'u7'],
      comments: [
        { id: generateId(), userId: demoUserId, userName: 'Demo User', text: 'Passei às 22h e estava completamente no escuro. Muito perigoso.', createdAt: new Date(now - 7*day).toISOString() },
        { id: generateId(), userId: user3, userName: 'João Oliveira', text: 'A Enel ignorou os chamados. Precisamos pressionar mais.', createdAt: new Date(now - 6*day).toISOString() },
      ],
      urgencyScore: 0,
      statusHistory: [
        { status: 'criada', date: new Date(now - 9*day).toISOString(), note: 'Denúncia registrada.' },
        { status: 'validacao', date: new Date(now - 8.5*day).toISOString(), note: 'Aguardando confirmações.' },
        { status: 'confirmada', date: new Date(now - 7*day).toISOString(), note: '9 confirmações — alta credibilidade.' },
        { status: 'reportada', date: new Date(now - 5*day).toISOString(), note: 'Relatório enviado à Enel e à Prefeitura.' },
        { status: 'analise', date: new Date(now - 2*day).toISOString(), note: 'Enel confirmou abertura de OS. Previsão: 72h.' },
      ],
    },
    {
      id: generateId(),
      title: 'Rua vira lago após chuvas — moradores isolados',
      description: 'A Rua João Teodoro alaga completamente a cada chuva moderada. A água chega ao joelho de adultos. Já chegou a carros. Famílias ficam ilhadas por horas. A causa é o córrego entupido há meses.',
      category: 'alagamento',
      imageBase64: null,
      lat: -23.5344,
      lng: -46.6246,
      address: 'R. João Teodoro, 90 - Brás, São Paulo',
      createdAt: new Date(now - 2*day).toISOString(),
      status: 'validacao',
      authorId: user4,
      severity: 5,
      affectedPeople: 600,
      confirmations: [demoUserId, user3, 'u5'],
      likes: [demoUserId, user2],
      comments: [
        { id: generateId(), userId: demoUserId, userName: 'Demo User', text: 'Confirmei pessoalmente. O córrego está completamente obstruído.', createdAt: new Date(now - 1.5*day).toISOString() },
      ],
      urgencyScore: 0,
      statusHistory: [
        { status: 'criada', date: new Date(now - 2*day).toISOString(), note: 'Denúncia registrada.' },
        { status: 'validacao', date: new Date(now - 1.5*day).toISOString(), note: 'Aguardando mais confirmações.' },
      ],
    },
    {
      id: generateId(),
      title: 'Calçada destruída impede cadeirantes e idosos',
      description: 'Trecho de 80 metros da calçada está completamente destruído. Azulejos levantados, buracos e desníveis graves. Vi uma idosa cair na semana passada. Escola de crianças especiais usa essa rota diariamente.',
      category: 'calcada',
      imageBase64: null,
      lat: -23.6005,
      lng: -46.6747,
      address: 'Av. Jornalista Roberto Marinho, 100 - Moema, São Paulo',
      createdAt: new Date(now - 15*day).toISOString(),
      status: 'criada',
      authorId: user3,
      severity: 3,
      affectedPeople: 200,
      confirmations: [user2, 'u5'],
      likes: [user2, user4],
      comments: [],
      urgencyScore: 0,
      statusHistory: [
        { status: 'criada', date: new Date(now - 15*day).toISOString(), note: 'Denúncia registrada.' },
      ],
    },
    {
      id: generateId(),
      title: 'Lixão clandestino cresce há 2 meses no parque',
      description: 'Uma área de fundo de vale no Parque Estadual foi transformada em lixão clandestino. Há colchões, entulho de obras, lixo eletrônico e até produtos químicos. Risco ambiental grave para o córrego adjacente.',
      category: 'lixo',
      imageBase64: null,
      lat: -23.6201,
      lng: -46.7031,
      address: 'Parque Estadual das Pedras Brancas, Campo Limpo, São Paulo',
      createdAt: new Date(now - 25*day).toISOString(),
      status: 'confirmada',
      authorId: user2,
      severity: 3,
      affectedPeople: 150,
      confirmations: [demoUserId, user3, user4, 'u5', 'u6'],
      likes: [demoUserId, user3],
      comments: [
        { id: generateId(), userId: user4, userName: 'Ana Costa', text: 'Filmei o local. Tem produto químico jogado direto no rio.', createdAt: new Date(now - 20*day).toISOString() },
      ],
      urgencyScore: 0,
      statusHistory: [
        { status: 'criada', date: new Date(now - 25*day).toISOString(), note: 'Denúncia registrada.' },
        { status: 'validacao', date: new Date(now - 24*day).toISOString(), note: 'Verificação iniciada.' },
        { status: 'confirmada', date: new Date(now - 20*day).toISOString(), note: '5 usuários confirmaram o problema.' },
      ],
    },
    {
      id: generateId(),
      title: 'Ponte da Rua Vergueiro com rachaduras visíveis na estrutura',
      description: 'A ponte está com rachaduras profundas na estrutura de concreto. Dá para ver as barras de ferro expostas com ferrugem. Caminhões passam o dia todo. Uma tragédia anunciada.',
      category: 'outro',
      imageBase64: null,
      lat: -23.5835,
      lng: -46.6342,
      address: 'Rua Vergueiro s/n - Liberdade, São Paulo',
      createdAt: new Date(now - 5*day).toISOString(),
      status: 'reportada',
      authorId: user3,
      severity: 5,
      affectedPeople: 1200,
      confirmations: [demoUserId, user2, user4, 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12'],
      likes: [demoUserId, user2, user3, 'u5', 'u6', 'u7', 'u8', 'u9'],
      comments: [
        { id: generateId(), userId: user2, userName: 'Maria Santos', text: 'Isso é urgente! Um engenheiro da prefeitura precisa ver isso agora.', createdAt: new Date(now - 4*day).toISOString() },
        { id: generateId(), userId: demoUserId, userName: 'Demo User', text: 'Já entrei em contato com a ANTT e a Defesa Civil.', createdAt: new Date(now - 3*day).toISOString() },
        { id: generateId(), userId: user4, userName: 'Ana Costa', text: 'Moradores estão aterrorizados. Que isso seja resolvido!', createdAt: new Date(now - 2*day).toISOString() },
      ],
      urgencyScore: 0,
      statusHistory: [
        { status: 'criada', date: new Date(now - 5*day).toISOString(), note: 'Denúncia registrada.' },
        { status: 'validacao', date: new Date(now - 4.8*day).toISOString(), note: 'Verificação iniciada.' },
        { status: 'confirmada', date: new Date(now - 3.5*day).toISOString(), note: '12 confirmações — prioridade máxima.' },
        { status: 'reportada', date: new Date(now - 1*day).toISOString(), note: 'Notificação enviada à Defesa Civil e DER-SP.' },
      ],
    },
    {
      id: generateId(),
      title: 'Semáforo quebrado causa acidentes no cruzamento',
      description: 'O semáforo do cruzamento está sem funcionar há 4 dias. Sem sinalização, motoristas não cedem passagem. Aconteceram pelo menos 3 acidentes desde então, incluindo um com motociclista hospitalizado.',
      category: 'outro',
      imageBase64: null,
      lat: -23.5480,
      lng: -46.6393,
      address: 'Av. Brasil com Rua Augusta - Consolação, São Paulo',
      createdAt: new Date(now - 4*day).toISOString(),
      status: 'analise',
      authorId: demoUserId,
      severity: 4,
      affectedPeople: 500,
      confirmations: [user2, user3, 'u5', 'u6', 'u7', 'u8'],
      likes: [user2, user3, user4, 'u5'],
      comments: [
        { id: generateId(), userId: user2, userName: 'Maria Santos', text: 'Passando ali todo dia. É um caos. Já presenciei 2 batidas.', createdAt: new Date(now - 3*day).toISOString() },
      ],
      urgencyScore: 0,
      statusHistory: [
        { status: 'criada', date: new Date(now - 4*day).toISOString(), note: 'Denúncia registrada.' },
        { status: 'validacao', date: new Date(now - 3.8*day).toISOString(), note: 'Verificação iniciada.' },
        { status: 'confirmada', date: new Date(now - 3*day).toISOString(), note: '6 confirmações.' },
        { status: 'reportada', date: new Date(now - 2*day).toISOString(), note: 'Enviado à CET-SP.' },
        { status: 'analise', date: new Date(now - 0.5*day).toISOString(), note: 'CET confirmou inspeção agendada para amanhã.' },
      ],
    },
    {
      id: generateId(),
      title: 'Área de lazer fechada por risco de desabamento',
      description: 'A cobertura da área de lazer do parque municipal está com a estrutura comprometida. Já caíram pedaços de concreto. A prefeitura fechou o acesso mas nunca fez o reparo. Há 8 meses assim.',
      category: 'outro',
      imageBase64: null,
      lat: -23.5762,
      lng: -46.7144,
      address: 'Parque Municipal Estadual da Água Branca, Perdizes, São Paulo',
      createdAt: new Date(now - 60*day).toISOString(),
      status: 'resolvida',
      authorId: user2,
      severity: 4,
      affectedPeople: 300,
      confirmations: [demoUserId, user3, 'u5', 'u6'],
      likes: [demoUserId, user3, user4],
      comments: [
        { id: generateId(), userId: demoUserId, userName: 'Demo User', text: 'Finalmente resolvido! Demorou mas aconteceu.', createdAt: new Date(now - 5*day).toISOString() },
      ],
      urgencyScore: 0,
      statusHistory: [
        { status: 'criada', date: new Date(now - 60*day).toISOString(), note: 'Denúncia registrada.' },
        { status: 'confirmada', date: new Date(now - 55*day).toISOString(), note: 'Problema confirmado.' },
        { status: 'reportada', date: new Date(now - 45*day).toISOString(), note: 'Notificado à Subprefeitura Lapa.' },
        { status: 'analise', date: new Date(now - 30*day).toISOString(), note: 'Reforma aprovada no orçamento.' },
        { status: 'resolvida', date: new Date(now - 7*day).toISOString(), note: 'Reparo concluído e área reaberta à população.' },
      ],
    },
    {
      id: generateId(),
      title: 'Bueiro aberto no meio da calçada — risco de queda',
      description: 'Tampa de bueiro sumiu e deixou buraco de 50cm de diâmetro no meio da calçada mais movimentada do bairro. Já houve um acidente com um ciclista. Pior: fica perto de uma escola.',
      category: 'calcada',
      imageBase64: null,
      lat: -23.5506,
      lng: -46.6333,
      address: 'Rua Augusta, 800 - Consolação, São Paulo',
      createdAt: new Date(now - 1*day).toISOString(),
      status: 'validacao',
      authorId: user4,
      severity: 4,
      affectedPeople: 180,
      confirmations: [user2, 'u5'],
      likes: [user2],
      comments: [],
      urgencyScore: 0,
      statusHistory: [
        { status: 'criada', date: new Date(now - 1*day).toISOString(), note: 'Denúncia registrada.' },
        { status: 'validacao', date: new Date(now - 0.8*day).toISOString(), note: 'Aguardando confirmações.' },
      ],
    },
  ];

  // Calculate initial scores
  const scoredReports = reports.map(r => ({
    ...r,
    urgencyScore: calculateUrgencyScore(r),
  }));

  saveReports(scoredReports);
}
