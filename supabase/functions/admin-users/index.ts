// Edge Function : gestion des comptes utilisateurs (création, mot de passe, suppression)
// Déploiement : supabase functions deploy admin-users
// Règles : super_admin → tout ; admin → comptes "standard" de son site ;
//          standard avec droit "utilisateurs" → comptes "standard" de son site.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const perm = (p: any, module: string, act: string) =>
  p.role === 'super_admin' || p.role === 'admin' || String(p.permissions?.[module] ?? '').includes(act);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
    const { data: { user }, error: authErr } = await admin.auth.getUser(token);
    if (authErr || !user) return json({ error: 'Non authentifié' }, 401);
    const { data: me } = await admin.from('profiles').select('*').eq('id', user.id).single();
    if (!me || !me.actif) return json({ error: 'Profil inactif' }, 403);

    const body = await req.json();
    const isSuper = me.role === 'super_admin';

    const canManage = (target: any) => isSuper || (target.role === 'standard' && target.site_id === me.site_id);

    if (body.action === 'create') {
      if (!perm(me, 'utilisateurs', 'c')) return json({ error: 'Droit insuffisant' }, 403);
      const target = { role: body.role ?? 'standard', site_id: body.role === 'super_admin' ? null : body.site_id };
      if (!canManage(target)) return json({ error: 'Vous ne pouvez créer que des comptes Standard de votre site.' }, 403);
      if (!body.email || !body.password || String(body.password).length < 8) return json({ error: 'Email et mot de passe (8 caractères min.) requis' }, 400);
      // Un standard ne peut accorder que ses propres droits
      let permissions = body.permissions ?? {};
      if (me.role === 'standard') {
        permissions = Object.fromEntries(Object.entries(permissions).map(([k, v]) => [k, [...String(v)].filter(a => String(me.permissions?.[k] ?? '').includes(a)).join('')]));
      }
      const meta = { nom_complet: body.nom_complet, telephone: body.telephone, fonction: body.fonction, role: target.role, site_id: target.site_id, permissions, actif: body.actif !== false };
      const { data, error } = await admin.auth.admin.createUser({ email: body.email, password: body.password, email_confirm: true, user_metadata: meta });
      if (error) return json({ error: error.message.includes('already') ? 'Un compte existe déjà avec cet email.' : error.message }, 400);
      const { data: profile, error: pErr } = await admin.from('profiles').upsert({ id: data.user.id, email: body.email, ...meta }).select().single();
      if (pErr) return json({ error: pErr.message }, 400);
      return json({ profile });
    }

    const { data: target } = await admin.from('profiles').select('*').eq('id', body.id).single();
    if (!target) return json({ error: 'Utilisateur introuvable' }, 404);
    if (target.id === me.id && body.action === 'delete') return json({ error: 'Vous ne pouvez pas supprimer votre propre compte.' }, 400);

    if (body.action === 'password') {
      if (!perm(me, 'utilisateurs', 'u') || !canManage(target)) return json({ error: 'Droit insuffisant' }, 403);
      if (String(body.password ?? '').length < 8) return json({ error: '8 caractères minimum' }, 400);
      const { error } = await admin.auth.admin.updateUserById(target.id, { password: body.password });
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    if (body.action === 'delete') {
      if (!perm(me, 'utilisateurs', 'd') || !canManage(target)) return json({ error: 'Droit insuffisant' }, 403);
      const { error } = await admin.auth.admin.deleteUser(target.id);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }

    return json({ error: 'Action inconnue' }, 400);
  } catch (e) {
    return json({ error: String(e?.message ?? e) }, 500);
  }
});
