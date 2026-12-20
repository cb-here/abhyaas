export type Block =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'callout'; tone: 'tip' | 'warn' | 'bug' | 'info'; title: string; text: string }
  | { type: 'diagram'; text: string }
  | { type: 'snippet'; lang: 'python' | 'toml' | 'typescript'; title: string; code: string }
  | { type: 'files'; title: string; paths: string[] }
  | { type: 'story'; icon: string; title: string; lines: string[][]; moral: string }
  | { type: 'detective'; cases: { symptom: string; cause: string; fix: string }[] }
  | { type: 'spot'; title: string; code: string; answer: string }

export type ChapterContent = {
  id: string
  title: string

  summary: string
  blocks: Block[]
}

export type QuizItem = { chapter: string; q: string; a: string }
