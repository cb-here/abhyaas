import type { ChapterContent } from '@/content/types'

export const m3: ChapterContent = {
  id: 'm3',
  title: 'Conversation memory',
  summary:
    'Sab kuch DB mein **yaad** rakho, lekin LLM ko sirf **taaza baatein** bhejo, jaise dost ko poori life story nahi, sirf aaj ki gossip sunaate ho. ☕ `thread_id` hi memory ki chaabi hai.',
  blocks: [
    {
      type: 'h2',
      text: 'Key ideas'
    },
    {
      type: 'list',
      items: [
        '**Keep every message in the DB; send only recent ones to the LLM.** Humans (M5/M7), disputes and evals need the full history.',
        '**Trim by tokens**, not message count. One tool result can equal 20 small messages.',
        '**Never split a tool pair.** A `ToolMessage` without its `AIMessage` causes an OpenAI 400 error. `start_on="human"` prevents it.',
        '**Never drop the present.** If the current turn alone exceeds the budget, trimming returns `[]`, so fall back to the last `HumanMessage`.',
        '**`thread_id` is the memory.** No `thread_id` means a new conversation.',
        '**Measure before optimizing:** summarization skipped until real chats need it.'
      ]
    },
    {
      type: 'story',
      icon: '🙋',
      title: 'Ravi ka naam kisne bhulaya?',
      lines: [
        ['Ravi', 'Mera naam Ravi hai.'],
        ['Bot', 'Hi Ravi! 👋'],
        ['Ravi', '*(next request, no `thread_id`)*  Mera naam kya hai?'],
        ['Bot', 'Mujhe nahi pata. 🤷'],
        ['You', 'Trimming toot gaya! 😤'],
        ['Truth', 'Trimming innocent thi. Har message **naya thread** tha. 🕵️']
      ],
      moral:
        'No `thread_id` = new conversation. A real memory test uses one `thread_id`, plus a control run with a big budget.'
    },
    {
      type: 'h2',
      text: 'The order-1 edge case (budget 150)'
    },
    {
      type: 'diagram',
      text: 'HumanMessage   "What is order 1?"      8 tokens\nAIMessage      get_order(1)           33 tokens\nToolMessage    order 1 result        110 tokens   (2 items, bigger than order 4)\n                                     ─────────\n                             total   151  > 150   →  trim returned []  →  fallback needed'
    },
    {
      type: 'spot',
      title: 'Trimming, first attempt',
      code: 'trimmed = trim_messages(\n    messages,\n    strategy="last",\n    token_counter=count_tokens_approximately,\n    max_tokens=4000,\n)\nresponse = await llm.ainvoke(trimmed)',
      answer:
        '**Two bugs.** 1) No `start_on="human"`: the cut can start on a `ToolMessage` without its `AIMessage`, and OpenAI returns a 400. 2) No fallback: if the current turn alone is too big, `trimmed` is `[]` and the LLM gets nothing.'
    },
    {
      type: 'h2',
      text: 'Code'
    },
    {
      type: 'files',
      title: '',
      paths: ['app/agents/support/nodes/chat_node.py']
    }
  ]
}
