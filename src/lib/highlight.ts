import hljs from 'highlight.js/lib/core'
import ini from 'highlight.js/lib/languages/ini'
import python from 'highlight.js/lib/languages/python'
import typescript from 'highlight.js/lib/languages/typescript'

hljs.registerLanguage('python', python)
hljs.registerLanguage('toml', ini)
hljs.registerLanguage('typescript', typescript)

export const highlight = (code: string, language: 'python' | 'toml' | 'typescript') =>
  hljs.highlight(code, { language }).value
