
// MENTE SANA - CONEXIÓN CON SUPABASE

const SUPABASE_URL = "https://eyskeofbrstiurctyrsn.supabase.co";

const SUPABASE_KEY = "sb_publishable_67VL7edz8pqgsE0N2h_R1A_A8u7WrTr";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// ELEMENTOS HTML
const emailInput = document.getElementById("auth-email");
const passwordInput = document.getElementById("auth-password");

const registerButton = document.getElementById("btn-register");
const loginButton = document.getElementById("btn-login");
const logoutButton = document.getElementById("btn-logout");
const saveButton = document.getElementById("btn-save-favorite");

const authMessage = document.getElementById("auth-message");
const favoriteMessage = document.getElementById("favorite-message");

const userPanel = document.getElementById("user-panel");
const favoritesPanel = document.getElementById("favorites-panel");
const userEmail = document.getElementById("user-email");

const areaSelect = document.getElementById("area-favorita");
const favoritesList = document.getElementById("favorites-list");

// REGISTRAR USUARIO
registerButton.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    authMessage.textContent = "Escribe tu correo y contraseña.";
    return;
  }

  if (password.length < 6) {
    authMessage.textContent = "La contraseña debe tener al menos 6 caracteres.";
    return;
  }

  registerButton.disabled = true;
  authMessage.textContent = "Creando cuenta...";

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password
  });

  registerButton.disabled = false;

  if (error) {
    authMessage.textContent = "Error: " + error.message;
    return;
  }

  if (data.session) {
    authMessage.textContent = "¡Cuenta creada correctamente!";
  } else {
    authMessage.textContent =
      "Cuenta creada. Ya puedes iniciar sesión.";
  }
});

// INICIAR SESIÓN
loginButton.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    authMessage.textContent = "Escribe tu correo y contraseña.";
    return;
  }

  loginButton.disabled = true;
  authMessage.textContent = "Iniciando sesión...";

  const { error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  loginButton.disabled = false;

  if (error) {
    authMessage.textContent = "Error: " + error.message;
    return;
  }

  authMessage.textContent = "¡Bienvenida a Mente Sana!";
});

// CERRAR SESIÓN
logoutButton.addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    authMessage.textContent = "Error: " + error.message;
  }
});

// MOSTRAR ESTADO DE SESIÓN
async function updateUserInterface(session) {
  const loggedIn = !!session;

  userPanel.hidden = !loggedIn;
  favoritesPanel.hidden = !loggedIn;

  if (loggedIn) {
    userEmail.textContent = session.user.email;
    await loadFavorites();
  } else {
    userEmail.textContent = "";
    favoritesList.innerHTML = "";
    favoriteMessage.textContent = "";
  }
}

// DETECTAR CAMBIOS DE SESIÓN
supabaseClient.auth.onAuthStateChange((event, session) => {
  updateUserInterface(session);
});

// COMPROBAR SESIÓN AL CARGAR LA PÁGINA
async function checkSession() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    authMessage.textContent = "No se pudo comprobar la sesión.";
    return;
  }

  await updateUserInterface(data.session);
}

// GUARDAR ÁREA FAVORITA
saveButton.addEventListener("click", async () => {
  const { data: sessionData } =
    await supabaseClient.auth.getSession();

  const user = sessionData.session?.user;

  if (!user) {
    favoriteMessage.textContent = "Inicia sesión primero.";
    return;
  }

  const area = areaSelect.value;

  saveButton.disabled = true;
  favoriteMessage.textContent = "Guardando favorito...";

  const { error } = await supabaseClient
    .from("favoritos")
    .insert({
      user_id: user.id,
      area: area
    });

  saveButton.disabled = false;

  if (error) {
    favoriteMessage.textContent =
      "No se pudo guardar: " + error.message;
    return;
  }

  favoriteMessage.textContent = "¡Tu área favorita se guardó correctamente! 💜";

  await loadFavorites();
});

// CONSULTAR FAVORITOS GUARDADOS
async function loadFavorites() {
  const { data: sessionData } =
    await supabaseClient.auth.getSession();

  const user = sessionData.session?.user;

  if (!user) return;

  const { data, error } = await supabaseClient
    .from("favoritos")
    .select("id, area, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    favoriteMessage.textContent =
      "Error al consultar favoritos: " + error.message;
    return;
  }

  favoritesList.innerHTML = "";

  if (!data || data.length === 0) {
    favoritesList.innerHTML =
      "<li>Aún no tienes áreas favoritas guardadas.</li>";
    return;
  }

  data.forEach((favorite) => {
    const item = document.createElement("li");
    item.textContent = favorite.area;
    favoritesList.appendChild(item);
  });
}

// INICIAR COMPROBACIÓN
checkSession();
