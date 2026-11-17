// Qual painel grande está aberto (só um por vez) — controlado pelo GamePage.
export type ActivePanel =
  | "inventory"
  | "status"
  | "identity"
  | "questDetail"
  | "achievements"
  | "chest"
  | "skills"
  | "effects"
  | "classChoice";
