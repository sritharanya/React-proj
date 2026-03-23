import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'

dotenv.config()

const { Pool } = pkg
const DATABASE_URL = process.env.DATABASE_URL
const PORT = process.env.PORT || 4000

if (!DATABASE_URL) {
  console.error('Error: DATABASE_URL is required in .env (or environment)')
  process.exit(1)
}

const pool = new Pool({ connectionString: DATABASE_URL })

async function ensureSchema() {
  const sql = `
    CREATE TABLE IF NOT EXISTS jeera_tasks (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      day DATE NOT NULL,
      status TEXT NOT NULL,
      priority TEXT NOT NULL,
      assigned_by TEXT,
      in_progress_reason TEXT,
      finish_type TEXT
    )
  `
  await pool.query(sql)
}

const app = express()
app.use(cors())
app.use(express.json())

app.get('/tasks', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM jeera_tasks ORDER BY id DESC')
    res.json({ data: result.rows })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not fetch tasks' })
  }
})

app.post('/tasks', async (req, res) => {
  try {
    const { title, description, day, status, priority, assignedBy, inProgressReason, finishType } = req.body
    const result = await pool.query(
      `INSERT INTO jeera_tasks (title, description, day, status, priority, assigned_by, in_progress_reason, finish_type)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [title, description || null, day, status, priority, assignedBy || null, inProgressReason || null, finishType || null]
    )
    res.status(201).json({ data: result.rows[0] })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not create task' })
  }
})

app.put('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, day, status, priority, assignedBy, inProgressReason, finishType } = req.body
    const result = await pool.query(
      `UPDATE jeera_tasks SET title=$1, description=$2, day=$3, status=$4, priority=$5, assigned_by=$6, in_progress_reason=$7, finish_type=$8 WHERE id=$9 RETURNING *`,
      [title, description || null, day, status, priority, assignedBy || null, inProgressReason || null, finishType || null, id]
    )
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' })
    res.json({ data: result.rows[0] })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not update task' })
  }
})

app.delete('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params
    await pool.query('DELETE FROM jeera_tasks WHERE id=$1', [id])
    res.status(204).end()
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not delete task' })
  }
})

app.listen(PORT, async () => {
  await ensureSchema()
  console.log(`Server running on http://localhost:${PORT}`)
})
