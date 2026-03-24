const { ensureSupabaseClient } = require("../config/supabaseClients");

async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized - no token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const supabase = ensureSupabaseClient();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return res.status(401).json({ error: "Unauthorized - invalid token" });
    }

    req.user = data.user;
    req.token = token;
    return next();
  } catch (error) {
    return res.status(401).json({ error: `Unauthorized - ${error.message}` });
  }
}

module.exports = { authMiddleware };
