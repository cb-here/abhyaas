import type { ChapterContent } from '@/content/types'

export const m2: ChapterContent = {
  id: 'm2',
  title: 'Tools and the agent loop',
  summary:
    'LLM ko **haath-pair** diye: tools. LLM sirf **maangta** hai (“get_order(4) chahiye”), asli kaam tumhara code karta hai, aur result wapas LLM ko jaata hai. LLM kabhi DB ko seedha nahi chhoota.',
  blocks: [
    {
      type: 'h2',
      text: 'Key ideas'
    },
    {
      type: 'list',
      items: [
        '**The LLM never touches the DB.** It *asks* for a tool; your code runs it; the result returns as a `ToolMessage`.',
        '**Loop:** `chat_node` → `tools_condition` → `tools` → back to `chat_node` → `END`. The tool node must be named `"tools"`.',
        '**Build bottom-up:** repository → test alone → tool → test alone → graph.',
        '**Runtime context** (`AgentContext`): what the server hands tools, hidden from the LLM. Since M6 it also carries `customer_id`.',
        '**The docstring is for the LLM:** when to use the tool, how to fill arguments.',
        '**Same return shape every time**, and error dicts instead of exceptions.',
        '**Code does the math** (`total_paise`); the LLM only talks.',
        "**Enum arguments become the LLM's menu** (`category: ProductCategory | None`).",
        "**The prompt says what the agent can and can't do.** New tool = update prompt."
      ]
    },
    {
      type: 'h2',
      text: 'State vs context'
    },
    {
      type: 'table',
      head: ['', 'State (`ChatState`)', 'Context (`AgentContext`)'],
      rows: [
        ['Holds', 'messages', '`session_factory`, `customer_id`, `thread_id`'],
        ['Filled by', 'the conversation', 'your server code'],
        ['Changes?', 'grows every turn', 'fixed for one run'],
        ['Saved by checkpointer?', 'yes', 'never'],
        ['LLM sees it?', 'yes', 'never']
      ]
    },
    {
      type: 'h2',
      text: 'Bugs we found'
    },
    {
      type: 'story',
      icon: '🎧',
      title: "The earphones that “didn't exist”",
      lines: [
        ['Customer', 'Earphones bechte ho?'],
        ['LLM', '`search_products(search="earphones", category="audio")` 🤖'],
        ['SQL', 'name mein “earphones” **AND** category audio … 0 rows.'],
        ['LLM', "Sorry, we don't sell earphones. 😐"],
        ['Shop owner', 'Arre, shelf pe 3 pade hain! 🤦']
      ],
      moral:
        'When the agent is wrong, read the exact `tool_calls` in the checkpoint. The bug was visible in one line. Type words → `category` only.'
    },
    {
      type: 'detective',
      cases: [
        {
          symptom: 'Offered tracking, callbacks, invoices',
          cause: 'Nothing told it its real abilities',
          fix: 'Capabilities + “never promise” rules in the prompt'
        },
        {
          symptom: '“Do you sell earphones?” → no',
          cause: "LLM sent `search='earphones'` **and** `category='audio'`; AND query was empty",
          fix: 'Type words → category only; `search: str = ""`'
        },
        {
          symptom: '`shipped_t` key',
          cause: 'Typo; the LLM reads key names',
          fix: '`shipped_at`'
        },
        {
          symptom: 'LLM adding up items',
          cause: 'No `total_paise`',
          fix: 'Code computes the total'
        },
        {
          symptom: 'List or dict returned',
          cause: 'Two shapes',
          fix: 'Always `{"results": [...]}`'
        },
        {
          symptom: 'Default ignored',
          cause: 'Added to the repository, not the tool',
          fix: "The LLM only sees the tool's signature"
        }
      ]
    },
    {
      type: 'spot',
      title: 'A tool written in a hurry',
      code: '@tool\nasync def get_order(order_id: int, runtime: ToolRuntime[AgentContext]) -> dict:\n    async with runtime.context.session_factory() as session:\n        order = await order_repository.get_order(session, order_id)\n        return {"order_id": order.id, "status": order.status.value}',
      answer:
        '**Two bugs.** 1) No docstring, so the LLM doesn\'t know when to use it. 2) No `None` check: order 9999 gives `AttributeError` and the whole chat turn crashes. Return `{"error": "order_not_found"}` instead. *(M6 found a third one: it returns anyone\'s order.)*'
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Debugging habit',
      text: "When the agent answers wrong, don't guess. Read the saved conversation from the checkpointer and look at the exact `tool_calls` arguments. The earphones bug was visible in one line."
    },
    {
      type: 'snippet',
      lang: 'python',
      title: 'Inspect a saved conversation',
      code: 'cp = AsyncPostgresSaver(pool)\nt = await cp.aget_tuple({"configurable": {"thread_id": "<thread id>"}})\nfor m in t.checkpoint["channel_values"]["messages"]:\n    print(type(m).__name__, getattr(m, "tool_calls", None) or m.content)'
    },
    {
      type: 'h2',
      text: 'Code'
    },
    {
      type: 'files',
      title: 'Agent',
      paths: [
        'app/agents/support/state.py',
        'app/agents/support/context.py',
        'app/agents/support/prompt.py',
        'app/agents/support/graph.py',
        'app/agents/support/nodes/chat_node.py',
        'app/llm/provider.py'
      ]
    },
    {
      type: 'files',
      title: 'Tools',
      paths: [
        'app/agents/support/tools/tools.py',
        'app/agents/support/tools/order.py',
        'app/agents/support/tools/product.py'
      ]
    },
    {
      type: 'files',
      title: 'Repositories',
      paths: [
        'app/repositories/order_repository.py',
        'app/repositories/product_repository.py',
        'app/repositories/thread_repository.py'
      ]
    },
    {
      type: 'files',
      title: 'Threads + chat API',
      paths: [
        'app/db/models/thread.py',
        'app/schemas/chat.py',
        'app/schemas/thread.py',
        'app/utils/chat.py',
        'app/services/chat_service.py',
        'app/services/thread_service.py',
        'app/api/router.py',
        'app/api/routes/chat.py',
        'app/api/routes/thread.py'
      ]
    },
    {
      type: 'files',
      title: 'App wiring',
      paths: [
        'app/main.py',
        'app/core/config.py',
        'app/db/session.py',
        'app/dependencies/session.py',
        'app/dependencies/chat.py',
        'app/core/exceptions.py',
        'app/core/exception_handlers.py'
      ]
    },
    {
      type: 'h2',
      text: 'Open review items'
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Not fixed yet, by choice',
      text: '`touch_thread` needs `await session.refresh(thread)` · a thread is saved before the LLM call (orphans if it fails) · `pool_pre_ping=True` missing.'
    }
  ]
}
