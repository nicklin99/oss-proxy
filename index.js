require('dotenv').config();

console.log('OSS_ENDPOINT:', process.env.OSS_ENDPOINT);

const express = require('express');
const OSS = require('ali-oss');


const app = express();
const PORT = process.env.PORT || 3000;

const client = new OSS({
  endpoint: process.env.OSS_ENDPOINT,
  accessKeyId: process.env.OSS_ACCESS_KEY_ID,
  accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
  bucket: process.env.OSS_BUCKET,
  secure: true
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/*', async (req, res) => {
  try {
    const objectKey = req.params[0] || '';
    
    if (!objectKey) {
      return res.status(400).json({ error: '缺少文件路径' });
    }

    const result = await client.getStream(objectKey);
    
    const contentType = result.res.headers['content-type'] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    
    if (result.res.headers['content-length']) {
      res.setHeader('Content-Length', result.res.headers['content-length']);
    }
    
    if (result.res.headers['etag']) {
      res.setHeader('ETag', result.res.headers['etag']);
    }
    
    if (result.res.headers['last-modified']) {
      res.setHeader('Last-Modified', result.res.headers['last-modified']);
    }
    
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    
    result.stream.pipe(res);
    
    result.stream.on('error', (err) => {
      console.error(`流传输错误: ${objectKey}`, err);
      if (!res.headersSent) {
        res.status(500).json({ error: '传输失败' });
      }
    });
  } catch (err) {
    console.error(`获取文件失败: ${req.params[0]}`, err.message);
    
    if (err.code === 'NoSuchKey' || err.status === 404) {
      return res.status(404).json({ error: '文件不存在' });
    }
    
    if (err.code === 'AccessDenied' || err.status === 403) {
      return res.status(403).json({ error: '无权访问该文件' });
    }
    
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.listen(PORT, () => {
  console.log(`OSS 代理服务已启动: http://localhost:${PORT}`);
  console.log(`代理 Bucket: ${process.env.OSS_BUCKET}`);
  console.log(`Region: ${process.env.OSS_REGION}`);
});
