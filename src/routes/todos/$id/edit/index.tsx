import { TodoForm } from '@/components/ui/todo-form'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'
import { createServerFn } from '@tanstack/react-start'
import { db } from '@/db'
import { todos } from '@/db/schema'
import { eq } from 'drizzle-orm/sql/expressions/conditions'

const loaderFn =  createServerFn({ method: 'GET'}).inputValidator((data: {id: string}) => data).handler(
    async (
        { data}
    ) => {
const todo = await db.query.todos.findFirst({
    where: eq(todos.id, data.id)
})

if(todo == null) {
    throw new Error('Todo not found')
}

return todo
    }
)

export const Route = createFileRoute('/todos/$id/edit/')({
  component: RouteComponent,
  loader: async ({ params }) => {
    return await loaderFn({ data: { id: params.id } })
  }
})

function RouteComponent() {
    const todo = Route.useLoaderData()
  return (
    <div className="container space-y-2">
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
      >
        <Link to="/">
          <ArrowLeftIcon /> Todo List
        </Link>
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Edit Todo - {todo.title}</CardTitle>
          <CardDescription>
            Edit the details of your task
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TodoForm todo={todo} />
        </CardContent>
      </Card>
    </div>
  )
}