// Barraca Cumbuco Beach: usuários da área do administrador.
// Roda dentro do Supabase (Edge Function "equipe"). Só atende quem já está logado na área do administrador.
// A chave secreta (service role) fica guardada no próprio Supabase; ela nunca vai para o site.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "Use POST." }, 405);
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: quem, error: erroQuem } = await admin.auth.getUser(token);
    if (erroQuem || !quem?.user) return json({ erro: "Entre de novo na área do administrador." }, 401);
    const eu = quem.user;

    const b = await req.json().catch(() => ({}));
    const email = String(b.email || "").trim().toLowerCase();
    const senha = String(b.senha || "");

    if (b.acao === "listar") {
      const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
      if (error) return json({ erro: error.message }, 400);
      return json({
        eu: eu.id,
        usuarios: data.users.map((u) => ({ id: u.id, email: u.email, criado: u.created_at, ultimo: u.last_sign_in_at })),
      });
    }
    if (b.acao === "criar") {
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) return json({ erro: "Confira o e-mail." }, 400);
      if (senha.length < 8) return json({ erro: "A senha precisa ter pelo menos 8 caracteres." }, 400);
      const { data, error } = await admin.auth.admin.createUser({ email, password: senha, email_confirm: true });
      if (error) return json({ erro: /already|registered|exists/i.test(error.message) ? "Já existe um usuário com esse e-mail." : error.message }, 400);
      return json({ ok: true, id: data.user?.id });
    }
    if (b.acao === "senha") {
      if (!b.id) return json({ erro: "Falta o usuário." }, 400);
      if (senha.length < 8) return json({ erro: "A senha precisa ter pelo menos 8 caracteres." }, 400);
      const { error } = await admin.auth.admin.updateUserById(String(b.id), { password: senha });
      if (error) return json({ erro: error.message }, 400);
      return json({ ok: true });
    }
    if (b.acao === "excluir") {
      if (!b.id) return json({ erro: "Falta o usuário." }, 400);
      if (String(b.id) === eu.id) return json({ erro: "Você não pode tirar o seu próprio acesso." }, 400);
      const { error } = await admin.auth.admin.deleteUser(String(b.id));
      if (error) return json({ erro: error.message }, 400);
      return json({ ok: true });
    }
    return json({ erro: "Pedido desconhecido." }, 400);
  } catch (e) {
    return json({ erro: String((e as Error)?.message || e) }, 500);
  }
});
