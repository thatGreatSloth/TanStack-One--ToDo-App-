import { db } from '@/db'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: App,
  loader: () => {
    return db.query.todos.findMany()
  },
})

function App() {
  const todos = Route.useLoaderData()
  return (
    <div>
      {todos.map((todo) => (
        <ul key={todo.id}>
          <li>{todo.title}</li>
        </ul>
      ))}
    </div>
  )
}
