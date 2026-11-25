import api from "./api";

// Les règles métier (ex. RG1 : client avec appareils non supprimable) sont vérifiées par l'API Laravel

export async function listerClients() {
  const r = await api.get("/clients");
  return r.data;
}

export async function creerClient(client) {
  const r = await api.post("/clients", client);
  return r.data;
}

export async function modifierClient(id, client) {
  const r = await api.put(`/clients/${id}`, client);
  return r.data;
}

export async function supprimerClient(id) {
  await api.delete(`/clients/${id}`);
}
