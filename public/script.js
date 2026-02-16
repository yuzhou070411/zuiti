const chatArea = document.getElementById('chatArea');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

let history = [];

function addMessage(content, type) {
  const welcomeMsg = chatArea.querySelector('.welcome-message');
  if (welcomeMsg) {
    welcomeMsg.remove();
  }

  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${type}`;
  msgDiv.textContent = content;
  chatArea.appendChild(msgDiv);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function addLoading() {
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'message them loading';
  loadingDiv.id = 'loadingMsg';
  loadingDiv.textContent = '正在生成回复...';
  chatArea.appendChild(loadingDiv);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function removeLoading() {
  const loadingMsg = document.getElementById('loadingMsg');
  if (loadingMsg) {
    loadingMsg.remove();
  }
}

async function sendMessage() {
  const message = messageInput.value.trim();
  if (!message) return;

  addMessage(message, 'them');
  history.push({ role: 'user', content: message });
  messageInput.value = '';

  sendBtn.disabled = true;
  addLoading();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history })
    });

    const data = await response.json();

    removeLoading();

    if (data.error) {
      addMessage(data.error, 'error');
    } else {
      addMessage(data.reply, 'me');
      history.push({ role: 'assistant', content: data.reply });
    }
  } catch (error) {
    removeLoading();
    addMessage('网络错误，请重试', 'error');
  }

  sendBtn.disabled = false;
  messageInput.focus();
}

sendBtn.addEventListener('click', sendMessage);

messageInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
});
