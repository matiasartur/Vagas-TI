import { compact } from "./text.js";

const WORKPLACE_KEYWORDS = new Set(["remoto", "hibrido", "presencial"]);

function cleanKeywords(keywords) {
  const trimmed = keywords.map((keyword) => keyword.trim()).filter((keyword) => keyword);
  return [...new Set(trimmed)];
}

function keywordMatches(job, compactKeyword) {
  if (!compactKeyword) {
    return false;
  }

  if (WORKPLACE_KEYWORDS.has(compactKeyword)) {
    return compactKeyword === compact(job.workplace);
  }

  return job.searchable_text.includes(compactKeyword);
}

function findMatchedKeywords(job, keywords) {
  return keywords.filter((keyword) => keywordMatches(job, compact(keyword)));
}

function hasEnoughMatches(matchedKeywords, keywords, matchAll) {
  if (matchAll) {
    return matchedKeywords.length === keywords.length;
  }

  return matchedKeywords.length > 0;
}

export function filterByKeywords(jobs, keywords, matchAll) {
  const cleanedKeywords = cleanKeywords(keywords);

  if (cleanedKeywords.length === 0) {
    return jobs.map((job) => ({ ...job, matched_keywords: [] }));
  }

  return jobs
    .map((job) => ({ ...job, matched_keywords: findMatchedKeywords(job, cleanedKeywords) }))
    .filter((job) => hasEnoughMatches(job.matched_keywords, cleanedKeywords, matchAll));
}
