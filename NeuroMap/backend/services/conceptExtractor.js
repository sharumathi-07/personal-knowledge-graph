const STOPWORDS = new Set([
  "xml", "rels", "ppt", "media", "slide", "slides", "idat", "png", "jpg", "jpeg", "gif",
  "http", "https", "com", "www", "org", "file", "data", "content", "document", "theme",
  "image", "word", "text", "page", "font", "color", "style", "format", "properties",
  "the", "and", "this", "that", "with", "from", "your", "have", "more", "will", "what",
  "about", "which", "when", "there", "their", "they", "would", "could", "should",
  "these", "those", "can", "into", "has", "not", "for", "are", "you", "all", "any"
]);

function isValid(originalWord, cleanedWord) {
  // If original had numbers/hex but we stripped them, it might be noise.
  // Check if original looks like a hex string or UUID
  if (/^[0-9a-fA-F]{8,}/.test(originalWord)) return false;
  
  return (
    cleanedWord.length >= 4 &&
    !STOPWORDS.has(cleanedWord) &&
    /^[a-z]+$/.test(cleanedWord)
  );
}

function extractConcepts(text) {
  const words = text.split(/\s+/);
  const freq = {};

  words.forEach(w => {
    // preserve original for noise check, clean it up for frequency
    const original = w;
    const word = original.toLowerCase().replace(/[^a-z]/g, "").trim();
    
    if (isValid(original, word)) {
      // Weight longer words slightly higher
      const weight = 1 + (word.length * 0.1); 
      freq[word] = (freq[word] || 0) + weight;
    }
  });

  // SORT BY IMPORTANCE
  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .map(e => e[0]);

  // PICK ONLY TOP IMPORTANT CONCEPTS
  // Take top 4 as main, next 6 as sub, next 6 as related (larger graph)
  const main = sorted.slice(0, 4);
  const sub = sorted.slice(4, 10);
  const related = sorted.slice(10, 16);

  return { main, sub, related };
}

module.exports = extractConcepts;