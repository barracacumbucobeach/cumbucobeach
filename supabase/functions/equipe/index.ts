// Barraca Cumbuco Beach: usuários da área do administrador.
// Roda dentro do Supabase (Edge Function "equipe", com "Verify JWT" desligado: a própria função confere o login).
// Só atende quem já está logado E faz parte da equipe (tabela public.equipe). A única exceção é o primeiro acesso, com a equipe vazia.
// A chave secreta (service role) fica guardada no próprio Supabase; ela nunca vai para o site.
// O login pode ser um e-mail ou um nome de usuário. Nome de usuário vira um e-mail interno, terminado em @equipe.cumbucobeach.com.br.
import { createClient } from "jsr:@supabase/supabase-js@2";

const DOMINIO = "equipe.cumbucobeach.com.br";
// Só o site da barraca pode chamar esta função pelo navegador.
const ORIGENS = ["https://cumbucobeach.com.br", "https://www.cumbucobeach.com.br"];

function paraEmail(login: string): string {
  const s = login.trim().toLowerCase();
  if (s.includes("@")) return s;
  const slug = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "");
  return slug ? `${slug}@${DOMINIO}` : "";
}

Deno.serve(async (req) => {
  const origem = req.headers.get("Origin") || "";
  const cors = {
    "Access-Control-Allow-Origin": ORIGENS.includes(origem) ? origem : ORIGENS[0],
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  const json = (corpo: unknown, status = 200) =>
    new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "Use POST." }, 405);
  if (origem && !ORIGENS.includes(origem)) return json({ erro: "Origem não permitida." }, 403);
  if (Number(req.headers.get("Content-Length") || 0) > 4000) return json({ erro: "Pedido grande demais." }, 413);
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const b = await req.json().catch(() => ({}));
    const login = String(b.login || b.email || "").trim();
    const senha = String(b.senha || "");
    const validar = () => {
      const email = paraEmail(login);
      const porNome = !login.includes("@");
      if (porNome ? login.length < 3 || !email : !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) {
        return { erro: porNome ? "O nome de usuário precisa ter pelo menos 3 letras." : "Confira o e-mail." };
      }
      if (senha.length < 8 || senha.length > 72) return { erro: "A senha precisa ter de 8 a 72 caracteres." };
      return { email, porNome };
    };
    const criar = async (email: string, porNome: boolean) => {
      const { data, error } = await admin.auth.admin.createUser({ email, password: senha, email_confirm: true, user_metadata: porNome ? { nome: login } : {} });
      if (error || !data.user) {
        const m = error?.message || "Não foi possível criar.";
        return json({ erro: /already|registered|exists/i.test(m) ? "Já existe um usuário com esse " + (porNome ? "nome." : "e-mail.") : m }, 400);
      }
      const { error: e2 } = await admin.from("equipe").insert({ user_id: data.user.id, nome: porNome ? login : "" });
      if (e2) {
        await admin.auth.admin.deleteUser(data.user.id);
        return json({ erro: e2.message }, 400);
      }
      return json({ ok: true, id: data.user.id });
    };

    // Primeiro acesso: enquanto a equipe estiver vazia, o site deixa criar o primeiro usuário sem login.
    // Depois que existe um usuário, este caminho fecha sozinho.
    if (b.acao === "estado" || b.acao === "primeiro") {
      const { count, error } = await admin.from("equipe").select("user_id", { count: "exact", head: true });
      if (error) return json({ erro: error.message }, 400);
      const vazio = (count || 0) === 0;
      if (b.acao === "estado") return json({ vazio });
      if (!vazio) return json({ erro: "Já existe um usuário. Entre com ele." }, 403);
      const v = validar();
      if ("erro" in v) return json(v, 400);
      return await criar(v.email, v.porNome);
    }

    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: quem, error: erroQuem } = await admin.auth.getUser(token);
    if (erroQuem || !quem?.user) return json({ erro: "Entre de novo na área do administrador." }, 401);
    const eu = quem.user;
    const { data: membro } = await admin.from("equipe").select("user_id").eq("user_id", eu.id).maybeSingle();
    if (!membro) return json({ erro: "Este usuário não faz parte da equipe." }, 403);

    if (b.acao === "listar") {
      const { data: equipe, error: e1 } = await admin.from("equipe").select("user_id, nome, created_at");
      if (e1) return json({ erro: e1.message }, 400);
      const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (error) return json({ erro: error.message }, 400);
      const porId = new Map(data.users.map((u) => [u.id, u]));
      return json({
        eu: eu.id,
        usuarios: (equipe || []).map((m) => {
          const u = porId.get(m.user_id);
          const email = u?.email || "";
          return { id: m.user_id, nome: m.nome || "", email: email.endsWith("@" + DOMINIO) ? "" : email, criado: m.created_at, ultimo: u?.last_sign_in_at || null };
        }),
      });
    }
    if (b.acao === "criar") {
      const v = validar();
      if ("erro" in v) return json(v, 400);
      return await criar(v.email, v.porNome);
    }
    if (b.acao === "senha" || b.acao === "excluir") {
      const id = String(b.id || "");
      const { data: alvo } = await admin.from("equipe").select("user_id").eq("user_id", id).maybeSingle();
      if (!alvo) return json({ erro: "Usuário não encontrado na equipe." }, 400);
      if (b.acao === "senha") {
        if (senha.length < 8) return json({ erro: "A senha precisa ter pelo menos 8 caracteres." }, 400);
        const { error } = await admin.auth.admin.updateUserById(id, { password: senha });
        if (error) return json({ erro: error.message }, 400);
        return json({ ok: true });
      }
      if (id === eu.id) return json({ erro: "Você não pode tirar o seu próprio acesso." }, 400);
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error) return json({ erro: error.message }, 400);
      return json({ ok: true });
    }
    return json({ erro: "Pedido desconhecido." }, 400);
  } catch (e) {
    console.error("equipe:", e);
    return json({ erro: "Erro interno. Tente de novo." }, 500);
  }
});
