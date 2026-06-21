const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Store conversation history
let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to UI
  appendMessage('user', userMessage);
  input.value = '';

  // Add user message to conversation history
  conversationHistory.push({
    role: 'user',
    text: userMessage
  });

  // Add temporary "Thinking..." bot message
  const thinkingMessageId = addThinkingMessage();

  try {
    // Send request to backend API
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        conversation: conversationHistory
      })
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();

    // Check if result exists
    if (!data.result) {
      throw new Error('No response received from server');
    }

    const aiResponse = data.result;

    // Add AI response to conversation history
    conversationHistory.push({
      role: 'model',
      text: aiResponse
    });

    // Replace "Thinking..." message with actual response
    replaceThinkingMessage(thinkingMessageId, aiResponse);
  } catch (error) {
    console.error('Error:', error);

    // Determine error message
    let errorMessage = 'Failed to get response from server.';
    if (error instanceof TypeError) {
      errorMessage = 'Connection error. Please check if the server is running.';
    } else if (error.message.includes('Server error')) {
      errorMessage = 'Server error. Please try again later.';
    } else if (error.message.includes('No response')) {
      errorMessage = 'Sorry, no response received.';
    }

    // Replace "Thinking..." message with error message
    replaceThinkingMessage(thinkingMessageId, errorMessage);
  }
});

/**
 * Append a message to the chat box
 * @param {string} sender - 'user' or 'bot'
 * @param {string} text - Message text
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

/**
 * Add a temporary "Thinking..." message and return its reference
 * @returns {HTMLElement} The thinking message element
 */
function addThinkingMessage() {
  const msg = document.createElement('div');
  msg.classList.add('message', 'bot', 'thinking');
  msg.textContent = 'Thinking...';
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

/**
 * Replace the "Thinking..." message with the actual response
 * @param {HTMLElement} thinkingElement - The thinking message element
 * @param {string} responseText - The actual response text
 */
function replaceThinkingMessage(thinkingElement, responseText) {
  thinkingElement.textContent = responseText;
  thinkingElement.classList.remove('thinking');
  chatBox.scrollTop = chatBox.scrollHeight;
}
