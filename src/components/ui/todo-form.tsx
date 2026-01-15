'use client'

import { useRef, useState } from 'react'
import { Input } from './input'
import { Button } from './button'
import { LoadingSwap } from './loading-swap'
import { PlusIcon } from 'lucide-react'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { db } from '@/db'
import { redirect } from '@tanstack/react-router'
import { todos } from '@/db/schema'

import { eq } from 'drizzle-orm/sql/expressions/conditions'

const addTodo = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      title: z.string().min(1),

      // changed from name to title to match db schema
    }),
  )
  .handler(async ({ data }) => {
    //  await db.insert(todos).values({ title: data.name, isCompleted: false })

    await db.insert(todos).values({ ...data, isCompleted: false })
    //this gave an error because the inputValidator was expecting a "title" property, but the form was sending a "name" property

    throw redirect({ to: '/' })

    // throw redirect({ '/' }) -> this gives an error on the client side because redirecting from server function after a POST is not supported yet
  })

const updateTodo = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),

      // changed from name to title to match db schema
    }),
  )
  .handler(async ({ data }) => {
    //  await db.insert(todos).values({ title: data.name, isCompleted: false })

    await db
      .update(todos)
      .set({ title: data.title })
      .where(eq(todos.id, data.id))
    //this gave an error because the inputValidator was expecting a "title" property, but the form was sending a "name" property

    throw redirect({ to: '/' })

    // throw redirect({ '/' }) -> this gives an error on the client side because redirecting from server function after a POST is not supported yet
  })

export function TodoForm({
  todo,
}: {
  todo?: {
    id: string
    title: string
  }
}) {
  const nameRef = useRef<HTMLInputElement>(null)
  const [isLoading, setIsLoading] = useState(false)
  const addTodoFn = useServerFn(addTodo)
  const updateTodoFn = useServerFn(updateTodo)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const title = nameRef.current?.value

    if (!title) return
    setIsLoading(true)

    if (todo == null) {
      await addTodoFn({ data: { title } })
      console.log('Todo added:', title)
      setIsLoading(false)
    } else await updateTodoFn({ data: { id: todo.id, title } })
    console.log('Todo updated:', title)
    setIsLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        autoFocus
        ref={nameRef}
        placeholder="Enter your todo"
        className="flex-1"
        aria-label="Name"
        defaultValue={todo?.title}
      />

      <Button type="submit" disabled={isLoading}>
        <LoadingSwap isLoading={isLoading} className="flex gap-2 items-center">
          {todo == null ? (
            <>
              <PlusIcon /> Add
            </>
          ) : (
            'Update'
          )}
        </LoadingSwap>
      </Button>
    </form>
  )
}
