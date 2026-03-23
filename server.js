const express = require('express');
const path = require('path');
const app = express();

// Serve all static files
app.use(express.static(path.join(__dirname)));
app.use('/frontend', express.static(path.join(__dirname, 'frontend')));

// Download routes
app.get('/download/presentation', (req, res) => {
  res.download(path.join(__dirname, 'presentation.pptx'), 'StudentResultManagementSystem_Presentation.pptx');
});
app.get('/download/report', (req, res) => {
  res.download(path.join(__dirname, 'report.pdf'), 'StudentResultManagementSystem_Report.pdf');
});

// Downloads page
app.get('/downloads', (req, res) => {
  res.send(`<!DOCTYPE html>
<html><head><title>Downloads — SRMS</title>
<style>
  body{font-family:system-ui,sans-serif;background:#f8faff;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;}
  .card{background:#fff;border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,.12);padding:40px 48px;max-width:500px;width:100%;text-align:center;}
  h1{color:#1e3a5f;margin-bottom:4px;}
  p{color:#64748b;margin-bottom:32px;}
  .btn{display:flex;align-items:center;gap:12px;padding:16px 24px;border-radius:8px;text-decoration:none;font-weight:600;font-size:1rem;margin-bottom:14px;transition:opacity .2s;}
  .btn:hover{opacity:.85;}
  .btn-blue{background:#1e3a8a;color:#fff;}
  .btn-green{background:#15803d;color:#fff;}
  .meta{font-size:.8rem;opacity:.7;margin-top:2px;}
  .back{margin-top:24px;display:block;color:#1e3a8a;font-size:.9rem;text-decoration:none;}
</style></head>
<body><div class="card">
  <div style="font-size:2.5rem;margin-bottom:8px;">🎓</div>
  <h1>Student Result Management System</h1>
  <p>Click a button below to download your files</p>
  <a href="/download/presentation" class="btn btn-blue">
    <span style="font-size:1.4rem;">📊</span>
    <div style="text-align:left;">
      <div>Download Presentation</div>
      <div class="meta">StudentResultManagementSystem_Presentation.pptx</div>
    </div>
  </a>
  <a href="/download/report" class="btn btn-green">
    <span style="font-size:1.4rem;">📄</span>
    <div style="text-align:left;">
      <div>Download Report</div>
      <div class="meta">StudentResultManagementSystem_Report.pdf</div>
    </div>
  </a>
  <a href="/frontend/pages/login.html" class="back">← Back to Application</a>
</div></body></html>`);
});

// Root redirect
app.get('/', (req, res) => {
  res.redirect('/frontend/pages/login.html');
});

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`\n🎓 Student Result Management System`);
  console.log(`📂 Frontend: http://localhost:${PORT}`);
  console.log(`🔐 Login: admin / admin123`);
  console.log(`\nPress Ctrl+C to stop\n`);
});
