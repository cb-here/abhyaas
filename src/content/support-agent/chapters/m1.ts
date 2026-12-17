import type { ChapterContent } from '@/content/types'

export const m1: ChapterContent = {
  id: 'm1',
  title: 'Shop database',
  summary:
    'Dukaan ka **register** bana: customers, products, orders, items. Paisa **paise** mein, rules **DB ke andar**, aur ek seed jo har baar bilkul same dukaan bana de.',
  blocks: [
    {
      type: 'story',
      icon: '🧮',
      title: 'The ₹0.30000000000000004 refund',
      lines: [
        ['Customer', '₹0.10 aur ₹0.20 ka refund do.'],
        ['Python float', '`0.1 + 0.2` = `0.30000000000000004` 🤓'],
        ['Accountant', 'Yeh last mein **4** kahan se aaya?? Audit mein phansaoge kya? 😱'],
        ['Integer paise', '`10 + 20 = 30`. Done. No drama. 😎']
      ],
      moral: "Money is stored as integer **paise** (`rupees(1999)` → `199900`). Floats can't store decimals exactly."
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
          'Money as integer **paise**: `rupees(1999)` → `199900`',
          "Floats can't store decimals exactly: `0.1 + 0.2 = 0.30000000000000004`."
        ],
        [
          '`order_items.unit_price_paise` = price **at purchase**',
          "Prices change. Refunds use what the customer paid (₹1,999), not today's ₹1,499."
        ],
        [
          'StrEnum via `str_enum()`',
          "`values_callable` stores `'placed'` not `'PLACED'`; `create_constraint=True` adds a DB CHECK."
        ],
        ['CHECK constraints', 'The database is the final guard, e.g. delivered ⇒ `delivered_at` not NULL.'],
        ['`ondelete=RESTRICT`', 'Money history is never deleted. Hide products with `status=inactive`.'],
        ['No `total_paise` column', 'Total = Σ quantity × unit price. A stored copy can drift.'],
        ['Alembic `include_name` filter', "Alembic must never touch LangGraph's `checkpoint*` tables."],
        ['Window counts from `delivered_at`', 'Counting from the order date could close it before the parcel arrives.']
      ]
    },
    {
      type: 'h2',
      text: 'Lessons learned the hard way'
    },
    {
      type: 'story',
      icon: '🤥',
      title: 'The migration that lied',
      lines: [
        ['You', 'CHECK constraint badla, `alembic revision --autogenerate` chalaya.'],
        ['Alembic', 'Migration ready! ✅  *(inside: just `pass`)*'],
        ['You', '`alembic upgrade head`'],
        ['Alembic', 'Upgrade successful! ✅✅'],
        ['Postgres', 'Kaunsa upgrade? Maine to kuch nahi badla. 🤷']
      ],
      moral:
        "Autogenerate can't see changes *inside* a CHECK's text. **Always read the migration, then verify the real DB.** Logs can lie."
    },
    {
      type: 'list',
      items: [
        '**Redo order:** `alembic downgrade -1` first, *then* delete the file. Delete first and Alembic loses its map.',
        "`alembic stamp <rev>` moves the version pointer **without running code**. Add `--purge` when the current revision's file is missing.",
        "You may rewrite a migration only while it's **private** (uncommitted, unshared). Otherwise write a new one.",
        'Changing a CHECK = `op.drop_constraint` + `op.create_check_constraint`, written by hand.',
        'Seed is **idempotent** (wipe + insert in one transaction), guarded by `APP_ENV=dev`, dates **relative to now**, TRUNCATE **without CASCADE** so new tables fail loudly.'
      ]
    },
    {
      type: 'h2',
      text: 'Seed scenarios'
    },
    {
      type: 'table',
      head: ['#', 'Items', 'State', 'What it tests'],
      rows: [
        [
          '1',
          'Airdopes at **₹1,999** (now ₹1,499) + charger',
          'delivered 2 days ago',
          'refund inside window, old price'
        ],
        ['2', 'Galaxy phone', 'delivered 240 days ago', 'refund refused'],
        ['3', 'Fitness band', 'delivered 5 days − 1 hour', 'edge of the window'],
        ['4', 'Laptop', 'shipped 2 days ago', '“where is my order?”'],
        ['5', 'Charger ×2', 'placed today', 'can still cancel'],
        ['6', 'Wired earphones (discontinued)', 'delivered 60 days ago', 'discontinued product'],
        ['7', 'Fitness band', 'cancelled', 'no refund on cancelled']
      ]
    },
    {
      type: 'h2',
      text: 'Code'
    },
    {
      type: 'files',
      title: 'Base, enums, policy',
      paths: ['app/db/base.py', 'app/db/enums.py', 'app/db/types.py', 'app/core/policy.py']
    },
    {
      type: 'files',
      title: 'Models',
      paths: [
        'app/db/models/customer.py',
        'app/db/models/product.py',
        'app/db/models/order.py',
        'app/db/models/order_item.py',
        'app/db/models/__init__.py'
      ]
    },
    {
      type: 'files',
      title: 'Alembic',
      paths: ['migrations/env.py', 'migrations/versions/6463d655fa7b_require_shipped_timestamp_for_delivered_.py']
    },
    {
      type: 'p',
      text: '`app/db/seed.py` is left out on purpose: it has real contact details, and this site can be public. Read it in the repo.'
    }
  ]
}
