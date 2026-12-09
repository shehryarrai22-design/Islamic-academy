import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("SITE_URL") ?? "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return json({ error: "Please sign in as an academy admin." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const siteUrl = Deno.env.get("SITE_URL");

    if (!supabaseUrl || !anonKey || !serviceRoleKey || !siteUrl) {
      return json({ error: "Teacher invitation service is not configured." }, 500);
    }

    const token = authorization.slice("Bearer ".length);
    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return json({ error: "Your session is invalid. Please sign in again." }, 401);

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: role, error: roleError } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (roleError || !role || !["admin", "super_admin"].includes(role.role)) {
      return json({ error: "Only academy admins can invite teachers." }, 403);
    }

    const body = await req.json();
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";

    if (!fullName || fullName.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || phone.length > 30) {
      return json({ error: "Enter a valid name and email address. Phone must be 30 characters or fewer." }, 400);
    }

    const { data: invited, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email, {
      redirectTo: siteUrl,
      data: { full_name: fullName, phone },
    });

    if (inviteError) return json({ error: inviteError.message }, 400);
    if (!invited.user) return json({ error: "The invitation could not be created." }, 500);

    const { error: profileError } = await adminClient
      .from("profiles")
      .upsert({ id: invited.user.id, full_name: fullName, phone: phone || null }, { onConflict: "id" });
    if (profileError) return json({ error: "Invitation created, but teacher profile setup failed: " + profileError.message }, 500);

    const { error: roleUpsertError } = await adminClient
      .from("user_roles")
      .upsert({ user_id: invited.user.id, role: "teacher" }, { onConflict: "user_id" });
    if (roleUpsertError) return json({ error: "Invitation created, but teacher role setup failed: " + roleUpsertError.message }, 500);

    return json({ success: true, message: "Teacher invitation sent." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error.";
    return json({ error: message }, 500);
  }
});
