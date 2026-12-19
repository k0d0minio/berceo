import { catalogue } from "./locale";

/**
 * `/qui-sommes-nous` — the founders' story, written by Alix and Jordane and
 * delivered in feedback round 2 (`Retour 2 JAMIE.pdf`, JAM-301), then
 * shortened to Jamie's short version of 2026-12-18 (JAM-971): six sections
 * under the H1, the values as four named items. The apostrophes are straight,
 * as everywhere in the catalogue.
 *
 * « Deux sages-femmes diplômées » names the two founders, not every
 * professional, so D-7 does not hold here: the client's text wins (Jamie,
 * 2026-11-18; JAM-301, question 1).
 */
export const quiSommesNous = catalogue({
  fr: {
    meta: {
      /** @relecture Surya — titre de la page qui porte le récit. */
      title: "Qui sommes-nous | Deux sages-femmes à l'origine de Berceo",
      /** @relecture Surya — idem. */
      description:
        "Deux sages-femmes racontent pourquoi elles ont créé Berceo : que les jeunes parents ne soient plus seuls la nuit et puissent souffler, sans jugement.",
    },

    /** The deck's title of the page (slide 26; JAM-327, question 3). */
    title: "Notre histoire",
    /**
     * The deck's two buttons (slide 26), with its spelling of
     * « professionnelles » corrected (JAM-327, question 6).
     */
    boutons: {
      rejoindre: "Rejoindre le réseau de professionnelles",
      trouver: "Créer mon compte famille",
      /** @relecture Surya — la phrase au-dessus du lien qui clôt la page. */
      fin: "Vous aussi, faites confiance à Berceo.",
    },
    sections: [
      {
        title: "Deux sages-femmes, une conviction commune",
        paragraphs: [
          "Nous sommes deux sages-femmes diplômées, à l'origine de Berceo. Notre projet est né d'un constat qui nous a profondément marquées : les jeunes parents peuvent être bien entourés le jour et se retrouver seuls lorsque la nuit tombe.",
          "Nous avons voulu donner une place à ce besoin de soutien nocturne, avec une conviction qui guide notre démarche : prendre soin des bébés, c'est aussi prendre soin de leurs parents.",
        ],
        values: [],
      },
      {
        title: "L'origine de Berceo : penser aussi aux nuits",
        paragraphs: [
          "Après une naissance, un nouveau quotidien se dessine. Le retour à la maison marque le début d'une rencontre, d'un apprentissage et d'une organisation à construire.",
          "Le suivi post-partum et les consultations apportent des repères précieux. Pourtant, une fois la nuit venue, les parents doivent souvent faire face seuls aux réveils, aux pleurs, aux tétées et aux biberons, tandis que la fatigue s'accumule.",
          "La nuit occupe une place considérable dans les premiers mois avec un bébé. Elle peut aussi rendre les inquiétudes plus présentes et les difficultés plus lourdes à vivre. Même lorsqu'un entourage est disponible, il n'est pas toujours possible de lui demander de prendre le relais.",
          "Berceo est né de cette envie : faciliter l'accès à un soutien pendant ces heures où les parents en ressentent le besoin.",
        ],
        values: [],
      },
      {
        title: "Notre mission : rendre le relais plus accessible",
        paragraphs: [
          "Berceo est une plateforme de mise en relation entre les familles et les professionnelles de la périnatalité pour des gardes de nuit à domicile.",
          "Notre mission est de faciliter leur rencontre, afin que les parents puissent trouver un accompagnement adapté à leur situation, qu'ils recherchent un relais ponctuel ou une présence régulière.",
          "Nous souhaitons leur permettre d'exprimer leurs besoins, de découvrir les profils des professionnelles et d'échanger avec elles pour choisir la personne à qui ils souhaitent confier ce relais.",
        ],
        values: [],
      },
      {
        title: "Notre vision de l'accompagnement de nuit",
        paragraphs: [
          "Accueillir une professionnelle chez soi et lui confier son bébé demande de la confiance. Un accompagnement de nuit se prépare par un échange sur les habitudes de la famille, les besoins de l'enfant et les attentes de chacun. L'objectif est d'offrir aux parents un temps pour se reposer, tout en respectant leur place et leurs choix.",
        ],
        values: [],
      },
      {
        title: "Nos valeurs",
        paragraphs: [],
        values: [
          {
            name: "La bienveillance, sans jugement.",
            text: "Accueillir les besoins de chaque famille, sans lui demander de justifier sa fatigue.",
          },
          {
            name: "La confiance, construite dans l'échange.",
            text: "Des profils clairs et un dialogue ouvert avant chaque garde.",
          },
          {
            name: "Le respect de chaque famille.",
            text: "Un accompagnement qui suit le rythme du bébé et les choix des parents.",
          },
          {
            name: "La reconnaissance des compétences.",
            text: "Des qualifications lisibles, pour que chaque famille sache ce que chaque professionnelle peut proposer.",
          },
        ],
      },
      {
        title: "Notre engagement : vous aider à demander du soutien",
        paragraphs: [
          "Demander de l'aide reste parfois difficile, et nous souhaitons changer ce regard. Vous n'avez pas besoin d'être à bout pour avoir le droit de souffler.",
        ],
        values: [],
      },
    ],
  },
});
