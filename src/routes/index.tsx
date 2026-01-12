import { Badge } from '@/components/ui/badge'
import { db } from '@/db'
import { createFileRoute, Link } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { todos } from '@/db/schema'
import { InferSelectModel } from 'drizzle-orm'
import { Button } from '@/components/ui/button'
import { ListTodoIcon, PlusIcon } from 'lucide-react'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'

type Todo = InferSelectModel<typeof todos>



const serverFN = createServerFn({method: "GET"}).handler( async (): 

Promise<Todo[]> =>{
     
     //1. New query builder API
     //2. Returns an array of todos
     //3.Typesafe
     //4.support filter, relation, ordering
  return db.query.todos.findMany()}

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
  loader : async () => {
    return serverFN()
  }
})

function App() {
  const todos = Route.useLoaderData()
  const completedCount = todos.filter (todo => todo.isCompleted).length
  const totalCount = todos.length
  return (
    <div className='min-h-screen container space-y-8 '>
      <div className='flex justify-between items-center gap-4'>
        
        <div className='space-y-2'>
          <h1 className='text-4xl font-bold'>Todo List</h1>
          {totalCount > 0  && (
            <Badge variant="outline">

              {completedCount} of {totalCount} completed

            </Badge>
          )}
        </div>
        <div>
          <Button size="sm" asChild>
            <Link to="/todos/new">
            <PlusIcon/> Add Todo
            </Link>
          </Button>
        </div>

      </div>
      
      <TodoListTable todos={todos} />
    </div>
  )
}

function TodoListTable ({
  todos, } : {
  todos: Todo[]
 
  },) {

    if(todos.length === 0) {

        return <Empty className='border border-dashed h-60'>
          <EmptyHeader className='animate-in fade-in zoom-in-95'>
            <EmptyMedia>
              <div className='flex flex-col items-center gap-2'>
            <ListTodoIcon className='h-14 w-14'/>
            <EmptyTitle className='text-xl font-semibold'>No todos yet</EmptyTitle>
            <EmptyDescription className='text-muted-foreground text-lg'>Add some todos to get started.</EmptyDescription>
            </div>
             </EmptyMedia>
          </EmptyHeader>
         <EmptyContent>
           <Button asChild>
            <Link to="/todos/new">
            <PlusIcon/> Add Todo
            </Link>
          </Button>
         </EmptyContent>
        </Empty>
  }
}

  

