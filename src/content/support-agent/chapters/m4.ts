import type { ChapterContent } from '@/content/types'

export const m4: ChapterContent = {
  id: 'm4',
  title: 'Refunds with human approval',
  summary:
    'Customer refund **maangta** hai, manager **decide** karta hai. Beech mein refund graph `interrupt` pe ⏸️ ruk ke Postgres mein baith jaata hai, ghanton ya dinon tak, jab tak manager button na dabaaye. 🖋️',
  blocks: [
    {
      type: 'h2',
      text: 'Design: two graphs, two threads'
    },
    {
      type: 'diagram',
      text: 'CHAT GRAPH (customer\'s thread)                 REFUND GRAPH (thread "refund-7")\n──────────────────────────────                 ────────────────────────────────\nrequest_refund tool\n  1. eligibility check (pure function)\n  2. INSERT refund #7, status = pending\n  3. start refund graph  ───────────────────▶  await_review:  interrupt(...)   [paused]\n  4. return "submitted", chat keeps working          … hours / days …\n                         support person  ───▶  Command(resume={"approved": True})   [resumes]\n                                               apply_decision: UPDATE refund #7\n                                               END'
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'Why separate?',
      text: "If `interrupt()` lived in the chat graph, the customer's whole conversation would freeze until a human decides, possibly for days."
    },
    {
      type: 'h2',
      text: 'Step 1 · refunds table'
    },
    {
      type: 'table',
      head: ['Column', 'Notes'],
      rows: [
        ['`order_item_id`', 'Refund **per item** (return the Airdopes, keep the charger). FK RESTRICT, indexed.'],
        ['`quantity`, `amount_paise`', 'Both CHECK > 0. Amount computed in code.'],
        ['`status`', '`pending` → `approved` | `rejected`'],
        [
          '`reviewed_by`, `reviewed_at`, `review_note`',
          'Empty while pending. CHECK: approved/rejected ⇒ reviewer fields set.'
        ],
        ['no `customer_id`', 'Reachable via item → order → customer. One source of truth.']
      ]
    },
    {
      type: 'callout',
      tone: 'bug',
      title: 'Bugs while building it',
      text: "Reviewer columns were NOT NULL (no pending refund possible) · CHECK had placeholder `('', '')` · seed TRUNCATE failed until `refunds` was added · file deleted before downgrade → `stamp --purge`."
    },
    {
      type: 'files',
      title: 'Code',
      paths: ['app/db/models/refund.py', 'migrations/versions/382162b4c89a_create_refunds_table.py']
    },
    {
      type: 'h2',
      text: 'Step 2 · eligibility as a pure function'
    },
    {
      type: 'table',
      head: ['#', 'Rule', 'Reason code'],
      rows: [
        ['1', 'order status is `delivered`', '`order_not_delivered`'],
        ['2', '`delivered_at` exists', '`delivered_date_missing`'],
        ['3', '`now ≤ delivered_at + RETURN_WINDOW_DAYS`', '`refund_window_expired`'],
        ['4', 'requested quantity ≥ 1', '`invalid_quantity`'],
        ['5', 'remaining = bought − (pending + approved) > 0', '`already_requested`'],
        ['6', 'requested ≤ remaining', '`refund_quantity_exceeded`']
      ]
    },
    {
      type: 'list',
      items: [
        '**Code decides, the LLM explains.** The function returns a reason code; the LLM writes the friendly sentence.',
        '**`now` is an argument:** time is an input, so tests give the same answer forever.',
        '**One policy constant**, `RETURN_WINDOW_DAYS`, shared by the seed and the policy.'
      ]
    },
    {
      type: 'files',
      title: '',
      paths: ['app/services/refund_policy.py']
    },
    {
      type: 'h2',
      text: 'Tests'
    },
    {
      type: 'list',
      items: [
        'A test is **set up → call → assert**. Each one changes **one thing** from a valid default.',
        'Names read like sentences: `test_exactly_five_days_is_still_allowed`.',
        'Run with `uv run pytest -v`. Try changing `>` to `>=` and watch the boundary test fail.'
      ]
    },
    {
      type: 'snippet',
      lang: 'toml',
      title: 'pyproject.toml',
      code: '[tool.pytest.ini_options]\npythonpath = ["."]\ntestpaths = ["tests"]'
    },
    {
      type: 'files',
      title: '',
      paths: ['tests/test_refund_policy.py']
    },
    {
      type: 'h2',
      text: 'interrupt and Command, from scratch'
    },
    {
      type: 'p',
      text: 'Re-learned properly this time with `playground/interrupt_demo.py`: Rohan asks Mom if he can drive the car.'
    },
    {
      type: 'table',
      head: ['Piece', 'What it does'],
      rows: [
        [
          '`interrupt(value)`',
          '**Pauses** the graph inside a node, saves everything to the checkpointer, and returns `value` to the caller under `__interrupt__`.'
        ],
        ['`Command(resume=x)`', 'Continues the paused graph. Inside the node, `interrupt(...)` now **returns `x`**.'],
        ['`thread_id`', 'The address of the paused run. Resume must use the **same** one.'],
        ['checkpointer', 'Where the pause lives. `InMemorySaver` dies on restart; the Postgres saver survives it.']
      ]
    },
    {
      type: 'story',
      icon: '🚗',
      title: 'Rohan asks Mom',
      lines: [
        ['Rohan', 'Mom, can I drive the car?  *(`interrupt("Mom, can I drive car?")`)*'],
        ['Graph', '⏸️ Paused. Everything saved in the diary under thread `rohan`.'],
        ['Mom', 'No! You are not adult yet.  *(`Command(resume="No! ...")`)*'],
        ['Graph', "▶️ `interrupt()` now returns Mom's answer, and `done` prints it."]
      ],
      moral:
        "`interrupt` asks and pauses; `Command(resume=...)` answers. Same `thread_id`, or Mom's answer goes to the wrong house."
    },
    {
      type: 'story',
      icon: '🧾',
      title: 'Raju reads the register twice',
      lines: [
        ['Customer', 'Raju bhai, refund chahiye!'],
        ['Raju', 'Register check kiya ✅ … ab manager se poochta hoon.  *(interrupt ⏸️)*'],
        ['Manager', 'Approve kar do.  *(Command(resume))*'],
        ['Raju', 'Theek hai … register **phir se top se** padhta hoon.  *(the node re-runs from the top)*']
      ],
      moral:
        'Reading twice is fine. Writing twice is a double refund 💸. Only safe, repeatable work before `interrupt()`; writes go after it or in the next node.'
    },
    {
      type: 'callout',
      tone: 'bug',
      title: 'The sohan experiment',
      text: "Resuming with a **different** `thread_id` doesn't error politely: LangGraph starts a fresh run with empty state, and the node crashed with `KeyError: 'action'`. Wrong address = no parcel."
    },
    {
      type: 'files',
      title: '',
      paths: ['playground/interrupt_demo.py']
    },
    {
      type: 'h2',
      text: 'Step 3 · the refund graph'
    },
    {
      type: 'diagram',
      text: 'START → await_decision → apply_decision → END\n           │                  │\n           interrupt({...})   refund_repository.apply_decision(...)\n           returns decision   returns {"applied": True / False}'
    },
    {
      type: 'list',
      items: [
        '**`await_decision`** only calls `interrupt({"refund_id": ...})` and returns `{"decision": ...}`. No DB work.',
        '**`apply_decision`** opens a session from `runtime.context.session_factory` and calls the repository.',
        "**`applied` is a carrier.** A node can only report to the outside world through state. Without it, the API can't tell “my stamp landed” from “someone else decided first”.",
        '**Import the module, not the function:** the node and the repository function are both called `apply_decision`. `from app.repositories import refund_repository` avoids the node calling itself.',
        'Nodes live in `refund/nodes/`, the same layout as `support/`. One file per node, file name = function name.'
      ]
    },
    {
      type: 'story',
      icon: '⚖️',
      title: 'Asha vs Vikram',
      lines: [
        ['Asha', "Approve!  → `UPDATE ... WHERE id = 3 AND status = 'pending'`  → 1 row changed → **True** ✅"],
        ['Vikram', 'Reject! (one second later)  → same UPDATE  → status is no longer pending → 0 rows → **False** 🛡️'],
        ['Postgres', "I'm the referee. The check and the write are one statement, so nobody can sneak in between."]
      ],
      moral: 'Put the condition inside the UPDATE and check `rowcount == 1`. No read-then-write race.'
    },
    {
      type: 'story',
      icon: '📝',
      title: 'The parchi with no box',
      lines: [
        ['Counter (API)', 'Worker bhai, refund 5 approve karo.'],
        ['Worker (graph)', 'Register dekha … Vikram pehle hi reject kar chuka hai. Maine kuch nahi badla.'],
        ['Counter (API)', '*(reads a parchi with no "did it work?" box)*  Asha ko bol deta hoon: Approved ✅ 🤦']
      ],
      moral:
        'Add the box: `applied: bool | None` in state. Nodes can only report through state, and the API needs it to answer 409 instead of lying.'
    },
    {
      type: 'files',
      title: 'Refund graph',
      paths: [
        'app/agents/refund/state.py',
        'app/agents/refund/context.py',
        'app/agents/refund/graph.py',
        'app/agents/refund/nodes/await_decision.py',
        'app/agents/refund/nodes/apply_decision.py'
      ]
    },
    {
      type: 'files',
      title: 'Refund repository',
      paths: ['app/repositories/refund_repository.py']
    },
    {
      type: 'h2',
      text: 'Step 4 · the request_refund tool'
    },
    {
      type: 'diagram',
      text: 'request_refund(order_item_id, quantity, reason)\n  1. get_order_item_for_refund     → None?  {"error": "order_item_not_found"}\n  2. get_requested_quantity        (pending + approved only, rejected can try again)\n  3. validate_refund_request       → reason code?  {"error": ...}\n  4. amount_paise = quantity × unit_price_paise      (code does the math)\n  5. create_refund                 → pending row, gets an id\n  6. refund_graph.ainvoke(..., thread "refund-<id>")  → parks at interrupt ⏸️\n  7. return {"status": "submitted", "refund_id", "amount_paise"}'
    },
    {
      type: 'list',
      items: [
        '**Ids, not names.** The LLM picks `order_item_id` from what `get_order` showed it. “boat earbuds” would never match by name.',
        '**A tool gets the context of the graph that runs it.** `request_refund` runs in the chat graph, so it gets `AgentContext`.',
        '**Connecting graphs = starting one, not merging.** The tool starts the refund graph and goes back to the customer; the chat never waits.',
        '`refund_graph` travels like `session_factory`: lifespan → `app.state` → dependency → route → `chat_service` → `AgentContext`.',
        "**Same Postgres checkpointer** for both graphs, so a parked refund survives restarts and the manager's API reads the same diary.",
        '**Context is never saved.** The `RefundContext` given at start is gone by tomorrow; the resume must pass its own.'
      ]
    },
    {
      type: 'story',
      icon: '🎒',
      title: "Pappu and the manager's tray",
      lines: [
        ['Customer', 'Bhaiya, earphones kharab hain, refund chahiye.'],
        ['Pappu (tool)', 'Register check ✅, form bhar diya (pending row #7) ✅ … aur form **jeb mein** rakh liya. 🤦'],
        ['Manager', 'Meri tray (paused refund graph) to khaali hai. Kisko refund chahiye?'],
        [
          'Owner (lifespan)',
          'Pappu, yeh lo thaila (`AgentContext`): DB ki chaabi (`session_factory`) aur manager ki tray (`refund_graph`).'
        ],
        [
          'Pappu (tool)',
          'Form tray mein daala (`refund_graph.ainvoke` on `refund-7`) ⏸️ … customer ko bola: submitted! ☕'
        ]
      ],
      moral:
        'The tool starts the refund graph and walks away. Everything it needs comes in its context bag, one shared DB key, never a global.'
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Known gap, by choice',
      text: '`create_refund` commits **before** the graph starts. If `ainvoke` fails, you get a pending row with no paused graph to resume.'
    },
    {
      type: 'files',
      title: 'Tool',
      paths: ['app/agents/support/tools/refund.py', 'app/agents/support/context.py']
    },
    {
      type: 'h2',
      text: "Step 5 · the manager's API"
    },
    {
      type: 'table',
      head: ['Endpoint', 'What it does'],
      rows: [
        [
          '`GET /api/refund?status=pending`',
          'The tray. Pagination, search on reason, oldest first (`created_at`) so the longest wait comes first.'
        ],
        [
          '`POST /api/refund/{id}/decision`',
          '404 if missing → 409 if not pending → resume `refund-<id>` → 409 if `applied` is False → refresh and return.'
        ]
      ]
    },
    {
      type: 'list',
      items: [
        '`status=banana` returns **422** before your code runs, because the param is typed `RefundStatus`.',
        '**409 Conflict:** the request is fine, but the resource already changed. 400 would mean the request itself is wrong.',
        '`session.refresh(refund)` after resume: the row was changed in **another** session, so the object in memory still said pending.',
        'API limits must match DB limits (`reviewer` max 100 = `String(100)`), so bad input gets a 422, not a 500.'
      ]
    },
    {
      type: 'files',
      title: 'API',
      paths: [
        'app/schemas/refund.py',
        'app/services/refund_service.py',
        'app/api/routes/refund.py',
        'app/core/exceptions.py'
      ]
    },
    {
      type: 'h2',
      text: 'Bugs we caught in M4'
    },
    {
      type: 'detective',
      cases: [
        {
          symptom: 'Playground left 3 approved refunds for an item bought once',
          cause: 'Test data written to the real DB',
          fix: 'Re-seed, or test inside a transaction and roll back'
        },
        {
          symptom: '`updated_at` equal to `created_at` after a decision',
          cause: "UPDATE didn't set it",
          fix: '`updated_at=func.now()`'
        },
        {
          symptom: '`NotNullViolation` on `amount_paise`',
          cause: '`create_refund` had no amount',
          fix: 'Pass `amount_paise`; the NOT NULL guard caught it'
        },
        {
          symptom: 'Return hint said `OrderItem`',
          cause: 'Selecting columns returns a `Row`',
          fix: '`-> Row | None`'
        },
        {
          symptom: 'Tool crashed on a missing item',
          cause: 'No `None` check before `item.status`',
          fix: 'Return `order_item_not_found` first'
        },
        {
          symptom: 'Tool returned `null`',
          cause: 'No `return` at the end',
          fix: 'Return the submitted dict'
        },
        {
          symptom: 'Empty docstring',
          cause: 'Forgot the LLM reads it',
          fix: 'When, `get_order` first, manager reviews, paise'
        },
        {
          symptom: '`TypeError: missing refund_graph`',
          cause: 'Field added to `AgentContext` before anyone passed it',
          fix: 'Wire it through lifespan → route → service (fail loudly, good)'
        },
        {
          symptom: '`Field(min_length=1)` did nothing',
          cause: "Schema didn't inherit `BaseModel`",
          fix: '`class RefundDecisionRequest(BaseModel)`'
        },
        {
          symptom: 'Reply mixed Roman and Devanagari',
          cause: "Prompt didn't fix the script",
          fix: "“Reply in the customer's language and script”"
        }
      ]
    },
    {
      type: 'spot',
      title: 'The eager waiting room',
      code: 'async def await_decision(state, runtime):\n    async with runtime.context.session_factory() as session:\n        await refund_repository.create_refund(session, ...)\n    decision = interrupt({"refund_id": state["refund_id"]})\n    return {"decision": decision}',
      answer:
        'On resume the node **re-runs from the top**, so `create_refund` runs again: **two refund rows** for one request 💸. Only safe, repeatable work before `interrupt()`. Writes go in another node.'
    },
    {
      type: 'spot',
      title: 'The decision schema',
      code: 'class RefundDecisionRequest:\n    approved: bool\n    reviewer: str = Field(min_length=1, max_length=200)\n    note: str | None = Field(min_length=1, max_length=500)',
      answer:
        "**Three bugs.** 1) No `BaseModel`, so `Field` does nothing. 2) `max_length=200` but the column is `String(100)`, so a long name gives a 500. 3) `note` has no default, so it's required. Use `Field(None, max_length=500)`."
    },
    {
      type: 'story',
      icon: '👻',
      title: 'The ghost of refund 9 (dev only, left as is)',
      lines: [
        ['Seed', '`TRUNCATE refunds RESTART IDENTITY` … sab saaf, ids phir se 1 se! 🧹'],
        ['Checkpoints', 'Main to kisi ne saaf hi nahi kiya. `refund-9` ka purana diary page abhi bhi paused hai. 👻'],
        ['New refund 9', 'Mera thread `refund-9` … arre, yahan to pehle se kisi aur ki history hai! 😱']
      ],
      moral:
        'If a new refund acts strangely after a re-seed, delete the `refund-%` rows from `checkpoint_writes`, `checkpoint_blobs` and `checkpoints`.'
    },
    {
      type: 'h2',
      text: "Reading LangGraph's diary"
    },
    {
      type: 'list',
      items: [
        'Each row in `checkpoints` is one step (`step` -1, 0, 1, 2 …), chained by `parent_checkpoint_id`.',
        'The messages are msgpack binary in `checkpoint_blobs` / `checkpoint_writes`. Use `aget_tuple` (or `graph.aget_state`) to read them.',
        "Debug trick only: `encode(blob, 'escape') LIKE '%order_item_id%'` finds plain strings inside the binary."
      ]
    },
    {
      type: 'snippet',
      lang: 'python',
      title: 'playground/show_checkpoint.py (debug helper)',
      code: 'async with AsyncPostgresSaver.from_conn_string(url) as saver:\n    t = await saver.aget_tuple({"configurable": {"thread_id": thread_id}})\n    for m in t.checkpoint["channel_values"]["messages"]:\n        if isinstance(m, ToolMessage):\n            print(f"[{m.name}] {m.content}")'
    }
  ]
}
