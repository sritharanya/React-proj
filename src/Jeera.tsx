import { useEffect, useMemo, useState } from 'react'
import { fetchTasks, createTask, updateTask, deleteTask } from './api'

export type TaskStatus = 'todo' | 'in-progress' | 'done'

export type TaskPriority = 'low' | 'medium' | 'high'

export type Task = {
  id: number
  title: string
  description: string
  day: string
  status: TaskStatus
  priority: TaskPriority
  assignedBy: string
  inProgressReason?: string
  finishType?: 'temporary' | 'permanent'
}

const statusLabels: Record<TaskStatus, string> = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done',
}

function getToday() {
  return new Date().toISOString().slice(0, 10)
}

function glassCardStyle(): React.CSSProperties {
  return {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.28), rgba(215,225,255,0.18))',
    border: '1px solid rgba(237, 246, 255, 0.65)',
    borderRadius: 16,
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    boxShadow: '0 12px 25px rgba(30, 58, 138, 0.22)',
    padding: 16,
    marginBottom: 14,
  }
}

function Jeera() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [day, setDay] = useState(getToday())
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [assignedBy, setAssignedBy] = useState('')
  const [inProgressReason, setInProgressReason] = useState('')
  const [finishType, setFinishType] = useState<'temporary' | 'permanent'>('permanent')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [apiStatus, setApiStatus] = useState<string>('Loading...')

  useEffect(() => {
    async function loadTasks() {
      try {
        const tasksFromServer = await fetchTasks()
        setTasks(tasksFromServer as Task[])
        setApiStatus(`Loaded ${tasksFromServer.length} tasks from API`)
      } catch (err) {
        console.warn('Task API load failed, falling back to localStorage', err)
        setApiStatus('API failed, using localStorage')
        const raw = localStorage.getItem('jeera-tasks')
        if (raw) {
          try {
            setTasks(JSON.parse(raw))
          } catch {
            // ignore
          }
        }
      }
    }

    const formRaw = localStorage.getItem('jeera-form')
    if (formRaw) {
      try {
        const form = JSON.parse(formRaw)
        setTitle(form.title || '')
        setDescription(form.description || '')
        setDay(form.day || getToday())
        setStatus(form.status || 'todo')
        setPriority(form.priority || 'medium')
        setAssignedBy(form.assignedBy || '')
        setInProgressReason(form.inProgressReason || '')
        setFinishType(form.finishType || 'permanent')
        setEditingId(form.editingId || null)
      } catch {
        // ignore
      }
    }

    void loadTasks()
  }, [])

  useEffect(() => {
    localStorage.setItem('jeera-tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    const form = {
      title,
      description,
      day,
      status,
      priority,
      assignedBy,
      inProgressReason,
      finishType,
      editingId
    }
    localStorage.setItem('jeera-form', JSON.stringify(form))
  }, [title, description, day, status, assignedBy, inProgressReason, finishType, editingId])

  const tasksByStatus = useMemo(() => {
    return tasks.reduce<Record<TaskStatus, Task[]>>(
      (acc, task) => {
        acc[task.status].push(task)
        return acc
      },
      { todo: [], 'in-progress': [], done: [] }
    )
  }, [tasks])

  const clearForm = () => {
    setTitle('')
    setDescription('')
    setDay(getToday())
    setStatus('todo')
    setPriority('medium')
    setAssignedBy('')
    setInProgressReason('')
    setFinishType('permanent')
    setEditingId(null)
  }

  const addOrUpdateTask = async () => {
    if (!title.trim()) return

    const base: Task = {
      id: editingId ?? Date.now(),
      title: title.trim(),
      description: description.trim(),
      day,
      status,
      priority,
      assignedBy: assignedBy.trim(),
      inProgressReason: status === 'in-progress' ? inProgressReason.trim() : undefined,
      finishType: status === 'done' ? finishType : undefined,
    }

    try {
      if (editingId) {
        const updated = (await updateTask(editingId, {
          title: base.title,
          description: base.description,
          day: base.day,
          status: base.status,
          priority: base.priority,
          assignedBy: base.assignedBy,
          inProgressReason: base.inProgressReason,
          finishType: base.finishType,
        })) as Task
        setTasks((current) => current.map((task) => (task.id === editingId ? updated : task)))
      } else {
        const created = (await createTask({
          title: base.title,
          description: base.description,
          day: base.day,
          status: base.status,
          priority: base.priority,
          assignedBy: base.assignedBy,
          inProgressReason: base.inProgressReason,
          finishType: base.finishType,
        })) as Task
        setTasks((current) => [created, ...current])
      }
    } catch (error) {
      console.warn('Failed to sync task to API, using local state only', error)
      if (editingId) {
        setTasks((current) => current.map((task) => (task.id === editingId ? base : task)))
      } else {
        setTasks((current) => [base, ...current])
      }
    }

    clearForm()
  }

  const startEdit = (task: Task) => {
    setEditingId(task.id)
    setTitle(task.title)
    setDescription(task.description)
    setDay(task.day)
    setStatus(task.status)
    setPriority(task.priority)
    setAssignedBy(task.assignedBy)
    setInProgressReason(task.inProgressReason ?? '')
    setFinishType(task.finishType ?? 'permanent')
  }

  const removeTask = async (id: number) => {
    try {
      await deleteTask(id)
      setTasks((current) => current.filter((task) => task.id !== id))
      if (editingId === id) clearForm()
    } catch (error) {
      console.warn('Failed to delete task via API, deleting local only', error)
      setTasks((current) => current.filter((task) => task.id !== id))
      if (editingId === id) clearForm()
    }
  }

  const statusSection = (status: TaskStatus) => {
    return (
      <section style={{ flex: 1, padding: 12 }}>
        <h2 style={{ marginBottom: 12 }}>{statusLabels[status]}</h2>
        {tasksByStatus[status].length === 0 ? (
          <p style={{ opacity: 0.7 }}>No tasks yet.</p>
        ) : (
          tasksByStatus[status]
            .sort((a, b) => {
              const priorityOrder = { high: 3, medium: 2, low: 1 }
              return priorityOrder[b.priority] - priorityOrder[a.priority]
            })
            .map((task) => (
              <div key={task.id} style={glassCardStyle()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <strong>{task.title}</strong>
                    <div style={{ fontSize: 12, opacity: 0.8 }}>{task.day} - Priority: {task.priority}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => startEdit(task)} style={{ cursor: 'pointer' }}>
                      Edit
                    </button>
                    <button onClick={() => removeTask(task.id)} style={{ cursor: 'pointer' }}>
                      Delete
                    </button>
                  </div>
                </div>
                {task.description && <p style={{ marginTop: 8 }}>{task.description}</p>}
                {task.status === 'in-progress' && task.inProgressReason ? (
                  <p style={{ marginTop: 8, fontStyle: 'italic' }}>
                    <strong>Why in progress:</strong> {task.inProgressReason}
                  </p>
                ) : null}
                {task.status === 'done' && task.finishType ? (
                  <p style={{ marginTop: 8, fontStyle: 'italic' }}>
                    <strong>Fix type:</strong> {task.finishType}
                  </p>
                ) : null}
              </div>
            ))
        )}
      </section>
    )
  }

  return (
    <div style={{ padding: 20, fontFamily: 'Arial, sans-serif', background: '#e0ebff', minHeight: '100vh' }}>
      <h1 style={{ color: '#1e3a8a' }}>Jeera-style Task Board</h1>
      <p style={{ maxWidth: 700, marginBottom: 16, color: '#1e293b' }}>
        Track tasks day-by-day with status sections. Add why something is still in progress and whether a completed task is a
        temporary fix or a permanent solution.
      </p>
      <div style={{ marginBottom: 20 }}>
        <button onClick={() => alert(`API Status: ${apiStatus}\nTasks in state: ${tasks.length}`)} style={{ padding: '8px 16px', background: '#fbbf24', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#1e3a8a' }}>
          Debug API Status
        </button>
      </div>

      <div style={{ ...glassCardStyle(), maxWidth: 860, marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>Add / Edit Task</h2>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: '1fr 1fr', alignItems: 'flex-end' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            Day
            <input type="date" value={day} onChange={(e) => setDay(e.target.value)} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Optional description"
              style={{ resize: 'vertical' }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            Assigned By
            <input value={assignedBy} onChange={(e) => setAssignedBy(e.target.value)} placeholder="Who assigned this task" />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            Priority
            <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          {status === 'in-progress' ? (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, gridColumn: '1 / -1' }}>
              Why is it still in progress?
              <textarea
                value={inProgressReason}
                onChange={(e) => setInProgressReason(e.target.value)}
                rows={2}
                placeholder="Explain blockers or next steps"
                style={{ resize: 'vertical' }}
              />
            </label>
          ) : null}

          {status === 'done' ? (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, gridColumn: '1 / -1' }}>
              Is this a temporary fix or permanent?
              <select value={finishType} onChange={(e) => setFinishType(e.target.value as 'temporary' | 'permanent')}>
                <option value="permanent">Permanent</option>
                <option value="temporary">Temporary</option>
              </select>
            </label>
          ) : null}

          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 12 }}>
            <button onClick={addOrUpdateTask} style={{ padding: '10px 16px', background: '#2563eb', border: 'none', color: '#fff', borderRadius: 8, cursor: 'pointer' }}>
              {editingId ? 'Save task' : 'Add task'}
            </button>
            <button onClick={clearForm} style={{ padding: '10px 16px', background: '#a5b4fc', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#1e3a8a' }}>
              Clear
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {statusSection('todo')}
        {statusSection('in-progress')}
        {statusSection('done')}
      </div>
    </div>
  )
}

export default Jeera
