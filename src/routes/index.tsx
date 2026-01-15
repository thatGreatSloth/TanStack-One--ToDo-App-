import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { db } from '@/db'
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import {
  createIsomorphicFn,
  createServerFn,
  createServerOnlyFn,
  useServerFn,
} from '@tanstack/react-start'
import { todos } from '@/db/schema'
import { InferSelectModel } from 'drizzle-orm'
import { Button } from '@/components/ui/button'
import {
  Edit,
  EditIcon,
  ListTodoIcon,
  PlusIcon,
  Trash2Icon,
  TrashIcon,
} from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { cn } from '@/lib/utils'
import { ActionButton } from '@/components/ui/action-button'
import { z } from 'zod'
import { eq } from 'drizzle-orm'

type Todo = InferSelectModel<typeof todos>

//createServerOnlyFn() // Ensures this function only runs on the server. Runs on server and errors on client

// createServerFn() // Can run on both server and client, but runs on server when called from server-side code

//createClientOnlyFn() // Ensures this function only runs on the client and errors on the server

//createIsomorphicFn() // Can run on both server and client, runs in the environment it's called from

// createIsomorphicFn()
// .server(() => {
//   console.log('Running on the server')
// })
// .client(() => {
//   console.log('Running on the client')
// })

const serverFN = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Todo[]> => {
    //1. New query builder API
    //2. Returns an array of todos
    //3.Typesafe
    //4.support filter, relation, ordering
    return db.query.todos.findMany()
  },

  //1. class drizzle query builder API
  //2. more SQL like
  //3. also typesafe if table is typed
  //4. supports complex queries like joins, aggregations, advanced filters and SQL functions
  // return db.select().from(todos)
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
  loader: async () => {
    return serverFN()
  },
})

function App() {
  const todos = Route.useLoaderData()
  const completedCount = todos.filter((todo) => todo.isCompleted).length
  const totalCount = todos.length

  return (
    <div className="min-h-screen container space-y-8 ">
      <div className="flex justify-between items-center gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Todo List</h1>
          {totalCount > 0 && (
            <Badge variant="outline">
              {completedCount} of {totalCount} completed
            </Badge>
          )}
        </div>
        <div>
          <Button size="sm" asChild>
            <Link to="/todos/new">
              <PlusIcon /> Add Todo
            </Link>
          </Button>
        </div>
      </div>

      <TodoListTable todos={todos} />
    </div>
  )
}

const deleteFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    await db.delete(todos).where(eq(todos.id, data.id))

    return { error: false }
  })

  //todos returned from above loader is passed as props here
function TodoListTable({ todos }: { todos: Todo[] }) {
  

  //these hooks can only be called inside components
  const router = useRouter()

  //turn a server function into a client callable function
  //server code cannot run in browser
  //client cannot import server logic
  //but ui still needs to trigger server logic such as db operations
  //this hook creates a client callable version of the server function
  
  const deleteFnServer = useServerFn(deleteFn)

  if (todos.length === 0) {
    return (
      <Empty className="border border-dashed h-60">
        <EmptyHeader className="animate-in fade-in zoom-in-95">
          <EmptyMedia>
            <div className="flex flex-col items-center gap-2">
              <ListTodoIcon className="h-14 w-14" />
              <EmptyTitle className="text-xl font-semibold">
                No todos yet
              </EmptyTitle>
              <EmptyDescription className="text-muted-foreground text-lg">
                Add some todos to get started.
              </EmptyDescription>
            </div>
          </EmptyMedia>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link to="/todos/new">
              <PlusIcon /> Add Todo
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <Table>
      <TableHeader className="hover:bg-transparent">
        <TableRow>
          <TableHead></TableHead>
          <TableHead>Task</TableHead>
          <TableHead>Created On</TableHead>
          <TableHead>Status</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {todos.map((todo) => (
          <TableRow key={todo.id}>
            <TableCell
              className={cn(
                'font-medium',
                todo.isCompleted && 'text-muted-foreground line-through',
              )}
            >
              <Checkbox checked={todo.isCompleted} />
            </TableCell>
            <TableCell>{todo.title}</TableCell>
            <TableCell>
              {new Date(todo.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </TableCell>
            <TableCell>
              {todo.isCompleted ? (
                <Badge variant="default">Completed</Badge>
              ) : (
                <Badge variant="outline">Pending</Badge>
              )}
            </TableCell>
            <TableCell>
              <Button variant="ghost" size="icon-sm" asChild>
                {/**dont pass todo.id */}
                <Link to="/todos/$id/edit" params={{ id: todo.id }}>
                  <EditIcon />
                </Link>
              </Button>

              <ActionButton
                //REMEMBER THAT WE HAVE TO WAIT FOR THE PROMISE TO RESOLVE AKA INPUT, FUNCTION MUST NOT BE CALLED UPON RENDER BUT WHEN INPUT IS RECEIVED.
                action={async () => {
                  // 1️⃣ Call the server-side delete function
                  // This sends the todo.id to the server and waits for the response
                  const data = await deleteFnServer({
                    data: { id: todo.id },
                  })

                  // 2️⃣ Invalidate the router/cache AFTER the delete completes
                  // This forces the UI to re-fetch fresh data (e.g. updated todo list)
                  router.invalidate()

                  // 3️⃣ Return the result back to the ActionButton
                  // The button expects a Promise that resolves to:
                  // { error: boolean; message?: string }
                  return data
                }}
                variant="destructiveGhost"
                size="icon-sm"
                className="ml-2"
              >
                <Trash2Icon />
              </ActionButton>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
