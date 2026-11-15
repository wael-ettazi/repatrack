import api from "./api";

export async function listerClients() {
  const r = await api.get("/clients", { params: { _sort: "nom", _order: "asc" } });
  return r.data;
}

export async function creerClient(client) {
  const r = await api.post("/clients", client);
  return r.data;
}

export async function modifierClient(id, client) {
  const r = await api.put(`/clients/${id}`, { ...client, id });
  return r.data;
}

// Règle métier : un client qui possède des appareils ne peut pas être supprimé
export async function supprimerClient(id) {
  const appareils = await api.get("/appareils", { params: { clientId: id } });
  if (appareils.data.length > 0) {
    throw new Error(
      `Suppression impossible : ce client possède ${appareils.data.length} appareil(s). Supprimez d'abord ses appareils.`,
    );
  }
  await api.delete(`/clients/${id}`);
}
