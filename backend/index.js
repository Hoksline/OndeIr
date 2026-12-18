const express = require('express');
const cors = require('cors');
const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// --- Banco de dados de rolês ---
const lugares = [
  {
    id: 1,
    nome: "Terraço Itália",
    tipo: "comer",
    categoria: "casal",
    valor: "$$$",
    avaliacao: "4.8",
    distancia: "1,2 km",
    tempoChegada: "6 min de carro",
    endereco: "Av. Ipiranga, 344 — Centro",
    descricao: "Jantar aconchegante, perfeito para casal",
    ambiente: "Ambiente aconchegante",
    horario: "Aberto até 23h",
    imagem: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 2,
    nome: "Casa Verde Bistrô",
    tipo: "comer",
    categoria: "casal",
    valor: "$$$",
    avaliacao: "4.9",
    distancia: "2,1 km",
    tempoChegada: "9 min de carro",
    endereco: "Rua das Flores, 240 — Centro",
    descricao: "Pratos autorais e clima intimista para dois",
    ambiente: "Clima intimista",
    horario: "Aberto até 23h30",
    imagem: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 3,
    nome: "Pizzaria Braz",
    tipo: "comer",
    categoria: "familia",
    valor: "$$",
    avaliacao: "4.8",
    distancia: "1,5 km",
    tempoChegada: "7 min de carro",
    endereco: "Rua dos Pinheiros, 610 — Jardins",
    descricao: "Pizzas deliciosas e ambiente acolhedor para todos.",
    ambiente: "Acolhedor",
    horario: "Aberto até 23h",
    imagem: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 4,
    nome: "Livraria & Café Cultura",
    tipo: "comer",
    categoria: "sozinho",
    valor: "$",
    avaliacao: "4.9",
    distancia: "650 m",
    tempoChegada: "8 min a pé",
    endereco: "Rua da Paz, 95 — Centro",
    descricao: "Lugar calmo para tomar um café e ler um livro.",
    ambiente: "Tranquilo",
    horario: "Aberto até 20h",
    imagem: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 5,
    nome: "Bar do Zé",
    tipo: "beber",
    categoria: "amigos",
    valor: "$$",
    avaliacao: "4.7",
    distancia: "1,8 km",
    tempoChegada: "8 min de carro",
    endereco: "Rua Augusta, 512 — Vila Nova",
    descricao: "Cerveja gelada e porções ótimas.",
    ambiente: "Descontraído",
    horario: "Aberto até 00h",
    imagem: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 6,
    nome: "Club Neon Beats",
    tipo: "festa",
    categoria: "amigos",
    valor: "$$$",
    avaliacao: "4.6",
    distancia: "4,0 km",
    tempoChegada: "15 min de carro",
    endereco: "Av. das Nações, 2040 — Zona Sul",
    descricao: "Pista de dança, DJs e som animado para curtir com a turma.",
    ambiente: "Agito total",
    horario: "Aberto até 04h",
    imagem: "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: 7,
    nome: "Parque Ibirapuera",
    tipo: "passeio",
    categoria: "familia",
    valor: "$",
    avaliacao: "4.9",
    distancia: "3,2 km",
    tempoChegada: "12 min de carro",
    endereco: "Av. Pedro Álvares Cabral — Vila Mariana",
    descricao: "Ótimo para piquenique e caminhada.",
    ambiente: "Ao ar livre",
    horario: "Aberto até 22h",
    imagem: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80"
  }
];

function normalizar(texto = "") {
  return texto
    .toString()
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function mapearCategoria(quem) {
  const q = normalizar(quem);
  if (q.includes("casal")) return "casal";
  if (q.includes("amigo")) return "amigos";
  if (q.includes("familia")) return "familia";
  if (q.includes("sozinho")) return "sozinho";
  return "";
}

function mapearTipo(local) {
  const l = normalizar(local);
  if (!l || l === "qualquer um") return "qualquer um";
  if (l === "comer" || l === "jantar") return "comer";
  if (l === "beber" || l === "bar") return "beber";
  if (l === "festa") return "festa";
  if (l === "passeio") return "passeio";
  return l;
}

// GET http://localhost:3001/api/role?categoria=casal&tipo=comer&valor=$$$
app.get('/api/role', (req, res) => {
  const categoriaFiltro = mapearCategoria(req.query.categoria);
  const tipoFiltro = mapearTipo(req.query.tipo);
  const valorFiltro = (req.query.valor || "").trim();
  const excluirId = Number(req.query.excluirId);

  let candidatos = lugares.filter((lugar) => {
    const okCat = !categoriaFiltro || normalizar(lugar.categoria) === categoriaFiltro;
    const okTipo = tipoFiltro === "qualquer um" || mapearTipo(lugar.tipo) === tipoFiltro;
    const okVal = !valorFiltro || lugar.valor === valorFiltro;
    return okCat && okTipo && okVal;
  });

  // Se não houver match exato com valor, tenta sem o filtro de valor
  if (candidatos.length === 0 && valorFiltro) {
    candidatos = lugares.filter((lugar) => {
      const okCat = !categoriaFiltro || normalizar(lugar.categoria) === categoriaFiltro;
      const okTipo = tipoFiltro === "qualquer um" || mapearTipo(lugar.tipo) === tipoFiltro;
      return okCat && okTipo;
    });
  }

  // Se ainda não houver match, tenta só pelo tipo
  if (candidatos.length === 0 && tipoFiltro !== "qualquer um") {
    candidatos = lugares.filter((lugar) => mapearTipo(lugar.tipo) === tipoFiltro);
  }

  if (candidatos.length === 0) {
    return res.json({ mensagem: "Nenhum lugar encontrado para essa combinação. Tente outra!" });
  }

  const opcoesSemRepetir = candidatos.length > 1 && excluirId
    ? candidatos.filter((item) => item.id !== excluirId)
    : candidatos;

  const indiceAleatorio = Math.floor(Math.random() * opcoesSemRepetir.length);
  const escolhido = opcoesSemRepetir[indiceAleatorio];

  res.json({
    id: escolhido.id,
    nome: escolhido.nome,
    tipo: escolhido.tipo,
    categoria: escolhido.categoria,
    valor: escolhido.valor || valorFiltro || "$$$",
    avaliacao: escolhido.avaliacao || "4.8",
    distancia: escolhido.distancia || "1,5 km",
    tempoChegada: escolhido.tempoChegada || "7 min de carro",
    endereco: escolhido.endereco || escolhido.nome,
    descricao: escolhido.descricao,
    ambiente: escolhido.ambiente || "Ambiente agradável",
    horario: escolhido.horario || "Aberto hoje",
    imagem: escolhido.imagem
  });
});

app.listen(port, () => {
  console.log(`Servidor backend rodando em http://localhost:${port}`);
});