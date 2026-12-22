import type { Note } from "@/lib/data";

// Your own comments on fights. A fight with a note shows it on its page and on its card.
//
// To add one, copy the address of the fight's page and write between the backticks:
//
//   "kyler-phillips-vs-ethyn-ewing-2026-12-12": {
//     en: `Your note in English.`,
//     es: `Tu nota en español.`,
//   },
//
// - The whole address works too: "http://localhost:3000/fights/kyler-phillips-vs-ethyn-ewing-2026-12-12"
// - One language is enough. Both versions of the site show the one you wrote.
// - An empty line starts a new paragraph.
// - Notes go online when you commit and push. The weekly job never touches this file.
export const notes: Record<string, Note> = {
  "yair-rodriguez-vs-steve-garcia-2027-01-16": {
    en: `Yair Rodriguez has always been a very solid fighter in the standup. I'd even say this fight is even a good matchup for him, but he's been inactive and sidelined by multiple injuries. Even though Steve Garcia was knocked out by Diego Lopes in his last fight, he was doing very well before that. I think I'll side with Steve Garcia in this fight because his activity, but it's pretty much a 50/50. `,
    es: `Yair Rodriguez ha sido siempre un luchador muy sólido en el standup. Incluso diría que este combate es un buen matchup para él, pero ha estado inactivo y lidiando con múltiples lesiones. Aunque Steve Garcia fue noqueado por Diego Lopes en su último combate, estaba haciendo un muy bien trabajo antes de eso. Me inclinaré por Steve Garcia en este combate debido a su actividad, pero es un 50/50 para mi. `,
  },
  "kyler-phillips-vs-ethyn-ewing-2026-12-12": {
    en: `I disagree with the model here, Ewing has all the confidence and momentum coming from beating two undefeated fighters in a row. Kyler Phillips is a good fighter, but not showing great performances in his last 5 fights.`,
    es: `No estoy de acuerdo con el modelo aquí, Ewing tiene toda la confianza y el momentum después de vencer a dos peleadores invictos. Kyler Phillips es un buen luchador, pero no ha estado mostrando un buen rendimiento en sus últimas 5 peleas.`,
  }
};
