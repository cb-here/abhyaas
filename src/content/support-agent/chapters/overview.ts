import type { ChapterContent } from '@/content/types'

export const overview: ChapterContent = {
  id: 'overview',
  title: 'The project in one page',
  summary:
    'Ek dukaan, ek AI assistant, aur ek manager. Customer chat karta hai, AI **tools** se asli data padhta hai, aur paisa wapas dene jaisa risky kaam **insaan** approve karta hai. Bas itni si kahaani hai, baaki sab details hain. 😄',
  blocks: [
    {
      type: 'p',
      text: 'An AI customer-support agent for an **electronics store in India**. A customer chats; the agent looks up real orders and products from Postgres using **tools**; risky actions like refunds need a **human** to approve.'
    },
    {
      type: 'h2',
      text: 'How a request flows'
    },
    {
      type: 'diagram',
      text: 'Customer ── POST /api/chat ──▶ route ──▶ chat_service ──▶ thread_repository (create / find thread)\n                                              │\n                                              ▼\n                     chatbot.ainvoke(messages, config={thread_id}, context=AgentContext)\n                                              │\n        ┌─────────────────────────────────────┘\n        ▼\n   chat_node (LLM + tools) ── wants a tool? ── yes ──▶ ToolNode ── get_order / search_products\n        │                                                 │          (DB via runtime.context)\n        no                                                └──────▶ back to chat_node\n        ▼\n       END ──▶ reply to customer        (every message saved by the Postgres checkpointer)'
    },
    {
      type: 'h2',
      text: 'Layers'
    },
    {
      type: 'table',
      head: ['Layer', 'Folder', 'Job'],
      rows: [
        ['Routes', '`app/api/routes/`', 'HTTP only. Validate input, call a service. Thin.'],
        ['Services', '`app/services/`', 'Business rules: threads, refund policy.'],
        ['Repositories', '`app/repositories/`', 'All SQL lives here. Return models or `None`.'],
        ['Agent', '`app/agents/support/`', 'Graph, nodes, tools, prompt, state, context.'],
        ['DB', '`app/db/`', 'Models, enums, seed, session.'],
        ['Core', '`app/core/`', 'Config, exceptions, logging, policy constants.']
      ]
    }
  ]
}
