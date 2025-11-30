const { Worker } = require('worker_threads');
const path = require('path');
const fs = require('fs');

const uploadCSV = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const worker = new Worker(path.join(__dirname, '../workers/csvProcessor.js'), {
    workerData: {
      filePath: req.file.path
    }
  });

  worker.on('message', (message) => {
    if (message.type === 'progress') {
      console.log('Progress:', message.message);
    } else if (message.type === 'complete') {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      
      res.json({
        success: true,
        message: 'CSV data processed successfully',
        summary: message.result
      });
    } else if (message.type === 'error') {
      // Clean up uploaded file
      fs.unlinkSync(req.file.path);
      
      res.status(500).json({
        error: 'Processing failed',
        details: message.error
      });
    }
  });

  worker.on('error', (error) => {
    // Clean up uploaded file
    fs.unlinkSync(req.file.path);
    
    res.status(500).json({
      error: 'Worker error',
      details: error.message
    });
  });

  worker.on('exit', (code) => {
    if (code !== 0) {
      console.log(`Worker stopped with exit code ${code}`);
    }
  });
};

module.exports = { uploadCSV };