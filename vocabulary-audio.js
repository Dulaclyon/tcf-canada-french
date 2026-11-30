// Speak vocabulary entries, never their translations, grammar labels or long prose.
export function vocabularyTerm(value){
 return String(value||'').replace(/[（(][^()（）]*[）)]/gu,'').replace(/\[[^\]]*\]/gu,'').replace(/\b(?:n\.[mf]\.?|prép\.|prep\.|adj\.|adv\.|pron\.|v[ti]?\.)/giu,'').replace(/[\u3400-\u9fff].*/u,'').replace(/^\d+[.、]\s*/u,'').replace(/\s+/gu,' ').trim();
}
export function isVocabularyTerm(value){
 const s=vocabularyTerm(value);
 return /[A-Za-zÀ-ÿŒœ]/u.test(s)&&s.split(/\s+/u).length<=7&&!/[.!?。？！]/u.test(s)&&! /^(?:je |j[’']|tu |il |elle |nous |vous |ils |elles |c[’']est |ce sont |il y a )/iu.test(s);
}
export function vocabularyLines(rows){
 const lines=rows.flatMap(row=>row.map(vocabularyTerm).filter(s=>/[A-Za-zÀ-ÿŒœ]/u.test(s)));
 return lines.length>=2&&lines.every(isVocabularyTerm)?[...new Set(lines)]:[];
}
