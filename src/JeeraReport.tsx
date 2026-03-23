import { useEffect, useMemo, useState } from 'react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { fetchTasks } from './api'
import type { Task, TaskStatus, TaskPriority } from './Jeera'

function JeeraReport() {
  const [tasks, setTasks] = useState<Task[]>([])

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const data = await fetchTasks()
        setTasks(data as Task[])
      } catch (error) {
        console.warn('Failed to load tasks from API, fallback to localStorage', error)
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
    void loadTasks()
  }, [])

  const stats = useMemo(() => {
    const total = tasks.length
    const byStatus = tasks.reduce<Record<TaskStatus, number>>(
      (acc, task) => {
        acc[task.status]++
        return acc
      },
      { todo: 0, 'in-progress': 0, done: 0 }
    )

    const byPriority = tasks.reduce<Record<TaskPriority, number>>(
      (acc, task) => {
        acc[task.priority]++
        return acc
      },
      { low: 0, medium: 0, high: 0 }
    )

    const byDay = tasks.reduce<Record<string, number>>((acc, task) => {
      acc[task.day] = (acc[task.day] || 0) + 1
      return acc
    }, {})

    const sortedDays = Object.entries(byDay)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 10) // last 10 days

    const completedTasks = tasks.filter((t) => t.status === 'done')
    const permanentFixes = completedTasks.filter((t) => t.finishType === 'permanent').length
    const temporaryFixes = completedTasks.filter((t) => t.finishType === 'temporary').length

    return { total, byStatus, byPriority, sortedDays, permanentFixes, temporaryFixes }
  }, [tasks])

  const generatePDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(20)
    doc.text('Jeera Task Report', 20, 30)
    doc.setFontSize(12)
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 45)

    doc.setFontSize(16)
    doc.text('Summary', 20, 65)
    doc.setFontSize(12)
    doc.text(`Total Tasks: ${stats.total}`, 20, 80)
    doc.text(`To Do: ${stats.byStatus.todo}`, 20, 90)
    doc.text(`In Progress: ${stats.byStatus['in-progress']}`, 20, 100)
    doc.text(`Done: ${stats.byStatus.done}`, 20, 110)
    doc.text(`Low Priority: ${stats.byPriority.low}`, 20, 120)
    doc.text(`Medium Priority: ${stats.byPriority.medium}`, 20, 130)
    doc.text(`High Priority: ${stats.byPriority.high}`, 20, 140)
    doc.text(`Permanent Fixes: ${stats.permanentFixes}`, 20, 150)
    doc.text(`Temporary Fixes: ${stats.temporaryFixes}`, 20, 160)

    doc.setFontSize(16)
    doc.text("Tasks by Day (Last 10)", 20, 180)
    doc.setFontSize(12)
    stats.sortedDays.forEach(([day, count], index) => {
      doc.text(`${day}: ${count} task${count !== 1 ? 's' : ''}`, 20, 195 + index * 10)
    })

    // Add tasks table
    const tableData = tasks
      .sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 }
        return priorityOrder[b.priority] - priorityOrder[a.priority]
      })
      .map(task => [
        task.title,
        task.day,
        task.status,
        task.priority,
        task.assignedBy || 'N/A',
        task.description || ''
      ])

    autoTable(doc, {
      head: [['Title', 'Day', 'Status', 'Priority', 'Assigned By', 'Description']],
      body: tableData,
      startY: 220,
      styles: { fontSize: 8, overflow: 'linebreak' },
      headStyles: { fillColor: [41, 128, 185] },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      columnStyles: {
        5: { cellWidth: 80 }
      }
    })

    doc.save('jeera-report.pdf')
  }

  return (
    <div style={{ padding: 20, fontFamily: 'Arial, sans-serif' }}>
      <h1>Jeera Report</h1>
      <p>Overview of your tasks and progress.</p>
      <button onClick={generatePDF} style={{ padding: '10px 20px', marginBottom: 20, cursor: 'pointer', border: 'none', borderRadius: 10, background: '#2563eb', color: '#fff' }}>
        Download PDF Report
      </button>

      <div style={{ display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            borderRadius: 16,
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
            padding: 20,
          }}
        >
          <h2>Total Tasks</h2>
          <p style={{ fontSize: 48, fontWeight: 'bold', margin: 0 }}>{stats.total}</p>
        </div>

        <div
          style={{
            background: 'rgba(255, 255, 255, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            borderRadius: 16,
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
            padding: 20,
          }}
        >
          <h2>By Status</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li>To Do: {stats.byStatus.todo}</li>
            <li>In Progress: {stats.byStatus['in-progress']}</li>
            <li>Done: {stats.byStatus.done}</li>
          </ul>
        </div>

        <div
          style={{
            background: 'rgba(255, 255, 255, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            borderRadius: 16,
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
            padding: 20,
          }}
        >
          <h2>By Priority</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li>Low: {stats.byPriority.low}</li>
            <li>Medium: {stats.byPriority.medium}</li>
            <li>High: {stats.byPriority.high}</li>
          </ul>
        </div>

        <div
          style={{
            background: 'rgba(255, 255, 255, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            borderRadius: 16,
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
            padding: 20,
          }}
        >
          <h2>Tasks by Day (Last 10)</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {stats.sortedDays.map(([day, count]) => (
              <li key={day}>
                {day}: {count} task{count !== 1 ? 's' : ''}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h2>Task Details</h2>
      {tasks.length === 0 ? (
        <p>No tasks found.</p>
      ) : (
        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {tasks
            .sort((a, b) => {
              const priorityOrder = { high: 3, medium: 2, low: 1 }
              return priorityOrder[b.priority] - priorityOrder[a.priority]
            })
            .map((task) => (
            <div
              key={task.id}
              style={{
                background: 'rgba(255, 255, 255, 0.25)',
                border: '1px solid rgba(255, 255, 255, 0.4)',
                borderRadius: 16,
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                padding: 16,
              }}
            >
              <h3>{task.title}</h3>
              <p><strong>Day:</strong> {task.day}</p>
              <p><strong>Status:</strong> {task.status}</p>
              <p><strong>Priority:</strong> {task.priority}</p>
              <p><strong>Assigned By:</strong> {task.assignedBy || 'N/A'}</p>
              {task.description && <p><strong>Description:</strong> {task.description}</p>}
              {task.inProgressReason && <p><strong>In Progress Reason:</strong> {task.inProgressReason}</p>}
              {task.finishType && <p><strong>Finish Type:</strong> {task.finishType}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default JeeraReport