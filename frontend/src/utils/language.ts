const LANGUAGE_ALIASES: Record<string, string> = {
  en: "en-US",
  english: "en-US",
  "en-us": "en-US",
  vi: "vi-VN",
  vietnamese: "vi-VN",
  "vi-vn": "vi-VN",
  fr: "fr-FR",
  french: "fr-FR",
  "fr-fr": "fr-FR",
  de: "de-DE",
  german: "de-DE",
  "de-de": "de-DE",
  es: "es-ES",
  spanish: "es-ES",
  "es-es": "es-ES",
  ja: "ja-JP",
  japanese: "ja-JP",
  "ja-jp": "ja-JP",
  ko: "ko-KR",
  korean: "ko-KR",
  "ko-kr": "ko-KR",
  zh: "zh-CN",
  chinese: "zh-CN",
  "zh-cn": "zh-CN",
  ru: "ru-RU",
  russian: "ru-RU",
  "ru-ru": "ru-RU"
};

function resolveLanguage(value: string | undefined, fallback = "en-US") {
  if (!value) return fallback;
  return LANGUAGE_ALIASES[value.trim().toLowerCase()] ?? fallback;
}

export const DEFAULT_LEARNING_LANGUAGE = resolveLanguage(import.meta.env.VITE_LEARNING_LANGUAGE);

/**
 * Detects the language of a text string and returns a BCP 47 language code.
 * For ambiguous Latin words without accents (for example "apprendre"),
 * it falls back to the configured app language.
 */
export function detectLanguage(text: string, fallbackLanguage = DEFAULT_LEARNING_LANGUAGE): string {
  const fallback = resolveLanguage(fallbackLanguage);
  if (!text) return fallback;

  const trimmed = text.trim().toLowerCase();

  // 1. Japanese (Hiragana/Katakana)
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(trimmed)) {
    return "ja-JP";
  }

  // 2. Korean (Hangul)
  if (/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/.test(trimmed)) {
    return "ko-KR";
  }

  // 3. Chinese (Hanzi)
  if (/[\u4E00-\u9FFF]/.test(trimmed)) {
    return "zh-CN";
  }

  // 4. Russian (Cyrillic)
  if (/[\u0400-\u04FF]/.test(trimmed)) {
    return "ru-RU";
  }

  // 5. Vietnamese (diacritics and common words)
  const vietnameseDiacritics = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễđìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹ]/i;
  const vietnameseWords = /\b(xin\s+chào|cảm\s+ơn|tạm\s+biệt|tôi|là|có|không|ông|bà|anh|em|bạn|việt\s+nam|cơm|nước|đường|thành\s+phố|quốc\s+gia|người|ăn|uống|ngủ|chơi|học|đi|về|nhà|bố|mẹ|chị|con|cháu)\b/i;
  if (vietnameseDiacritics.test(trimmed) || vietnameseWords.test(trimmed)) {
    return "vi-VN";
  }

  // 6. German (Umlauts/Eszett and common words)
  const germanChars = /[äöüß]/i;
  const germanWords = /\b(der|die|das|ein|eine|einen|einem|einer|eines|und|mit|für|auf|ist|sind|war|waren|ich|wir|ihr|mein|dein|sein|ja|nein|danke|bitte|guten|tag|morgen|hallo|tschüss|freund|haus|hund|katze|buch)\b/i;
  if (germanChars.test(trimmed) || germanWords.test(trimmed)) {
    return "de-DE";
  }

  // 7. French (specific letters and common words)
  const frenchChars = /[çœæûïë]/i;
  const frenchWords = /\b(je|tu|il|elle|nous|vous|ils|elles|un|une|des|le|la|les|du|de|et|est|sont|suis|avez|avons|ont|pour|dans|avec|sans|par|sur|sous|plus|mais|comme|cette|ces|mon|ton|son|ma|ta|sa|mes|tes|ses|bonjour|merci|salut|ça|va|ordinateur|fenêtre|chambre|maison|école)\b/i;
  if (frenchChars.test(trimmed) || frenchWords.test(trimmed)) {
    return "fr-FR";
  }

  // 8. Spanish (ñ, tildes, and common words)
  const spanishChars = /[ñ¿¡]/i;
  const spanishWords = /\b(el|la|los|las|un|una|unos|unas|que|para|por|con|del|soy|eres|somos|sois|son|tengo|tienes|tiene|tenemos|tenéis|tienen|hola|gracias|buenos|días|adios|amigo|casa|perro|gato|libro|sí|no)\b/i;
  if (spanishChars.test(trimmed) || spanishWords.test(trimmed)) {
    return "es-ES";
  }

  return fallback;
}
