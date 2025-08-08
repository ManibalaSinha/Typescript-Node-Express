import express from "express";
import cors from "cors";
import {z} from "zod";
import { error } from "console";

const app = express();
app.use(cors());
app.use(express.json());

type Task ={id:number; title:string; done:boolean};
let tasks: Task[]=[];
let nextId = 1;

  const createSchema = z.object({ title: z.string().min(1).max(200) });
const updateSchema = z.object({ title: z.string().min(1).max(200).optional(), done: z.boolean().optional() });

app.get("/api/tasks", (_req, res) => res.json(tasks.slice().reverse()));

app.post("/api/tasks", (req, res) => {
  const parse = createSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.errors.map(e => e.message).join(", ") });

  const newTask: Task = { id: nextId++, title: parse.data.title, done: false };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

app.put("/api/tasks/:id", (req, res) => {
  const parse = updateSchema.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.errors.map(e => e.message).join(", ") });

  const id = Number(req.params.id);
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  tasks[idx] = { ...tasks[idx], ...parse.data };
  res.json(tasks[idx]);
});

app.delete("/api/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  const [deleted] = tasks.splice(idx, 1);
  res.json(deleted);
});

app.listen(4000, () => console.log("Backend running on http://localhost:4000"));
