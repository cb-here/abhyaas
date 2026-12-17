import hljs from 'highlight.js/lib/core'
import ini from 'highlight.js/lib/languages/ini'
import python from 'highlight.js/lib/languages/python'

hljs.registerLanguage('python', python)
hljs.registerLanguage('toml', ini)

export const highlight = (code: string, language: 'python' | 'toml') => hljs.highlight(code, { language }).value
