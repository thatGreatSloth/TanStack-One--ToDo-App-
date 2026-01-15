
import { pgTable, text, timestamp, boolean, uuid } from 'drizzle-orm/pg-core'

export const todos = pgTable('todos', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  isCompleted: boolean('is_completed').default(false).notNull(),
})


//drizzle has different dialets for different databases
//pg is for postgres
//gel to an open-source, graph-relational database that builds on PostgreSQL, blending relational structure with graph flexibility using objects, links, and a typed schema . I was importing boolean from gel
// import { boolean } from 'drizzle-orm/gel-core' is wrong for pg database.