import type { ChapterContent } from '@/content/types'

export const m5: ChapterContent = {
  id: 'm5',
  title: 'Handoff to a human',
  summary:
    'Bot thak gaya ya customer ne bola “insaan chahiye”? Thread ka **status** badlo: `bot` → `waiting_for_human` → `human`. Jab tak Priya hai, bot **chup** 🤐, lekin har baat **diary (checkpointer)** mein likhi jaati hai. Priya jaate waqt **note** chhodti hai, taaki Kumbhkaran 😴 jaage to samjhe ki ab wahi in-charge hai.',
  blocks: [
    {
      type: 'h2',
      text: 'The three states'
    },
    {
      type: 'diagram',
      text: '            request_human tool  /  safety net (3 crashes)\n   bot  ───────────────────────────────────────────▶  waiting_for_human\n    ▲                                                        │\n    │  release (Priya: optional bye + handback note)         │  claim (Priya)\n    │                                                        ▼\n    └─────────────────────────────────────────────────────  human'
    },
    {
      type: 'table',
      head: ['Status', 'Customer sends a message', 'Reply'],
      rows: [
        ['`bot`', 'LLM runs (graph `ainvoke`)', "the LLM's answer"],
        [
          '`waiting_for_human`',
          'saved with `aupdate_state`, **no LLM**',
          'fixed `WAITING_REPLY` (not saved in history)'
        ],
        ['`human`', 'saved with `aupdate_state`, **no LLM**', '`None`; Priya replies from the dashboard']
      ]
    },
    {
      type: 'h2',
      text: 'Decisions and why'
    },
    {
      type: 'table',
      head: ['Decision', 'Why'],
      rows: [
        [
          'Messages stay in the **checkpointer**, written with `graph.aupdate_state`',
          "One history. When the bot comes back it sees what the customer and Priya said. `aupdate_state` saves without running the LLM. Trade-off: the dashboard can't SQL-query msgpack."
        ],
        [
          'Priya\'s messages are `AIMessage(name="human_agent")`',
          "AI side, so the bot doesn't think the customer said it. A **fixed** name because OpenAI's `name` rejects spaces. *Who* sent it lives in `threads.assigned_agent`."
        ],
        [
          '`thread_id` comes from `AgentContext`, never from the LLM',
          'Identity comes from the server. Pass `thread.id` (the row), not the request param, which is `None` for a new chat.'
        ],
        [
          'Atomic `UPDATE ... WHERE status == BOT` + `rowcount == 1`',
          'Used for request, claim and release. An **allow-list** (`== BOT`), not a block-list (`!= WAITING`), which would have kicked Priya out of a `human` thread.'
        ],
        [
          '`handoff_requested_at` for queue order (FIFO)',
          '`updated_at` changes on every message, so spamming would jump the queue. NULL = not in any queue.'
        ],
        [
          '404 → 409 → 403',
          'Missing thread → wrong state → wrong person. The 403 on `agent` is a soft guard until auth (M6).'
        ],
        [
          'Release: save bye + note **first**, then flip status',
          "Two steps can't be atomic. Do the one that is safer to leave half-done first."
        ],
        [
          'Handback note as `AIMessage`, not a mid-history `SystemMessage`',
          'The customer can see it, and some providers reject system messages in the middle of history.'
        ],
        [
          'Safety net counts only crashes, per thread, computed from history',
          "Business errors (`order_not_found`) are the customer's typo. A crash means the bot really can't help. No counter column: one source of truth."
        ]
      ]
    },
    {
      type: 'h2',
      text: 'Step by step'
    },
    {
      type: 'table',
      head: ['Step', 'What we built'],
      rows: [
        ['1', '`ThreadStatus` enum + `status` column (`server_default=bot` updated old threads)'],
        ['2–3', '`request_human` tool (no arguments), prompt rules, the gate in `chat_service`'],
        ['4a–4b', 'Queue: `GET /api/thread?status=waiting_for_human`, ordered by `handoff_requested_at`'],
        ['4c', '`POST /{id}/claim`: waiting → human, `assigned_agent` + a CHECK that `human` has an agent'],
        ['4d', "`POST /{id}/reply`: Priya's message saved as `AIMessage(name=human_agent)`"],
        ['4e', '`POST /{id}/release`: optional bye + handback note, human → bot'],
        ['4f', "`GET /{id}/messages`: clean `{role, content}` list for Priya's dashboard"],
        ['5', 'Safety net: 3 crashes in a row → `handoff_node`'],
        ['6', 'Prompt polish: real tool names, no slash forms, shorter replies']
      ]
    },
    {
      type: 'story',
      icon: '😴',
      title: 'Kumbhkaran wakes up confused',
      lines: [
        ['Priya', 'bye 👋  *(release with message "bye")*'],
        ['Code', '`message or HANDBACK_MESSAGE` → "bye" exists, so the note is **never saved** 🙈'],
        ['Pappu', 'kya hua mera issue?'],
        [
          'Kumbhkaran',
          "*(reads history: Priya said bye … nobody said I'm in charge)*  Aap abhi bhi human agent ka wait kar rahe ho 🙏 💀"
        ],
        [
          'Fix',
          'Bye **and** note, always, in that order. Plus a prompt section: “after a handback, you are in charge again”.'
        ]
      ],
      moral:
        '`a or b` means one OR the other. When you need both, build a list. And the bot only knows what the history and the prompt tell it.'
    },
    {
      type: 'story',
      icon: '🏦',
      title: 'The bank queue that rewarded shouting',
      lines: [
        ['Pappu', 'Help! *(1 message, 10:00)*'],
        ['Rahul', 'Help! Help! Help! Help! *(spams from 10:05)*'],
        ['Queue by `updated_at`', 'Rahul first! His last message is newest. 🤦'],
        ['Queue by `handoff_requested_at`', 'Token number 1 is Pappu. Sit down, Rahul. 🎫']
      ],
      moral: 'Order a queue by when the customer **joined** it, not by their latest activity.'
    },
    {
      type: 'story',
      icon: '🚑',
      title: 'Three crashes and an ambulance',
      lines: [
        ['Pappu', 'order 1 check karo'],
        ['get_order', '💥 DB down  *(ToolMessage status=error, 1)*'],
        ['Pappu', 'phir se check karo'],
        ['get_order', '💥 2 … the LLM retries by itself 💥 3'],
        ['Router', '3 in a row → `handoff_node` 🚑 flip to waiting **first**, then tell Pappu in his language.'],
        ['Pappu', 'hello?? → WAITING_REPLY, no LLM. The gate from step 2 holds the door. 🚪']
      ],
      moral: "Code guarantees the escape; the LLM only does the talking. And only say “connected” once it's true."
    },
    {
      type: 'h2',
      text: 'The safety net graph'
    },
    {
      type: 'diagram',
      text: 'START → chat_node ── tools_condition ──┬─▶ END\n             ▲                         └─▶ tools ── route_after_tools ──┬─▶ chat_node      (normal)\n             │                                                          └─▶ handoff_node ─▶ END\n             └──────────────────────────────────────────────────────────────┘  (3 crashes in a row)'
    },
    {
      type: 'list',
      items: [
        '**Router, not node:** a check that only decides where to go is a function on a conditional edge. Nodes change state.',
        '**`-> Literal["chat_node", "handoff_node"]`** lets LangGraph draw the arrows. Without it the diagram showed `tools → END` and an island.',
        '**Every edge out of a node fires.** Keeping the old `add_edge("tools", "chat_node")` next to the router ran **both** nodes in parallel.',
        '**`ToolNode(TOOLS, handle_tool_errors=TOOL_ERROR_MESSAGE)`**: in langgraph 1.x the default only catches bad arguments. A real crash escaped as a 500 and the counter never saw it.',
        '**`>=` not `==`:** parallel tool calls can jump the count from 2 to 4.',
        '**Streak resets** on a successful tool **or** a message from `human_agent` (fresh start after handback).',
        '**handoff_node order:** flip status first. Flip fails → fixed `HANDOFF_FAILED_TEXT` (no LLM). Flip works → LLM writes the message (no tools bound, one-time instruction not saved) → if the LLM fails, `HANDOFF_FALLBACK_TEXT`.'
      ]
    },
    {
      type: 'h2',
      text: 'Bugs we caught in M5'
    },
    {
      type: 'detective',
      cases: [
        {
          symptom: "Enum value saved as `'waiting for human'`",
          cause: 'Spaces in the StrEnum value',
          fix: 'Fix value; downgrade → edit → upgrade (autogenerate misses CHECK value changes)'
        },
        {
          symptom: 'Chat response said `bot` right after a handoff',
          cause: 'The tool changed the row in **another** session',
          fix: '`session.refresh(thread)` after `ainvoke`'
        },
        {
          symptom: 'Queue rewarded spammers',
          cause: 'Ordered by `updated_at`',
          fix: '`handoff_requested_at ASC`'
        },
        {
          symptom: '`alembic upgrade` → CheckViolation',
          cause: 'A thread was still `human` with no `assigned_agent` after a downgrade',
          fix: 'Fix the data before adding the constraint. Downgrade undoes schema, not data'
        },
        {
          symptom: 'New CHECK missing from migration',
          cause: 'Autogenerate misses new CheckConstraints on existing tables',
          fix: '`op.create_check_constraint` by hand; drop it before the column in downgrade'
        },
        {
          symptom: 'Bot said “still waiting” after release',
          cause: '`message or NOTE` replaced the note; no prompt rule',
          fix: 'Always bye + note; handback guidelines in the prompt'
        },
        {
          symptom: '`handoff_requested_at` set on release',
          cause: 'Copy-paste of `func.now()`',
          fix: '`None`: the thread is in no queue'
        },
        {
          symptom: 'Release with no message → 422',
          cause: 'Route used `AgentReplyRequest` (message required)',
          fix: '`ReleaseRequest` with `message: str | None`'
        },
        {
          symptom: 'Crash counter counted all history',
          cause: 'No `break` on a successful tool',
          fix: 'Stop at the first success or `human_agent` message'
        },
        {
          symptom: 'Router returned `None`',
          cause: '`else: "chat_node"` with no `return`',
          fix: 'Add `return`; Pylance flags it (`-> str`)'
        },
        {
          symptom: '`NameError` hiding in an except block',
          cause: 'Renamed `INFO_TEXT`, one use left',
          fix: 'Search the old name after every rename'
        },
        {
          symptom: 'Handoff reply in Devanagari to Roman Hindi',
          cause: 'The last instruction said only “language”',
          fix: '“same language **and script**”'
        },
        {
          symptom: 'Bot said “get_order tool se” to the customer',
          cause: 'Tool names added to the prompt',
          fix: 'Rule: never mention tool names to the customer'
        }
      ]
    },
    {
      type: 'spot',
      title: 'The handoff that blocks the human',
      code: 'stmt = (\n    update(Thread)\n    .where(Thread.id == thread_id, Thread.status != ThreadStatus.WAITING_FOR_HUMAN)\n    .values(status=ThreadStatus.WAITING_FOR_HUMAN, handoff_requested_at=func.now())\n)',
      answer:
        '**Block-list bug.** A thread in `human` status also passes `!= WAITING`, so if the LLM calls `request_human` while Priya is chatting, the thread goes back to the queue and Priya is kicked out. Use an allow-list: `status == BOT`.'
    },
    {
      type: 'spot',
      title: 'The honest emergency exit?',
      code: 'async def handoff_node(state, runtime):\n    response = await llm.ainvoke([..., SystemMessage("Say you connected them to a human")])\n    async with runtime.context.session_factory() as session:\n        await thread_repository.request_handoff(session, runtime.context.thread_id)\n    return {"messages": [response]}',
      answer:
        "**Wrong order.** Tools crashed 3 times, so the DB is probably down. `request_handoff` raises → 500, and even if it didn't, the customer was told “connected” before it was true. Flip first inside `try/except`; on failure send a fixed “technical trouble, try later” text."
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Testing an emergency path',
      text: 'To test “flip works but LLM fails”, fake the LLM so it raises. Turning off the internet also kills a remote DB, so you\'d test the wrong path. For the crash test we put `raise ConnectionError("fake db down")` at the top of `get_order`, and removed it after.'
    },
    {
      type: 'h2',
      text: 'Code'
    },
    {
      type: 'files',
      title: 'Status + migrations',
      paths: ['app/db/enums.py', 'app/db/models/thread.py']
    },
    {
      type: 'files',
      title: 'Handoff tool + safety net',
      paths: [
        'app/agents/support/tools/handoff.py',
        'app/agents/support/nodes/check_errors.py',
        'app/agents/support/graph.py',
        'app/agents/support/prompt.py'
      ]
    },
    {
      type: 'files',
      title: 'Queue, claim, reply, release, messages',
      paths: [
        'app/repositories/thread_repository.py',
        'app/services/thread_service.py',
        'app/services/chat_service.py',
        'app/schemas/thread.py',
        'app/api/routes/thread.py',
        'app/core/exceptions.py'
      ]
    },
    {
      type: 'h2',
      text: 'Open items for later'
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Not fixed yet, by choice',
      text: 'Whitespace-only messages pass `min_length` (`str_strip_whitespace`, M6) · the `agent` 403 is a soft guard until auth (M6) · `HUMAN_AGENT_NAME` lives in the service and is imported by the agent layer · trimming code is duplicated in `chat_node` and `handoff_node` · the handback note shows as `human_agent` in the dashboard (maybe a `system` role in M7).'
    }
  ]
}
