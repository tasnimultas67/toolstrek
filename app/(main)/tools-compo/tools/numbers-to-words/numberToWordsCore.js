const WESTERN_SCALES = [
  "", "thousand", "million", "billion", "trillion", "quadrillion", "quintillion", "sextillion", "septillion", "octillion", "nonillion", "decillion", "undecillion", "duodecillion", "tredecillion", "quattuordecillion", "quindecillion", "sexdecillion", "septendecillion", "octodecillion", "novemdecillion", "vigintillion",
];
const BANGLADESHI_INDIAN_SCALES = ["", "thousand", "lakh", "crore", "arab", "kharab", "neel", "padma", "shankh", "mahashankh"];
const MAX_WESTERN_DIGITS = WESTERN_SCALES.length * 3;
const MAX_BANGLADESHI_INDIAN_DIGITS = 3 + (BANGLADESHI_INDIAN_SCALES.length - 1) * 2;
const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function convertLessThanThousand(value, useHyphen) {
  const number = Number(value);
  if (!number) return "";
  if (number < 20) return ONES[number];
  if (number < 100) {
    const ten = Math.floor(number / 10);
    const unit = number % 10;
    return unit ? `${TENS[ten]}${useHyphen ? "-" : " "}${ONES[unit]}` : TENS[ten];
  }
  const hundreds = Math.floor(number / 100);
  const remainder = number % 100;
  return remainder ? `${ONES[hundreds]} hundred ${convertLessThanThousand(remainder, useHyphen)}` : `${ONES[hundreds]} hundred`;
}

function integerToWords(integer, numberingSystem, useLacInsteadOfLakh, useHyphen) {
  const normalized = String(integer).replace(/^0+(?=\d)/u, "") || "0";
  if (normalized === "0") return "zero";

  const bangladeshiIndian = numberingSystem === "indian";
  const scaleNames = bangladeshiIndian ? BANGLADESHI_INDIAN_SCALES : WESTERN_SCALES;
  const groups = [];
  let remainder = normalized;
  let scaleIndex = 0;

  while (remainder.length > 0) {
    const groupWidth = bangladeshiIndian && scaleIndex > 0 ? 2 : 3;
    const start = Math.max(0, remainder.length - groupWidth);
    groups.push({ value: remainder.slice(start), scaleIndex });
    remainder = remainder.slice(0, start);
    scaleIndex += 1;
  }

  if (groups.some(({ value, scaleIndex: index }) => Number(value) > 0 && index >= scaleNames.length)) return null;

  return groups
    .reverse()
    .filter(({ value }) => Number(value) > 0)
    .map(({ value, scaleIndex: index }) => {
      let scale = scaleNames[index];
      if (bangladeshiIndian && index === 2) scale = useLacInsteadOfLakh ? "lac" : "lakh";
      return [convertLessThanThousand(value, useHyphen), scale].filter(Boolean).join(" ");
    })
    .join(" ");
}

function parseNumericInput(value) {
  const normalized = String(value).trim().replace(/[\s,_]/gu, "");
  const match = normalized.match(/^([+-]?)(\d*)(?:\.(\d*))?$/u);
  if (!match || (!match[2] && !match[3])) return null;
  const integer = (match[2] || "0").replace(/^0+(?=\d)/u, "") || "0";
  return { negative: match[1] === "-", integer, fraction: match[3] || "" };
}

function applyLetterCase(value, letterCase) {
  if (letterCase === "lowercase") return value.toLowerCase();
  if (letterCase === "uppercase") return value.toUpperCase();
  if (letterCase === "titlecase") return value.replace(/\b\w/gu, (character) => character.toUpperCase());
  return value;
}

function getCurrencyUnit(currencyCode, form) {
  const units = {
    USD: { singular: "dollar", plural: "dollars" }, EUR: { singular: "euro", plural: "euros" }, GBP: { singular: "pound", plural: "pounds" }, JPY: { singular: "yen", plural: "yen" }, INR: { singular: "rupee", plural: "rupees" }, BDT: { singular: "taka", plural: "taka" }, CAD: { singular: "dollar", plural: "dollars" }, AUD: { singular: "dollar", plural: "dollars" }, CHF: { singular: "franc", plural: "francs" }, CNY: { singular: "yuan", plural: "yuan" }, RUB: { singular: "ruble", plural: "rubles" },
  };
  return units[currencyCode]?.[form] || units.USD[form];
}

function getCentUnit(currencyCode, form, usePaisaInsteadOfPoisha) {
  const units = {
    USD: { singular: "cent", plural: "cents" }, EUR: { singular: "cent", plural: "cents" }, GBP: { singular: "penny", plural: "pence" }, JPY: { singular: "sen", plural: "sen" }, INR: { singular: "paisa", plural: "paise" }, BDT: { singular: usePaisaInsteadOfPoisha ? "paisa" : "poisha", plural: usePaisaInsteadOfPoisha ? "paisa" : "poisha" }, CAD: { singular: "cent", plural: "cents" }, AUD: { singular: "cent", plural: "cents" }, CHF: { singular: "rappen", plural: "rappen" }, CNY: { singular: "fen", plural: "fen" }, RUB: { singular: "kopek", plural: "kopeks" },
  };
  return units[currencyCode]?.[form] || units.USD[form];
}

function applyEnding(value, endingText, customEndingText) {
  if (endingText === "only") return `${value} only`;
  if (endingText === "exactly") return `${value} exactly`;
  if (endingText === "custom" && customEndingText.trim()) return `${value} ${customEndingText.trim()}`;
  return value;
}

function amountToWords(parts, options, useHyphen) {
  const { numberingSystem, lakhSpelling, paisaSpelling, currency, enableRounding } = options;
  const useLacInsteadOfLakh = lakhSpelling === "lac";
  const usePaisaInsteadOfPoisha = paisaSpelling === "paisa";
  const wholeWords = integerToWords(parts.integer, numberingSystem, useLacInsteadOfLakh, useHyphen);
  if (!wholeWords) return null;

  if (currency === "none") {
    let value = wholeWords;
    if (parts.fraction) {
      const fractionWords = Array.from(parts.fraction, (digit) => integerToWords(digit, numberingSystem, useLacInsteadOfLakh, useHyphen)).join(" ");
      value += ` point ${fractionWords}`;
    }
    if (parts.negative && (parts.integer !== "0" || /[1-9]/u.test(parts.fraction))) value = `minus ${value}`;
    return value;
  }

  let wholeUnits = BigInt(parts.integer);
  const centsText = (parts.fraction + "00").slice(0, 2);
  let minorUnits = BigInt(centsText || "0");
  if (enableRounding && parts.fraction.length > 2 && parts.fraction[2] >= "5") minorUnits += 1n;
  if (minorUnits === 100n) {
    wholeUnits += 1n;
    minorUnits = 0n;
  }

  const roundedWholeWords = integerToWords(wholeUnits.toString(), numberingSystem, useLacInsteadOfLakh, useHyphen);
  if (!roundedWholeWords) return null;
  const currencyForm = wholeUnits === 1n ? "singular" : "plural";
  let result = `${roundedWholeWords} ${getCurrencyUnit(currency, currencyForm)}`;

  if (minorUnits > 0n) {
    const minorForm = minorUnits === 1n ? "singular" : "plural";
    const minorWords = integerToWords(minorUnits.toString(), numberingSystem, useLacInsteadOfLakh, useHyphen);
    result += ` and ${minorWords} ${getCentUnit(currency, minorForm, usePaisaInsteadOfPoisha)}`;
  }

  if (parts.negative && (wholeUnits > 0n || minorUnits > 0n)) result = `minus ${result}`;
  return result;
}

export function convertNumberToWords(inputValue, options) {
  const parts = parseNumericInput(inputValue);
  if (!parts) return { results: [], error: "Enter a valid number. Commas and spaces are allowed as separators." };

  const bangladeshiIndian = options.numberingSystem === "indian";
  const maxDigits = bangladeshiIndian ? MAX_BANGLADESHI_INDIAN_DIGITS : MAX_WESTERN_DIGITS;
  if (parts.integer.length > maxDigits) {
    const systemName = bangladeshiIndian ? "Bangladeshi/Indian" : "Western";
    const maximumScale = bangladeshiIndian ? "mahashankh (21 digits)" : "vigintillion (66 digits)";
    return { results: [], error: `This number is beyond the supported ${systemName} scale. The current limit is ${maximumScale}; switch to Western numbering for larger values.` };
  }

  const resultCount = Math.max(1, Math.min(3, Number(options.numberOfResults) || 1));
  const results = [];
  for (let index = 0; index < resultCount; index += 1) {
    const useHyphen = resultCount === 2 ? index === 1 : true;
    const customEnding = options.endingText === "custom" && options.customEndingText.trim() && resultCount > 1
      ? `${options.customEndingText.trim()} (${index + 1})`
      : options.customEndingText;
    const words = amountToWords(parts, options, useHyphen);
    if (!words) return { results: [], error: "This number is too large for the selected numbering system. Switch systems or enter a smaller value." };
    results.push(applyLetterCase(applyEnding(words, options.endingText, customEnding), options.letterCase));
  }

  return { results, error: "" };
}

export const NUMBER_WORD_LIMITS = {
  westernDigits: MAX_WESTERN_DIGITS,
  bangladeshiIndianDigits: MAX_BANGLADESHI_INDIAN_DIGITS,
};
