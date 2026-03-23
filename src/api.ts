const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

type TaskDto = {
  id?: number
  title: string
  description?: string
  day: string
  status: string
  priority: string
  assignedBy?: string
  inProgressReason?: string
  finishType?: 'temporary' | 'permanent'
}

export async function fetchTasks(): Promise<TaskDto[]> {
  const res = await fetch(`${API_BASE}/tasks`)
  if (!res.ok) throw new Error('Failed to fetch tasks')
  const data = await res.json()
  return data.data
}

export async function createTask(task: TaskDto): Promise<TaskDto> {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  })
  if (!res.ok) throw new Error('Failed to create task')
  const data = await res.json()
  return data.data
}

export async function updateTask(id: number, task: TaskDto): Promise<TaskDto> {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  })
  if (!res.ok) throw new Error('Failed to update task')
  const data = await res.json()
  return data.data
}

export async function deleteTask(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'DELETE',
  })
  if (!res.ok && res.status !== 204) throw new Error('Failed to delete task')
}
