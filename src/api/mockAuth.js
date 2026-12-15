const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

const USERS_KEY = "mock_users";

function getUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  return raw ? JSON.parse(raw) : [];
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function mockRegister({ name, email, password }) {
  await delay();

  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("Email is already registered");
  }

  const newUser = { id: Date.now(), name, email, password };
  saveUsers([...users, newUser]);

  return {
    token: `mock-jwt-${newUser.id}`,
    user: { id: newUser.id, name, email },
  };
}

export async function mockLogin({ email, password }) {
  await delay();

  const users = getUsers();
  const found = users.find(
    (u) =>
      u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!found) {
    throw new Error("Invalid email or password");
  }

  return {
    token: `mock-jwt-${found.id}`,
    user: { id: found.id, name: found.name, email: found.email },
  };
}

export async function mockSocialLogin(provider = "google") {
  await delay();

  const fakeUser = {
    id: Date.now(),
    name: `${provider} User`,
    email: `user@${provider}.mock`,
  };

  return {
    token: `mock-social-jwt-${fakeUser.id}`,
    user: fakeUser,
  };
}