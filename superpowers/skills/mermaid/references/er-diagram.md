# Entity-Relationship Diagram

## When to use

Data models, database schemas and model changes: entities, their fields and the relationships between them. Use it when a plan introduces or alters tables or models.

## Key syntax

- Declare the type: `erDiagram`.
- **Relationship line**: `ENTITY_A <cardinality>--<cardinality> ENTITY_B : label`. The label names the relationship (`allows`, `places`, `contains`).
- **Cardinality** is written on each end of the line:

  | Notation | Meaning |
  |---|---|
  | `\|o` / `o\|` | zero or one |
  | `\|\|` | exactly one |
  | `}o` / `o{` | zero or more |
  | `}\|` / `\|{` | one or more |

  A solid line (`--`) is an identifying relationship; a dashed line (`..`) is a non-identifying one.
- **Attributes** go in a block after the entity: `type name key "comment"`. Keys are `PK`, `FK`, `UK`, combined with a comma: `PK, FK`. Comments are double-quoted and cannot contain double quotes.
- **No `%%` comments.** The validator rejects them in an ER diagram.
- **Enums**: draw each enum as its own entity with no attribute block, and give it a label that holds the enum type and its values: `ORDER_STATUS["OrderStatus<pending|confirmed|cancelled>"]`. The id stays in UPPER_SNAKE after the enum type; the label is what the box shows. The field that uses the enum keeps the type `enum`, with the enum type as its comment (`enum status "OrderStatus"`), and `, nullable` after it when the field can be empty. The field's entity links to the enum entity with `}o--||` (`}o--o|` for a nullable field), labelled with the field name. Do not write one row per value: rows make the enum read as a table.

  ```
  ORDER }o--|| ORDER_STATUS : "status"
  ORDER_STATUS["OrderStatus<pending|confirmed|cancelled>"]
  ORDER {
      enum status "OrderStatus"
  }
  ```

## Worked example

```mermaid
erDiagram
    USER ||--o{ ENROLLMENT : has
    COURSE ||--o{ ENROLLMENT : "is taken in"
    COURSE ||--o{ PREREQUISITE : requires

    USER {
        uuid id PK
        string email UK
        string name
    }
    COURSE {
        uuid id PK
        string title
        bool published
    }
    ENROLLMENT {
        uuid id PK
        uuid user_id FK
        uuid course_id FK
        timestamp enrolled_at
    }
    PREREQUISITE {
        uuid course_id PK, FK
        uuid requires_course_id PK, FK
    }
```

## Styling guidance

- **Check every cardinality.** `USER ||--o{ ENROLLMENT` reads "one user has zero or more enrollments". Read each line aloud to check it.
- **Mark keys** (`PK`, `FK`, `UK`) on attributes. They show the schema's integrity rules and the join paths.
- **Draw junction tables as entities** (like `ENROLLMENT` and `PREREQUISITE`) instead of a direct many-to-many line, the way the schema is built.
- **List only the keys and the fields the plan touches**, not every column.
- **Use the relationship label for the verb** (`requires`, `has`); quote it if it contains spaces. A link to an enum entity takes the field name as its label instead.
