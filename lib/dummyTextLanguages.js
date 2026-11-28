const language = (id, name, nativeName, locale, direction, route, heading, words, punctuation) => ({
  id,
  name,
  nativeName,
  locale,
  direction,
  route,
  title: `${name} Dummy Text Generator`,
  heading,
  punctuation,
  words: words.split(" "),
});

export const DUMMY_TEXT_LANGUAGES = [
  language("english", "English", "English", "en", "ltr", "/tools/dummy-text-generator", "Sample content", "lorem ipsum dolor sit amet consectetur adipiscing elit viverra commodo tempus lectus feugiat sapien pharetra facilisis dapibus posuere interdum consequat gravida integer ullamcorper pretium posuere varius tristique sodales tincidunt dignissim blandit porttitor aenean suscipit massa ornare", [".", ".", "?", "!"]),
  language("bangla", "Bangla", "বাংলা", "bn", "ltr", "/tools/bangla-dummy-text-generator", "নমুনা লেখা", "আলো সময় নতুন ধারণা জীবন প্রকৃতি শহর মানুষ ভাষা গল্প কাজ শিক্ষা আনন্দ সকাল পৃথিবী আকাশ পথ বন্ধু পরিবার সুন্দর শান্তি চেষ্টা অভিজ্ঞতা পরিবর্তন সৃজনশীলতা সুযোগ ভবিষ্যৎ স্মৃতি অনুভূতি পরিবেশ সংস্কৃতি জ্ঞান স্বপ্ন অগ্রগতি সহজ উজ্জ্বল সম্পর্ক পরিকল্পনা", ["।", "।", "?", "!"]),
  language("arabic", "Arabic", "العربية", "ar", "rtl", "/tools/arabic-dummy-text-generator", "نص تجريبي", "ضوء وقت فكرة جديدة حياة طبيعة مدينة إنسان لغة قصة عمل تعليم صباح عالم سماء طريق صديق عائلة جميل سلام تجربة تغيير إبداع فرصة مستقبل ذاكرة شعور بيئة ثقافة معرفة حلم تقدم بسيط مشرق علاقة خطة معنى مساحة مشروع تعاون", [".", "؟", "!", "؛"]),
  language("persian", "Persian", "فارسی", "fa", "rtl", "/tools/persian-dummy-text-generator", "متن نمونه", "نور زمان ایده تازه زندگی طبیعت شهر انسان زبان داستان کار آموزش صبح جهان آسمان راه دوست خانواده زیبا آرامش تجربه تغییر خلاقیت فرصت آینده خاطره احساس محیط فرهنگ دانش رویا پیشرفت ساده روشن رابطه برنامه معنا فضا پروژه همکاری", [".", "؟", "!", "؛"]),
  language("french", "French", "Français", "fr", "ltr", "/tools/french-dummy-text-generator", "Texte exemple", "lumière temps idée nouvelle vie nature ville personne langue histoire travail étude matin monde ciel chemin ami famille beau calme expérience changement création occasion avenir mémoire sentiment environnement culture savoir rêve progrès simple brillant relation projet espace ensemble", [".", ".", "?", "!"]),
  language("portuguese", "Portuguese", "Português", "pt", "ltr", "/tools/portuguese-dummy-text-generator", "Texto de exemplo", "luz tempo ideia nova vida natureza cidade pessoa idioma história trabalho estudo manhã mundo céu caminho amigo família belo calma experiência mudança criação oportunidade futuro memória sentimento ambiente cultura conhecimento sonho progresso simples brilhante relação projeto espaço conjunto", [".", ".", "?", "!"]),
  language("turkish", "Turkish", "Türkçe", "tr", "ltr", "/tools/turkish-dummy-text-generator", "Örnek metin", "ışık zaman fikir yeni yaşam doğa şehir insan dil öykü iş eğitim sabah dünya gökyüzü yol arkadaş aile güzel sakin deneyim değişim yaratıcılık fırsat gelecek anı duygu çevre kültür bilgi hayal ilerleme basit parlak ilişki plan proje alan birlikte", [".", ".", "?", "!"]),
  language("spanish", "Spanish", "Español", "es", "ltr", "/tools/spanish-dummy-text-generator", "Texto de muestra", "luz tiempo idea nueva vida naturaleza ciudad persona idioma historia trabajo estudio mañana mundo cielo camino amigo familia bello calma experiencia cambio creatividad oportunidad futuro recuerdo sentimiento entorno cultura conocimiento sueño progreso sencillo brillante relación proyecto espacio conjunto", [".", ".", "?", "!"]),
  language("german", "German", "Deutsch", "de", "ltr", "/tools/german-dummy-text-generator", "Beispieltext", "Licht Zeit Idee neu Leben Natur Stadt Mensch Sprache Geschichte Arbeit Lernen Morgen Welt Himmel Weg Freund Familie schön Ruhe Erfahrung Wandel Kreativität Möglichkeit Zukunft Erinnerung Gefühl Umgebung Kultur Wissen Traum Fortschritt einfach hell Beziehung Plan Projekt Raum gemeinsam", [".", ".", "?", "!"]),
  language("russian", "Russian", "Русский", "ru", "ltr", "/tools/russian-dummy-text-generator", "Пример текста", "свет время идея новый жизнь природа город человек язык история работа учеба утро мир небо дорога друг семья красивый спокойствие опыт перемена творчество возможность будущее память чувство среда культура знание мечта развитие простой яркий связь план проект пространство вместе", [".", ".", "?", "!"]),
  language("indonesian", "Indonesian", "Bahasa Indonesia", "id", "ltr", "/tools/indonesian-dummy-text-generator", "Teks contoh", "cahaya waktu ide baru hidup alam kota manusia bahasa cerita kerja belajar pagi dunia langit jalan teman keluarga indah tenang pengalaman perubahan kreativitas kesempatan masa depan kenangan perasaan lingkungan budaya pengetahuan mimpi kemajuan sederhana cerah hubungan rencana proyek ruang bersama", [".", ".", "?", "!"]),
  language("italian", "Italian", "Italiano", "it", "ltr", "/tools/italian-dummy-text-generator", "Testo di esempio", "luce tempo idea nuova vita natura città persona lingua storia lavoro studio mattina mondo cielo strada amico famiglia bello calma esperienza cambiamento creatività occasione futuro ricordo sentimento ambiente cultura conoscenza sogno progresso semplice luminoso relazione progetto spazio insieme", [".", ".", "?", "!"]),
  language("ukrainian", "Ukrainian", "Українська", "uk", "ltr", "/tools/ukrainian-dummy-text-generator", "Текст для зразка", "світло час ідея новий життя природа місто людина мова історія робота навчання ранок світ небо шлях друг родина гарний спокій досвід зміна творчість можливість майбутнє пам'ять почуття довкілля культура знання мрія розвиток простий яскравий зв'язок план проєкт простір разом", [".", ".", "?", "!"]),
  language("chinese", "Chinese", "中文", "zh", "ltr", "/tools/chinese-dummy-text-generator", "示例文本", "光明 时间 想法 新的 生活 自然 城市 人们 语言 故事 工作 学习 早晨 世界 天空 道路 朋友 家庭 美好 安静 经验 改变 创意 机会 未来 记忆 感受 环境 文化 知识 梦想 进步 简单 明亮 关系 计划 项目 空间 一起", ["。", "。", "？", "！"]),
  language("hindi", "Hindi", "हिन्दी", "hi", "ltr", "/tools/hindi-dummy-text-generator", "नमूना पाठ", "प्रकाश समय विचार नया जीवन प्रकृति शहर व्यक्ति भाषा कहानी काम शिक्षा सुबह दुनिया आकाश रास्ता मित्र परिवार सुंदर शांति अनुभव बदलाव रचनात्मकता अवसर भविष्य स्मृति भावना वातावरण संस्कृति ज्ञान सपना प्रगति सरल उज्ज्वल संबंध योजना परियोजना स्थान साथ", ["।", "।", "?", "!"]),
  language("nepali", "Nepali", "नेपाली", "ne", "ltr", "/tools/nepali-dummy-text-generator", "नमुना पाठ", "प्रकाश समय विचार नयाँ जीवन प्रकृति सहर व्यक्ति भाषा कथा काम शिक्षा बिहान संसार आकाश बाटो साथी परिवार सुन्दर शान्ति अनुभव परिवर्तन सिर्जना अवसर भविष्य सम्झना भावना वातावरण संस्कृति ज्ञान सपना प्रगति सरल उज्यालो सम्बन्ध योजना परियोजना ठाउँ सँगै", ["।", "।", "?", "!"]),
];

export const LOCALIZED_DUMMY_TEXT_LANGUAGES = DUMMY_TEXT_LANGUAGES.filter(
  (item) => item.id !== "english",
);

export const ENGLISH_DUMMY_TEXT_THEMES = {
  lorem: "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa officia deserunt mollit anim laborum tempus iaculis feugiat cursus vulputate vestibulum sodales convallis condimentum phasellus porttitor ornare aenean fringilla mauris pharetra scelerisque sollicitudin",
  tech: "agile synergy paradigm cloud scale blockchain leverage framework bandwidth platform microservices deployment kubernetes react nextjs algorithm api database backend frontend fullstack saas dashboard analytics pipeline devops automation integration workflow serverless responsive interface experience scalability latency protocol compliance optimization caching query refactor iteration sprint velocity backlog telemetry observability asynchronous efficiency artificial intelligence neural network deep learning data mining server loadbalancer container encryption firewall",
  scifi: "nebula quantum warp singularity orbit galaxy hyperdrive exoplanet cosmos supernova asteroid meteor pulsar quasar teleportation wormhole firmament gravity relativity constellation eclipse stellar solstice nanotechnology android cybernetic biosphere multiverse dimension interstellar spacecraft astronaut cosmonaut atmosphere stratosphere tether probe satellite beacon odyssey galactic terrestrial cyborg robotics chronology telepathic aurora comet fusion photon darkmatter",
};

export function getDummyTextLanguage(id) {
  return DUMMY_TEXT_LANGUAGES.find((item) => item.id === id) || null;
}

export function getDummyTextMetadata(item) {
  const description = `Create customizable ${item.name.toLowerCase()} placeholder text by words, characters, sentences, or paragraphs. Tune spacing, sentence length, output format, headings, vocabulary, and seed locally.`;
  return {
    alternates: { canonical: `https://toolstrek.vercel.app${item.route}` },
    title: `${item.title} | ToolsTrek`,
    description,
    keywords: [
      `${item.name.toLowerCase()} dummy text generator`,
      `${item.name.toLowerCase()} placeholder text`,
      `${item.name.toLowerCase()} lorem ipsum`,
      "multilingual dummy text generator",
      "placeholder text generator",
      "ToolsTrek",
    ],
    openGraph: {
      title: `${item.title} | ToolsTrek`,
      description,
      url: `https://toolstrek.vercel.app${item.route}`,
      siteName: "ToolsTrek",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.title} | ToolsTrek`,
      description,
    },
  };
}

function hashSeed(seed) {
  let value = 2166136261;
  for (const character of String(seed || "toolstrek")) {
    value ^= character.codePointAt(0);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function createRandom(seed) {
  let state = hashSeed(seed) || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function splitCustomWords(customWords, noSpaces) {
  if (!customWords?.trim()) return [];
  return customWords
    .split(/[\n,;|،，]+/)
    .flatMap((entry) => {
      const clean = entry.trim();
      if (!clean) return [];
      if (noSpaces) return [clean];
      return clean.split(/\s+/).filter(Boolean);
    })
    .filter(Boolean);
}

function countWords(text, locale, noSpaces) {
  if (!text.trim()) return 0;
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter(locale, { granularity: "word" });
    return [...segmenter.segment(text)].filter((part) => part.isWordLike).length;
  }
  if (noSpaces) return Array.from(text).filter((character) => /\p{L}|\p{N}/u.test(character)).length;
  return text.trim().split(/\s+/).length;
}

function countCharacters(text, locale) {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter(locale, { granularity: "grapheme" });
    return [...segmenter.segment(text)].length;
  }
  return Array.from(text).length;
}

function truncateGraphemes(text, count, locale) {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter(locale, { granularity: "grapheme" });
    return [...segmenter.segment(text)].slice(0, count).map((part) => part.segment).join("");
  }
  return Array.from(text).slice(0, count).join("");
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function formatParagraphs(paragraphs, options) {
  const { format, structure, includeHeading, heading, paragraphSpacing } = options;
  const title = includeHeading && heading.trim() ? heading.trim() : "";
  if (format === "html") {
    const headingMarkup = title ? `<h2>${escapeHtml(title)}</h2>\n` : "";
    if (structure === "bullets" || structure === "numbered") {
      const tag = structure === "bullets" ? "ul" : "ol";
      const items = paragraphs.map((paragraph) => `  <li>${escapeHtml(paragraph)}</li>`).join("\n");
      return `${headingMarkup}<${tag}>\n${items}\n</${tag}>`;
    }
    return `${headingMarkup}${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("\n")}`;
  }

  const gap = paragraphSpacing === "single" ? "\n" : "\n\n";
  if (format === "markdown") {
    const headingMarkup = title ? `## ${title}\n\n` : "";
    if (structure === "bullets") return `${headingMarkup}${paragraphs.map((paragraph) => `- ${paragraph}`).join("\n")}`;
    if (structure === "numbered") return `${headingMarkup}${paragraphs.map((paragraph, index) => `${index + 1}. ${paragraph}`).join("\n")}`;
    return `${headingMarkup}${paragraphs.join(gap)}`;
  }

  const headingText = title ? `${title}${gap}` : "";
  if (structure === "bullets") return `${headingText}${paragraphs.map((paragraph) => `• ${paragraph}`).join("\n")}`;
  if (structure === "numbered") return `${headingText}${paragraphs.map((paragraph, index) => `${index + 1}. ${paragraph}`).join("\n")}`;
  return `${headingText}${paragraphs.join(gap)}`;
}

export function generateDummyText(language, options) {
  const random = createRandom(options.seed);
  const noSpaces = language.id === "chinese";
  const customWords = splitCustomWords(options.customWords, noSpaces);
  const themedWords = language.id === "english" && ENGLISH_DUMMY_TEXT_THEMES[options.theme]
    ? ENGLISH_DUMMY_TEXT_THEMES[options.theme].split(" ")
    : language.words;
  const wordBank = customWords.length ? customWords : themedWords;
  const separator = noSpaces ? "" : " ";
  const sentenceJoiner = noSpaces ? "" : " ";
  const targetCount = Math.max(1, Number(options.count) || 1);
  const wordsPerSentence = Math.max(3, Math.min(30, Number(options.wordsPerSentence) || 12));
  const sentencesPerParagraph = Math.max(1, Math.min(20, Number(options.sentencesPerParagraph) || 4));
  const randomWord = () => wordBank[Math.floor(random() * wordBank.length)];

  const makeSentence = (wordCount) => {
    let words = Array.from({ length: wordCount }, randomWord);
    const first = words[0] || "";
    if (options.textCase === "upper") words = words.map((word) => word.toLocaleUpperCase(language.locale));
    else if (options.textCase === "lower") words = words.map((word) => word.toLocaleLowerCase(language.locale));
    else words[0] = first ? first.charAt(0).toLocaleUpperCase(language.locale) + first.slice(1) : first;
    const ending = language.punctuation[Math.floor(random() * language.punctuation.length)];
    return `${words.join(separator)}${ending}`;
  };

  const sentenceCount = options.mode === "sentences"
    ? targetCount
    : options.mode === "paragraphs"
      ? targetCount * sentencesPerParagraph
      : options.mode === "words"
        ? Math.ceil(targetCount / wordsPerSentence)
        : 0;
  const sentences = [];
  let generatedTokenCount = 0;
  let remainingWords = options.mode === "words" ? targetCount : Infinity;
  for (let index = 0; index < sentenceCount; index += 1) {
    const sentenceWords = Math.min(wordsPerSentence, remainingWords);
    if (sentenceWords <= 0) break;
    sentences.push(makeSentence(sentenceWords));
    generatedTokenCount += sentenceWords;
    remainingWords -= sentenceWords;
  }

  let paragraphs = [];
  if (options.mode === "paragraphs") {
    for (let index = 0; index < sentences.length; index += sentencesPerParagraph) {
      paragraphs.push(sentences.slice(index, index + sentencesPerParagraph).join(sentenceJoiner));
    }
  } else if (options.mode === "sentences") {
    for (let index = 0; index < sentences.length; index += sentencesPerParagraph) {
      paragraphs.push(sentences.slice(index, index + sentencesPerParagraph).join(sentenceJoiner));
    }
  } else {
    for (let index = 0; index < sentences.length; index += sentencesPerParagraph) {
      paragraphs.push(sentences.slice(index, index + sentencesPerParagraph).join(sentenceJoiner));
    }
  }

  if (options.mode === "characters") {
    let body = "";
    while (countCharacters(body, language.locale) < targetCount) {
      const sentenceBatch = Array.from({ length: 5 }, () => makeSentence(wordsPerSentence)).join(sentenceJoiner);
      body = `${body}${body ? sentenceJoiner : ""}${sentenceBatch}`;
    }
    body = truncateGraphemes(body, targetCount, language.locale);
    paragraphs = body ? [body] : [];
  }

  const bodyText = paragraphs.join(options.paragraphSpacing === "single" ? "\n" : "\n\n");
  const text = formatParagraphs(paragraphs, options);
  return {
    text,
    stats: {
      words: options.mode === "characters" ? countWords(bodyText, language.locale, noSpaces) : generatedTokenCount,
      characters: countCharacters(bodyText, language.locale),
      paragraphs: paragraphs.length,
      sentences: (bodyText.match(/[.!?。？！؟؛]+/gu) || []).length,
    },
  };
}
