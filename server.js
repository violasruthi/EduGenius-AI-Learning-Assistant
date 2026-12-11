require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./database');
const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'development_only_change_this_secret_please';
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static('public'));

function tokenFor(user) {
  return jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
}
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Please sign in first.' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { return res.status(401).json({ error: 'Session expired. Please sign in again.' }); }
}
function cleanText(value, max=5000) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

app.get('/api/health', (req,res) => res.json({ status:'ok', app:'eduGenius API', database:'SQLite connected' }));

app.post('/api/auth/register', async (req,res) => {
  try {
    const name=cleanText(req.body.name,80), email=cleanText(req.body.email,160).toLowerCase(), password=req.body.password;
    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password!=='string' || password.length<6)
      return res.status(400).json({error:'Enter a name, valid email and password of at least 6 characters.'});
    const hash=await bcrypt.hash(password,10);
    const result=db.prepare('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)').run(name,email,hash);
    const user={id:Number(result.lastInsertRowid),name,email};
    res.status(201).json({token:tokenFor(user),user});
  } catch(e) {
    if (String(e.message).includes('UNIQUE')) return res.status(409).json({error:'An account with this email already exists.'});
    res.status(500).json({error:'Could not create account.'});
  }
});
app.post('/api/auth/login', async (req,res) => {
  const email=cleanText(req.body.email,160).toLowerCase(), password=req.body.password;
  const row=db.prepare('SELECT * FROM users WHERE email=?').get(email);
  if (!row || typeof password!=='string' || !(await bcrypt.compare(password,row.password_hash)))
    return res.status(401).json({error:'Incorrect email or password.'});
  const user={id:row.id,name:row.name,email:row.email};
  res.json({token:tokenFor(user),user});
});
app.get('/api/auth/me',auth,(req,res)=>{
  const user=db.prepare('SELECT id,name,email,created_at FROM users WHERE id=?').get(req.user.id);
  if(!user) return res.status(404).json({error:'User not found.'});
  res.json({user});
});

app.get('/api/courses',(req,res)=>res.json({courses:db.prepare('SELECT * FROM courses ORDER BY id').all()}));
app.get('/api/dashboard',auth,(req,res)=>{
  const uid=req.user.id;
  const notes=db.prepare('SELECT COUNT(*) n FROM notes WHERE user_id=?').get(uid).n;
  const tasks=db.prepare('SELECT COUNT(*) n FROM tasks WHERE user_id=? AND completed=0').get(uid).n;
  const completed=db.prepare('SELECT COUNT(*) n FROM tasks WHERE user_id=? AND completed=1').get(uid).n;
  const quizzes=db.prepare('SELECT COUNT(*) n FROM quiz_results WHERE user_id=?').get(uid).n;
  const avg=db.prepare('SELECT ROUND(AVG(100.0*score/total),0) n FROM quiz_results WHERE user_id=?').get(uid).n || 0;
  res.json({stats:{notes,tasks,completed,quizzes,averageScore:avg}});
});

app.get('/api/notes',auth,(req,res)=>res.json({notes:db.prepare('SELECT id,title,body,created_at FROM notes WHERE user_id=? ORDER BY id DESC').all(req.user.id)}));
app.post('/api/notes',auth,(req,res)=>{
  const title=cleanText(req.body.title,120), body=cleanText(req.body.body,5000);
  if(!title||!body) return res.status(400).json({error:'Title and note content are required.'});
  const r=db.prepare('INSERT INTO notes(user_id,title,body) VALUES(?,?,?)').run(req.user.id,title,body);
  res.status(201).json({note:db.prepare('SELECT id,title,body,created_at FROM notes WHERE id=?').get(r.lastInsertRowid)});
});
app.delete('/api/notes/:id',auth,(req,res)=>{
  const r=db.prepare('DELETE FROM notes WHERE id=? AND user_id=?').run(Number(req.params.id),req.user.id);
  if(!r.changes) return res.status(404).json({error:'Note not found.'});
  res.json({message:'Note deleted.'});
});

app.get('/api/tasks',auth,(req,res)=>res.json({tasks:db.prepare('SELECT id,title,subject,due_date,completed,created_at FROM tasks WHERE user_id=? ORDER BY completed,due_date IS NULL,due_date,id DESC').all(req.user.id)}));
app.post('/api/tasks',auth,(req,res)=>{
  const title=cleanText(req.body.title,180),subject=cleanText(req.body.subject,60)||'General',due=cleanText(req.body.due_date,10)||null;
  if(!title) return res.status(400).json({error:'Task title is required.'});
  const r=db.prepare('INSERT INTO tasks(user_id,title,subject,due_date) VALUES(?,?,?,?)').run(req.user.id,title,subject,due);
  res.status(201).json({task:db.prepare('SELECT * FROM tasks WHERE id=?').get(r.lastInsertRowid)});
});
app.patch('/api/tasks/:id',(req,res)=>{
  // Auth middleware is deliberately applied before modifying a user's task.
  auth(req,res,()=>{
    const task=db.prepare('SELECT * FROM tasks WHERE id=? AND user_id=?').get(Number(req.params.id),req.user.id);
    if(!task) return res.status(404).json({error:'Task not found.'});
    const completed=typeof req.body.completed==='boolean'?Number(req.body.completed):task.completed;
    db.prepare('UPDATE tasks SET completed=? WHERE id=? AND user_id=?').run(completed,task.id,req.user.id);
    res.json({task:db.prepare('SELECT * FROM tasks WHERE id=?').get(task.id)});
  });
});
app.delete('/api/tasks/:id',auth,(req,res)=>{
  const r=db.prepare('DELETE FROM tasks WHERE id=? AND user_id=?').run(Number(req.params.id),req.user.id);
  if(!r.changes) return res.status(404).json({error:'Task not found.'});
  res.json({message:'Task deleted.'});
});

app.post('/api/quiz-results',auth,(req,res)=>{
  const subject=cleanText(req.body.subject,60)||'General',score=Number(req.body.score),total=Number(req.body.total);
  if(!Number.isInteger(score)||!Number.isInteger(total)||total<1||score<0||score>total) return res.status(400).json({error:'Invalid quiz score.'});
  const r=db.prepare('INSERT INTO quiz_results(user_id,subject,score,total) VALUES(?,?,?,?)').run(req.user.id,subject,score,total);
  res.status(201).json({result:db.prepare('SELECT * FROM quiz_results WHERE id=?').get(r.lastInsertRowid)});
});
app.get('/api/quiz-results',auth,(req,res)=>res.json({results:db.prepare('SELECT * FROM quiz_results WHERE user_id=? ORDER BY id DESC LIMIT 20').all(req.user.id)}));

// Safe demo tutor endpoint. Replace this with a server-side AI provider integration for production.
app.post('/api/tutor',auth,(req,res)=>{
  const question=cleanText(req.body.question,500);
  if(!question) return res.status(400).json({error:'Please enter a question.'});
  const q=question.toLowerCase(); let answer;
  if(q.includes('photosynthesis')) answer='Photosynthesis is how green plants make food. They use sunlight, water and carbon dioxide to produce glucose and release oxygen. Chlorophyll in leaves captures the light energy.';
  else if(q.includes('machine learning')) answer='Machine learning is a branch of AI in which computers learn patterns from example data and use those patterns to make predictions. Common types include supervised, unsupervised and reinforcement learning.';
  else if(q.includes('html')) answer='HTML (HyperText Markup Language) structures web content using elements such as headings, paragraphs, links, images and forms.';
  else if(q.includes('css')) answer='CSS (Cascading Style Sheets) controls the presentation of web pages, including colors, typography, spacing, layout and responsive behavior.';
  else if(q.includes('javascript')) answer='JavaScript adds behavior to web pages. It can respond to user actions, validate forms, update the page and communicate with APIs.';
  else if(q.includes('api')) answer='An API (Application Programming Interface) defines how software systems communicate. A client sends a request to an endpoint and receives a response, often as JSON.';
  else answer=`Let's break "${question}" into smaller ideas. First identify the key terms, then connect each term to an example. Try explaining the idea in your own words and ask a follow-up about the part that is unclear. This capstone currently uses a small built-in demo knowledge base, not a live AI model.`;
  res.json({answer,mode:'demo'});
});

app.use('/api',(req,res)=>res.status(404).json({error:'API endpoint not found.'}));
app.listen(PORT,()=>console.log(`eduGenius running at http://localhost:${PORT}`));
