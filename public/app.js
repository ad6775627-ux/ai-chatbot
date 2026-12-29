let conversationId = localStorage.getItem("conversationId");

if (!conversationId) {
  conversationId = Date.now().toString();
  localStorage.setItem("conversationId", conversationId);
}

const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatBox = document.getElementById("chatBox");
const newChatButton = document.getElementById("newChatButton");

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = userInput.value.trim();

  if (!message) {
    return;
  }

  addMessage(message, "user-message");
  userInput.value = "";

  const thinkingMessage = addMessage("Thinking...", "bot-message");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: message,
        conversationId: conversationId,
      }),
    });

    const data = await response.json();

    thinkingMessage.remove();

    if (!response.ok) {
      throw new Error(data.error || "API request failed");
    }

    addMessage(data.reply, "bot-message");
  } catch (error) {
    thinkingMessage.remove();
    addMessage("Sorry, I could not get a response.", "bot-message");
    console.error("Chat error:", error);
  }
});

async function loadChatHistory() {
  try {
    const response = await fetch(
      `/api/chats?conversationId=${conversationId}`
    );

    const chats = await response.json();

    chatBox.innerHTML = "";

    if (chats.length === 0) {
      addMessage("Hello! How can I help you today?", "bot-message");
      return;
    }

    chats.forEach((chat) => {
      addMessage(chat.userMessage, "user-message");
      addMessage(chat.aiReply, "bot-message");
    });
  } catch (error) {
    console.error("History error:", error);
  }
}

function addMessage(text, className) {
  const messageElement = document.createElement("div");

  messageElement.className = `message ${className}`;
  messageElement.textContent = text;

  chatBox.appendChild(messageElement);
  chatBox.scrollTop = chatBox.scrollHeight;

  return messageElement;
}

newChatButton.addEventListener("click", () => {
  conversationId = Date.now().toString();

  localStorage.setItem("conversationId", conversationId);

  chatBox.innerHTML = "";

  addMessage("Hello! How can I help you today?", "bot-message");

  userInput.focus();
});

loadChatHistory();