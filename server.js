require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    
    if (!process.env.DOUBAO_API_KEY) {
      return res.status(400).json({ 
        error: '请配置 DOUBAO_API_KEY 环境变量' 
      });
    }

    const messages = [
      {
        role: 'system',
        content: '你是一个犀利的对骂助手，用户会告诉你别人对他们说了什么话，你需要生成犀利、幽默、带点嘲讽的回复来反击对方。回复要简短有力，不超过50字。保持幽默但不要太过分。'
      },
      ...history.map(h => ({ role: h.role, content: h.content })),
      { role: 'user', content: message }
    ];

    const response = await axios.post(
      'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
      {
        model: 'doubao-1-5-pro-32k-250115',
        messages: messages,
        max_tokens: 512,
        temperature: 0.8
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.DOUBAO_API_KEY}`
        }
      }
    );

    const reply = response.data.choices[0].message.content;
    res.json({ reply });
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: error.response?.data?.error?.message || '调用AI失败，请检查API Key'
    });
  }
});

app.listen(PORT, () => {
  console.log(`服务已启动: http://localhost:${PORT}`);
});
