export const norm = s => s.replace(/\s+/g, ' ').trim();
/** In the browser the documents are passed in, so there is no folder to read. */
export function loadCorpus() { throw new Error('pass docs to createPipeline'); }
