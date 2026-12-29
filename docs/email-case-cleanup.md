# Mixed case email rows

New rows store the email trimmed and lower cased. Rows written earlier may still be mixed case,
and one address may own several of them. The application works without touching them:

| Sign in with | Account reached |
| --- | --- |
| GitHub, already linked | the linked row |
| Magic link | the lower case row; without one, the verified row first, then the oldest |

Two consequences for existing data:

- When an address has several rows, magic link reaches only one. The others stay reachable
  through a linked GitHub account or a still valid session.
- A GitHub user whose email matches an existing row that is not linked to GitHub now gets
  `OAuthAccountNotLinked` instead of a second account. They can sign in with a magic link.

Take a database backup before changing anything.

## 1. Report (read only)

```sql
WITH "rows" AS (
  SELECT u.*, lower(btrim(u."email")) AS "address",
         count(*) OVER (PARTITION BY lower(btrim(u."email"))) AS "copies"
  FROM "User" u
)
SELECT r."address", r."copies", r."id", r."email", r."emailVerified", r."createdAt",
       (SELECT string_agg(a."provider", ',') FROM "Account" a WHERE a."userId" = r."id") AS "providers",
       s."status" AS "subscription", s."stripeCustomerId"
FROM "rows" r
LEFT JOIN "Subscription" s ON s."userId" = r."id"
WHERE r."copies" > 1 OR r."email" <> r."address"
ORDER BY r."copies" DESC, r."address", r."createdAt";
```

## 2. Lower case the rows that have no duplicate

Nothing is deleted or merged. Compare the row count with the report before committing.

```sql
BEGIN;

UPDATE "User" u
SET "email" = lower(btrim(u."email"))
WHERE u."email" <> lower(btrim(u."email"))
  AND NOT EXISTS (
    SELECT 1 FROM "User" o
    WHERE o."id" <> u."id" AND lower(btrim(o."email")) = lower(btrim(u."email"))
  );

-- COMMIT;  or  ROLLBACK;
```

## 3. Duplicates (`copies > 1`)

> **Warning: deleting a `User` row cascades.** Its `Account`, `Session` and `Subscription` rows are
> deleted with it: the linked GitHub login and the record of the subscription are gone, while
> Stripe keeps billing. Move what you need to the row you keep first. As long as the other row
> exists, its sessions stay valid until they expire.

Decide per address; there is no safe automatic rule. Keep the row that holds the subscription
and the data the person actually uses. Linked GitHub accounts can be moved to it by updating
`Account."userId"`. Moving a `Subscription` needs a check in Stripe as well, because an active
subscription on two rows means the customer may be billed twice.
