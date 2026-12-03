// Cadastro de interesse no Scoliosis Day Experience 2027 -> Brevo.
//
// Variáveis de ambiente (Vercel > Settings > Environment Variables):
//   BREVO_API_KEY                     chave de API v3 da conta Brevo do Scoliosis Day
//   BREVO_LIST_ID_EXPERIENCE_2027     ID numérico da lista "Interesse Experience 2027"
//
// Comportamento:
// - Cria o contato ou atualiza o existente (updateEnabled), sem duplicar.
// - Só adiciona o contato à lista de interesse; não remove nem altera as outras listas.
// - Só envia atributos preenchidos, para não apagar dados que o contato já tinha.
// - Sem configuração ou com falha no Brevo, responde erro: o site nunca mostra sucesso falso.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID_EXPERIENCE_2027);
  if (!apiKey || !Number.isInteger(listId) || listId <= 0) {
    return res.status(503).json({ ok: false, error: 'not_configured' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const nome = String(body?.nome ?? '').trim().slice(0, 120);
  const email = String(body?.email ?? '').trim().toLowerCase().slice(0, 160);
  const profissao = String(body?.profissao ?? '').trim().slice(0, 80);

  if (nome.length < 2 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: 'invalid' });
  }

  const attributes = { NOME: nome };
  if (profissao) attributes.JOB_TITLE = profissao;

  try {
    const r = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ email, attributes, listIds: [listId], updateEnabled: true }),
    });
    // 201 = contato criado, 204 = contato existente atualizado
    if (r.status === 201 || r.status === 204) return res.status(200).json({ ok: true });
    return res.status(502).json({ ok: false, error: 'brevo_' + r.status });
  } catch {
    return res.status(502).json({ ok: false, error: 'brevo_unreachable' });
  }
}
