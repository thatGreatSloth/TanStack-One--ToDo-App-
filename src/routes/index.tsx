import { db } from '@/db'
import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

const serverFN = createServerFn({method: "GET"}).handler( async () =>{
  return db.query.todos.findMany()}
)

export const Route = createFileRoute('/')({
// Server-side render
// Loader runs on server ✅
// DB query works
// HTML is sent to browser
// Client hydration
// Loader runs again ❌
// Browser tries to execute pg, browsers can't run pg
// Buffer explodes
// Error shows in console
//client "silently" crashes 


              // component: App,
              // loader: () => {
              //   return db.query.todos.findMany()
              // },


  component: App,
  loader : async () => {
    return serverFN()
  }
})

function App() {
  const todos = Route.useLoaderData()
  return (
    <div>
      {todos.map((todo) => (
        <ul key={todo.id}>
          <li>{todo.title}</li>
          <li>{todos.length}</li>
        </ul>
      ))}
    </div>
  )
}
