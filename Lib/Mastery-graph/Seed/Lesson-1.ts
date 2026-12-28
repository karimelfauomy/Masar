export type SeedNode = {
  id: string;
  titleAr: string;
  prerequisites: string[];
  group: "الفهم" | "النحو" | "البلاغة" | "الإملاء" | "الكتابة";
  misconceptions: { id: string; descriptionAr: string }[];
};

export const LESSON_1_SEED: Record<string, SeedNode> = {
  f_fikra: {
    id: "f_fikra",
    titleAr: "الفكرة المحورية: العلم قوة والضمير بوصلة",
    prerequisites: [],
    group: "الفهم",
    misconceptions: [],
  },
  f_qadiya: {
    id: "f_qadiya",
    titleAr: "القضية وموقف الكاتب وطريقة الإقناع",
    prerequisites: ["f_fikra"],
    group: "الفهم",
    misconceptions: [],
  },
  f_khitab: {
    id: "f_khitab",
    titleAr: "الخطاب الحجاجي والخطاب التفسيري",
    prerequisites: ["f_qadiya"],
    group: "الفهم",
    misconceptions: [
      {
        id: "m_khitab",
        descriptionAr: "يعتقد أن النص لا يمكن أن يجمع بين الحجاجي والتفسيري",
      },
    ],
  },
  f_tasalsul: {
    id: "f_tasalsul",
    titleAr: "التسلسل الفكري الخمسي",
    prerequisites: ["f_khitab"],
    group: "الفهم",
    misconceptions: [
      {
        id: "m_tanaqud",
        descriptionAr: "يفسر الانتقال من الفوائد إلى المخاطر كتناقض لا كموازنة",
      },
    ],
  },
  f_hujja: {
    id: "f_hujja",
    titleAr: "مكونات الحُجّة: دعوى، دليل، رابط، اعتراض، رد",
    prerequisites: ["f_khitab"],
    group: "الفهم",
    misconceptions: [
      { id: "m_hujja", descriptionAr: "يخلط بين الدعوى والدليل" },
    ],
  },
  f_qanun: {
    id: "f_qanun",
    titleAr: "العلاقة بين القانون والضمير (فريق واحد)",
    prerequisites: ["f_fikra"],
    group: "الفهم",
    misconceptions: [
      {
        id: "m_qanun",
        descriptionAr: "يعتقد أن القانون وحده يكفي لتنظيم استخدام العلم",
      },
    ],
  },

  n_asma: {
    id: "n_asma",
    titleAr: "الأسماء الخمسة: أب، أخ، حم، فو، ذو",
    prerequisites: [],
    group: "النحو",
    misconceptions: [],
  },
  n_alamat: {
    id: "n_alamat",
    titleAr: "العلامات: الواو للرفع، الألف للنصب، الياء للجر",
    prerequisites: ["n_asma"],
    group: "النحو",
    misconceptions: [],
  },
  n_shurut: {
    id: "n_shurut",
    titleAr: "الشروط الستة للإعراب بالحروف",
    prerequisites: ["n_alamat"],
    group: "النحو",
    misconceptions: [
      {
        id: "m_shart",
        descriptionAr: "يطبق الواو/الألف/الياء دون التحقق من الشروط",
      },
    ],
  },
  n_fakh: {
    id: "n_fakh",
    titleAr: "الفخ الشائع: ياء المتكلم، فو/فم، ذو",
    prerequisites: ["n_shurut"],
    group: "النحو",
    misconceptions: [
      {
        id: "m_yai",
        descriptionAr: "يعرب المضاف لياء المتكلم بحروف الأسماء الخمسة",
      },
      {
        id: "m_fam",
        descriptionAr: "يعرب «فم» بالحروف رغم وجود الميم",
      },
    ],
  },

  b_uslub: {
    id: "b_uslub",
    titleAr: "الأسلوب الخبري والإنشائي وأنواعه الخمسة",
    prerequisites: [],
    group: "البلاغة",
    misconceptions: [],
  },
  b_istifham: {
    id: "b_istifham",
    titleAr: "الغرض البلاغي من الاستفهام",
    prerequisites: ["b_uslub"],
    group: "البلاغة",
    misconceptions: [
      {
        id: "m_istifham",
        descriptionAr: "يظن أن الاستفهام دائمًا للاستفهام الحقيقي",
      },
    ],
  },

  i_taa: {
    id: "i_taa",
    titleAr: "التاء المربوطة والمفتوحة والهاء",
    prerequisites: [],
    group: "الإملاء",
    misconceptions: [
      {
        id: "m_taa",
        descriptionAr: "يخلط بين التاء المربوطة والهاء في الوقف",
      },
    ],
  },

  k_fiqra: {
    id: "k_fiqra",
    titleAr: "كتابة فقرة حجاجية (6–8 أسطر)",
    prerequisites: ["f_hujja", "f_qanun"],
    group: "الكتابة",
    misconceptions: [],
  },
};

export const LESSON_1_GROUPS: SeedNode["group"][] = [
  "الفهم",
  "النحو",
  "البلاغة",
  "الإملاء",
  "الكتابة",
];
