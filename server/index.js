const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, '..', 'storage.json');

app.use(express.json({ limit: '1mb' }));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

function readData() {
  try {
    const fileContent = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(fileContent);
  } catch {
    return {
      profile: {
        name: 'Mekonen',
        role: 'UI / UX Designer & Web Developer',
        bio: 'Portfolio profile',
        image: 'assets/profile-pic.jpeg',
        skills: []
      },
      portfolio: []
    };
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/data', (req, res) => {
  res.json(readData());
});

app.get('/api/projects', (req, res) => {
  const data = readData();
  res.json(data.portfolio || []);
});

app.post('/api/projects', (req, res) => {
  const data = readData();
  const project = req.body;

  if (!project || !project.title || !project.category) {
    return res.status(400).json({ message: 'Title and category are required.' });
  }

  const normalizedProject = {
    title: project.title.trim(),
    category: project.category.trim(),
    image: project.image?.trim() || 'https://picsum.photos/seed/default/600/500',
    link: project.link?.trim() || '#',
    description: project.description?.trim() || ''
  };

  data.portfolio = Array.isArray(data.portfolio) ? data.portfolio : [];
  data.portfolio.push(normalizedProject);
  writeData(data);

  res.status(201).json({ message: 'Project added successfully.', project: normalizedProject });
});

app.put('/api/projects/:index', (req, res) => {
  const { index } = req.params;
  const data = readData();
  const projectIndex = Number(index);

  if (!Array.isArray(data.portfolio) || Number.isNaN(projectIndex) || projectIndex < 0 || projectIndex >= data.portfolio.length) {
    return res.status(404).json({ message: 'Project not found.' });
  }

  const project = req.body;
  if (!project || !project.title || !project.category) {
    return res.status(400).json({ message: 'Title and category are required.' });
  }

  data.portfolio[projectIndex] = {
    title: project.title.trim(),
    category: project.category.trim(),
    image: project.image?.trim() || 'https://picsum.photos/seed/default/600/500',
    link: project.link?.trim() || '#',
    description: project.description?.trim() || ''
  };

  writeData(data);
  res.json({ message: 'Project updated successfully.' });
});

app.delete('/api/projects/:index', (req, res) => {
  const { index } = req.params;
  const data = readData();
  const projectIndex = Number(index);

  if (!Array.isArray(data.portfolio) || Number.isNaN(projectIndex) || projectIndex < 0 || projectIndex >= data.portfolio.length) {
    return res.status(404).json({ message: 'Project not found.' });
  }

  data.portfolio.splice(projectIndex, 1);
  writeData(data);
  res.json({ message: 'Project removed successfully.' });
});

app.listen(PORT, () => {
  console.log(`Portfolio API is running at http://localhost:${PORT}`);
});
