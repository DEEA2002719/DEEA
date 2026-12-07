export type LanguageCode = "en" | "fr" | "ro";

export interface ExperienceItem {
  period: string;
  role: string;
  organization: string;
  description: string;
}

export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  detail: string;
}

export interface LocalizedContent {
  nav: {
    deea: string;
    experience: string;
    education: string;
    contact: string;
    ctaStart: string;
    ctaStop: string;
  };
  hero: {
    meta: string;
    title: string;
    subtitle: string;
    speakButton: string;
    stopButton: string;
    connectingButton: string;
    muteButton: string;
    unmuteButton: string;
    viewCv: string;
    downloadCv: string;
  };
  studio: {
    assistantName: string;
    voiceLabel: string;
    statusIdle: string;
    statusConnecting: string;
    statusListening: string;
    statusSpeaking: string;
    statusMuted: string;
    emptyPromptHint: string;
    inputPlaceholderVoice: string;
    inputPlaceholderText: string;
    sendLabel: string;
    youLabel: string;
    deeaLabel: string;
    starters: string[];
  };
  highlights: Array<{
    label: string;
    value: string;
    note: string;
  }>;
  sections: {
    experienceTitle: string;
    experienceLead: string;
    educationTitle: string;
    educationLead: string;
    profileTitle: string;
    languagesLabel: string;
    qualitiesLabel: string;
    skillsLabel: string;
    interestsLabel: string;
    contactTitle: string;
    contactLead: string;
    phoneLabel: string;
    emailLabel: string;
    addressLabel: string;
    cvModalTitle: string;
    closeLabel: string;
  };
  experiences: ExperienceItem[];
  education: EducationItem[];
  languagesList: string[];
  qualitiesList: string[];
  skillsList: string[];
  interestsList: string[];
  footerNote: string;
}

export const PROFILE_CONTENT: Record<LanguageCode, LocalizedContent> = {
  en: {
    nav: {
      deea: "Deea",
      experience: "Experience",
      education: "Education",
      contact: "Contact",
      ctaStart: "Speak with Deea",
      ctaStop: "End Session",
    },
    hero: {
      meta: "Paris, France · ESCE Paris · 2-Year Apprenticeship",
      title: "Meet Deea, Andrea's trilingual voice.",
      subtitle:
        "Speak naturally in English, French, or Romanian. Deea answers with a warm female voice about Andrea Veletean's business studies, legal and administrative experience, and readiness for a two-year work-study role.",
      speakButton: "Start Voice Conversation",
      stopButton: "End Conversation",
      connectingButton: "Connecting Deea...",
      muteButton: "Mute Microphone",
      unmuteButton: "Unmute Microphone",
      viewCv: "Preview CV",
      downloadCv: "Download PDF",
    },
    studio: {
      assistantName: "Deea",
      voiceLabel: "Female Voice · English, Français, Română",
      statusIdle: "Ready when you are",
      statusConnecting: "Opening voice link",
      statusListening: "Listening — speak in EN, FR, or RO",
      statusSpeaking: "Deea is speaking",
      statusMuted: "Microphone muted",
      emptyPromptHint: "Click the acoustic ring to talk, or choose a question below.",
      inputPlaceholderVoice: "Type a message for Deea to answer aloud...",
      inputPlaceholderText: "Ask Deea in English, French, or Romanian...",
      sendLabel: "Send",
      youLabel: "You",
      deeaLabel: "Deea",
      starters: [
        "Introduce Andrea's background",
        "Tell me about her legal assistant role",
        "What kind of apprenticeship is she seeking?",
      ],
    },
    highlights: [
      {
        label: "01",
        value: "ESCE Paris",
        note: "Master in Business Engineering, since 2025",
      },
      {
        label: "02",
        value: "Paris 1 Sorbonne",
        note: "Licence AES · 2020 – 2024",
      },
      {
        label: "03",
        value: "Three Languages",
        note: "French · English · Romanian",
      },
      {
        label: "04",
        value: "2-Year Alternance",
        note: "Available in Paris & Île-de-France",
      },
    ],
    sections: {
      experienceTitle: "Professional Experience",
      experienceLead:
        "From legal case preparation and court correspondence to client relations, real estate negotiation, and administrative operations.",
      educationTitle: "Education",
      educationLead:
        "An academic path bridging economics, social administration, and international business engineering in Paris.",
      profileTitle: "Profile & Capabilities",
      languagesLabel: "Languages",
      qualitiesLabel: "Personal Qualities",
      skillsLabel: "Tools & Mobility",
      interestsLabel: "Interests",
      contactTitle: "Direct Contact",
      contactLead:
        "Available for interviews regarding a two-year Master apprenticeship in business engineering, commercial development, or client operations.",
      phoneLabel: "Phone",
      emailLabel: "Email",
      addressLabel: "Location",
      cvModalTitle: "Andrea Veletean — Curriculum Vitae",
      closeLabel: "Close",
    },
    experiences: [
      {
        period: "Jan 2025 – Aug 2025",
        role: "Legal Assistant",
        organization: "Formation juridique",
        description:
          "Managed correspondence, pleading files, court calls, client reception, briefs from opposing counsel and jurisdictions, Télérecours notifications, and preparation of legal deeds.",
      },
      {
        period: "Sep 2024 – Jan 2025",
        role: "Hostess",
        organization: "Black Angus",
        description:
          "Welcomed and seated guests while providing attentive, responsive service throughout dining hours.",
      },
      {
        period: "Jun 2023 – Jul 2023",
        role: "Real Estate Intern",
        organization: "Agence Immobilière DeFerla Panthéon",
        description:
          "Conducted active prospecting, handled administrative coordination, and took part in negotiations during property visits and contract signings.",
      },
      {
        period: "Jul 2021 – Jul 2022",
        role: "Administrative Assistant",
        organization: "Grigoar Construction",
        description:
          "Maintained existing client contracts, prospected new clients, managed in-person and phone reception for clients and suppliers, and issued and tracked quotes and invoices.",
      },
      {
        period: "2016",
        role: "Observation Intern",
        organization: "Entreprise Rapide Formalité",
        description:
          "Observed corporate accounting workflows and assisted with incoming and outgoing mail management.",
      },
    ],
    education: [
      {
        period: "Since 2025",
        degree: "Master in Business Engineering",
        institution: "ESCE Paris – International Business School",
        detail: "Currently enrolled, seeking a 2-year work-study apprenticeship.",
      },
      {
        period: "2020 – 2024",
        degree: "Licence AES (Economic & Social Administration)",
        institution: "Université Paris 1 Panthéon-Sorbonne",
        detail: "Multidisciplinary foundations in law, economics, management, and sociology.",
      },
      {
        period: "2017 – 2020",
        degree: "Baccalauréat ES",
        institution: "Lycée Louis Armand, Paris",
        detail: "Economic and social track.",
      },
    ],
    languagesList: ["French (Fluent)", "English (Fluent)", "Romanian (Fluent)"],
    qualitiesList: [
      "Passionate",
      "Autonomous",
      "Reliable",
      "Curious",
      "Attentive",
      "Good Listener",
      "Team-Oriented",
      "Responsible",
    ],
    skillsList: [
      "Microsoft Word",
      "Microsoft PowerPoint",
      "PIX Digital Certification",
      "Driver's License (Permis B) & Personal Vehicle",
    ],
    interestsList: ["Reading", "Travel", "Cultural Outings"],
    footerNote: "Andrea Veletean · Paris · Voice Assistant Deea",
  },
  fr: {
    nav: {
      deea: "Deea",
      experience: "Expériences",
      education: "Formation",
      contact: "Contact",
      ctaStart: "Parler à Deea",
      ctaStop: "Terminer",
    },
    hero: {
      meta: "Paris, France · ESCE Paris · Alternance 2 ans",
      title: "Voici Deea, la voix trilingue d'Andrea.",
      subtitle:
        "Échangez naturellement en français, en anglais ou en roumain. Deea vous présente d'une voix féminine le parcours d'Andrea Veletean en école de commerce, son expérience juridique et sa recherche d'alternance sur deux ans.",
      speakButton: "Démarrer la conversation vocale",
      stopButton: "Mettre fin à l'échange",
      connectingButton: "Connexion à Deea...",
      muteButton: "Couper le micro",
      unmuteButton: "Réactiver le micro",
      viewCv: "Aperçu du CV",
      downloadCv: "Télécharger le PDF",
    },
    studio: {
      assistantName: "Deea",
      voiceLabel: "Voix féminine · Français, English, Română",
      statusIdle: "Prête à vous écouter",
      statusConnecting: "Ouverture de la liaison vocale",
      statusListening: "À l'écoute — parlez en FR, EN ou RO",
      statusSpeaking: "Deea vous répond",
      statusMuted: "Microphone coupé",
      emptyPromptHint: "Cliquez sur l'onde acoustique pour parler ou choisissez une question.",
      inputPlaceholderVoice: "Écrivez un message auquel Deea répondra à voix haute...",
      inputPlaceholderText: "Posez une question à Deea en français, anglais ou roumain...",
      sendLabel: "Envoyer",
      youLabel: "Vous",
      deeaLabel: "Deea",
      starters: [
        "Présente-moi le parcours d'Andrea",
        "Parle-moi de son poste d'assistante juridique",
        "Quelle alternance recherche-t-elle ?",
      ],
    },
    highlights: [
      {
        label: "01",
        value: "ESCE Paris",
        note: "Master en Ingénierie d'affaires, depuis 2025",
      },
      {
        label: "02",
        value: "Paris 1 Sorbonne",
        note: "Licence AES · 2020 – 2024",
      },
      {
        label: "03",
        value: "Trois langues",
        note: "Français · Anglais · Roumain",
      },
      {
        label: "04",
        value: "Alternance 2 ans",
        note: "Disponible à Paris & Île-de-France",
      },
    ],
    sections: {
      experienceTitle: "Expériences professionnelles",
      experienceLead:
        "De la gestion des dossiers juridiques et des échanges avec les juridictions à la prospection immobilière, la relation client et la gestion administrative.",
      educationTitle: "Formation",
      educationLead:
        "Un parcours universitaire et commercial à Paris alliant administration économique et sociale et ingénierie d'affaires.",
      profileTitle: "Profil & Compétences",
      languagesLabel: "Langues",
      qualitiesLabel: "Savoir-être",
      skillsLabel: "Outils & Mobilité",
      interestsLabel: "Loisirs",
      contactTitle: "Contact direct",
      contactLead:
        "Disponible pour échanger au sujet d'une alternance de deux ans en ingénierie d'affaires, développement commercial ou gestion de la relation client.",
      phoneLabel: "Téléphone",
      emailLabel: "E-mail",
      addressLabel: "Adresse",
      cvModalTitle: "Andrea Veletean — Curriculum Vitae",
      closeLabel: "Fermer",
    },
    experiences: [
      {
        period: "Janv. 2025 – Août 2025",
        role: "Assistante juridique",
        organization: "Formation juridique",
        description:
          "Gestion des e-mails, dossiers de plaidoirie, courriers et appels aux tribunaux, accueil des clients, suivi des mémoires et courriers des parties adverses, notifications Télérecours et préparation des actes.",
      },
      {
        period: "Sept. 2024 – Janv. 2025",
        role: "Hôtesse d'accueil",
        organization: "Black Angus",
        description:
          "Accueil des clients, installation en salle et accompagnement attentif des demandes tout au long du service.",
      },
      {
        period: "Juin 2023 – Juil. 2023",
        role: "Stagiaire en immobilier",
        organization: "Agence Immobilière DeFerla Panthéon",
        description:
          "Prospection active, gestion administrative et participation aux négociations lors des visites et signatures.",
      },
      {
        period: "Juil. 2021 – Juil. 2022",
        role: "Assistante administrative",
        organization: "Entreprise de bâtiment Grigoar Construction",
        description:
          "Suivi des clients sous contrat et démarchage de nouveaux clients, accueil physique et téléphonique des clients et fournisseurs, envoi et suivi des devis et factures.",
      },
      {
        period: "2016",
        role: "Stage d'observation",
        organization: "Entreprise Rapide Formalité",
        description:
          "Gestion des flux de courriers et découverte de la comptabilité des entreprises.",
      },
    ],
    education: [
      {
        period: "Depuis 2025",
        degree: "Master en Ingénierie d'affaires",
        institution: "ESCE Paris – École de commerce internationale",
        detail: "Formation en cours avec recherche d'une alternance de 2 ans.",
      },
      {
        period: "2020 – 2024",
        degree: "Licence AES",
        institution: "Université Paris 1 Panthéon-Sorbonne, Paris",
        detail: "Administration Économique et Sociale : droit, économie et gestion.",
      },
      {
        period: "2017 – 2020",
        degree: "Baccalauréat ES",
        institution: "Lycée Louis Armand, Paris",
        detail: "Filière économique et sociale.",
      },
    ],
    languagesList: ["Français", "Anglais", "Roumain"],
    qualitiesList: [
      "Passionnée",
      "Autonome",
      "Sérieuse",
      "Curieuse",
      "Attentive",
      "À l'écoute",
      "Capacité à travailler en groupe",
      "Sens des responsabilités",
    ],
    skillsList: [
      "Word",
      "PowerPoint",
      "Compétence PIX",
      "Permis B, Véhicule personnel",
    ],
    interestsList: ["Lecture", "Voyage", "Sortie culturelle"],
    footerNote: "Andrea Veletean · Paris · Assistante vocale Deea",
  },
  ro: {
    nav: {
      deea: "Deea",
      experience: "Experiență",
      education: "Educație",
      contact: "Contact",
      ctaStart: "Vorbește cu Deea",
      ctaStop: "Încheie",
    },
    hero: {
      meta: "Paris, Franța · ESCE Paris · Alternanță 2 ani",
      title: "Deea, vocea trilingvă a Andreei.",
      subtitle:
        "Conversați natural în română, engleză sau franceză. Deea vă răspunde cu o voce feminină caldă despre studiile de business ale Andreei Veletean, experiența juridică și administrativă și disponibilitatea ei pentru o alternanță de doi ani.",
      speakButton: "Începe conversația vocală",
      stopButton: "Încheie conversația",
      connectingButton: "Se conectează Deea...",
      muteButton: "Oprește microfonul",
      unmuteButton: "Pornește microfonul",
      viewCv: "Previzualizează CV",
      downloadCv: "Descarcă PDF",
    },
    studio: {
      assistantName: "Deea",
      voiceLabel: "Voce feminină · Română, Français, English",
      statusIdle: "Pregătită să vă asculte",
      statusConnecting: "Se deschide conexiunea vocală",
      statusListening: "Ascult — vorbiți în RO, FR sau EN",
      statusSpeaking: "Deea vorbește",
      statusMuted: "Microfon oprit",
      emptyPromptHint: "Apăsați cercul acustic pentru a vorbi sau alegeți o întrebare.",
      inputPlaceholderVoice: "Scrieți un mesaj la care Deea va răspunde cu voce tare...",
      inputPlaceholderText: "Întrebați-o pe Deea în română, engleză sau franceză...",
      sendLabel: "Trimite",
      youLabel: "Dvs.",
      deeaLabel: "Deea",
      starters: [
        "Prezintă-mi parcursul Andreei",
        "Povestește despre experiența ei juridică",
        "Ce tip de alternanță caută?",
      ],
    },
    highlights: [
      {
        label: "01",
        value: "ESCE Paris",
        note: "Master în Ingineria Afacerilor, din 2025",
      },
      {
        label: "02",
        value: "Paris 1 Sorbonne",
        note: "Licență AES · 2020 – 2024",
      },
      {
        label: "03",
        value: "Trei limbi",
        note: "Franceză · Engleză · Română",
      },
      {
        label: "04",
        value: "Alternanță 2 ani",
        note: "Disponibilă în Paris & Île-de-France",
      },
    ],
    sections: {
      experienceTitle: "Experiență profesională",
      experienceLead:
        "De la pregătirea dosarelor juridice și comunicarea cu instanțele până la prospecțiune imobiliară, relația cu clienții și administrarea operațiunilor.",
      educationTitle: "Educație",
      educationLead:
        "Un parcurs academic la Paris care îmbină administrația economică și socială cu ingineria afacerilor internaționale.",
      profileTitle: "Profil & Competențe",
      languagesLabel: "Limbi vorbite",
      qualitiesLabel: "Calități personale",
      skillsLabel: "Competențe & Mobilitate",
      interestsLabel: "Pasiuni",
      contactTitle: "Contact direct",
      contactLead:
        "Disponibilă pentru interviuri privind o alternanță de doi ani în dezvoltarea afacerilor, relații cu clienții sau asistență juridică și comercială.",
      phoneLabel: "Telefon",
      emailLabel: "Email",
      addressLabel: "Adresă",
      cvModalTitle: "Andrea Veletean — Curriculum Vitae",
      closeLabel: "Închide",
    },
    experiences: [
      {
        period: "Ian 2025 – Aug 2025",
        role: "Asistentă juridică",
        organization: "Formation juridique",
        description:
          "Gestionarea e-mailurilor, dosarelor de pledoarie, corespondenței și apelurilor către instanțe, primirea clienților, administrarea memoriilor, notificărilor Télérecours și pregătirea actelor.",
      },
      {
        period: "Sep 2024 – Ian 2025",
        role: "Hostess / Recepție clienți",
        organization: "Black Angus",
        description:
          "Primirea, conducerea la masă și asistarea atentă a clienților pe durata serviciului.",
      },
      {
        period: "Iun 2023 – Iul 2023",
        role: "Stagiar imobiliar",
        organization: "Agence Immobilière DeFerla Panthéon",
        description:
          "Prospecțiune activă, gestiune administrativă și participare la negocieri în timpul vizionărilor și semnărilor.",
      },
      {
        period: "Iul 2021 – Iul 2022",
        role: "Asistentă administrativă",
        organization: "Grigoar Construction",
        description:
          "Menținerea relațiilor contractuale existente, atragerea de noi clienți, recepția fizică și telefonică a clienților și furnizorilor, emiterea și urmărirea devizelor și facturilor.",
      },
      {
        period: "2016",
        role: "Stagiu de observație",
        organization: "Entreprise Rapide Formalité",
        description:
          "Gestionarea fluxurilor de corespondență și observarea proceselor de contabilitate ale companiilor.",
      },
    ],
    education: [
      {
        period: "Din 2025",
        degree: "Master în Ingineria Afacerilor",
        institution: "ESCE Paris – École de commerce internationale",
        detail: "În curs de desfășurare, în căutarea unei alternanțe pe 2 ani.",
      },
      {
        period: "2020 – 2024",
        degree: "Licență AES",
        institution: "Université Paris 1 Panthéon-Sorbonne, Paris",
        detail: "Administrație Economică și Socială: drept, economie și management.",
      },
      {
        period: "2017 – 2020",
        degree: "Bacalaureat ES",
        institution: "Lycée Louis Armand, Paris",
        detail: "Profil economic și social.",
      },
    ],
    languagesList: ["Franceză", "Engleză", "Română"],
    qualitiesList: [
      "Pasionată",
      "Autonomă",
      "Serioasă",
      "Curioasă",
      "Atentă",
      "Bun ascultător",
      "Spirit de echipă",
      "Simț al responsabilității",
    ],
    skillsList: [
      "Microsoft Word",
      "Microsoft PowerPoint",
      "Certificare digitală PIX",
      "Permis categoria B, Mașină personală",
    ],
    interestsList: ["Lectură", "Călătorii", "Ieșiri culturale"],
    footerNote: "Andrea Veletean · Paris · Asistenta vocală Deea",
  },
};

export const ANDREA_CONTACT = {
  name: "Andrea Veletean",
  age: 23,
  phone: "06 95 79 83 39",
  email: "Andreavlt@yahoo.com",
  address: "22 rue Labrouste, 75015 Paris",
  cvPath: "/assets/aistudio/CV_2_771efb4a.pdf",
};
