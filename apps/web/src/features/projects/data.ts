export const PROJECT_CATEGORIES = [
  "Todos",
  "Design",
  "Desenvolvimento Web",
  "Mobile",
  "Redação",
  "Tradução",
  "Marketing",
  "Vídeo",
  "Áudio",
] as const;

export const PROJECT_FORM_CATEGORIES = PROJECT_CATEGORIES.filter(
  (category) => category !== "Todos",
);

export const PROJECT_PAGE_SIZE = 12;
