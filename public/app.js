const $ = (selector) => document.querySelector(selector);
const form = $("#chatForm");
const input = $("#promptInput");
const sendButton = $("#sendButton");
const messagesEl = $("#messages");
const welcome = $("#welcome");
const historyList = $("#historyList");

let conversations = JSON.parse(localStorage.getItem("nova-conversations") || "[]");
let activeId = null;
let busy = false;

function save() {
  localStorage.setItem("nova-conversations", JSON.stringify(conversations));
  renderHistory();
}

function currentConversation() {
  return conversations.find((item) => item.id === activeId);
}

function newChat() {
  activeId = null;
  messagesEl.innerHTML = "";
  welcome.hidden = false;
  $("#clearChat").textContent = "クリア";
  renderHistory();
  input.focus();
  closeSidebar();
}

function renderHistory() {
  historyList.innerHTML = "";
  if (!conversations.length) {
    historyList.innerHTML = '<div class="empty-history">会話はここに表示されます</div>';
    return;
  }
  [...conversations].reverse().forEach((conversation) => {
    const button = document.createElement("button");
    button.className = "history-item" + (conversation.id === activeId ? " active" : "");
    button.textContent = conversation.title || "新しい会話";
    button.title = button.textContent;
    button.addEventListener("click", () => openConversation(conversation.id));
    historyList.appendChild(button);
  });
}

function openConversation(id) {
  const conversation = conversations.find((item) => item.id === id);
  if (!conversation) return;
  activeId = id;
  welcome.hidden = true;
  messagesEl.innerHTML = "";
  conversation.messages.forEach((message) => addMessage(message.role, message.content));
  renderHistory();
  closeSidebar();
}

function addMessage(role, content) {
  const row = document.createElement("div");
  row.className = "message " + role;
  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "user" ? "YOU" : "N";
  const body = document.createElement("div");
  body.className = "message-body";
  body.textContent = content;
  if (role === "user") {
    row.append(body);
    row.append(avatar);
  } else {
    row.append(avatar);
    row.append(body);
  }
  messagesEl.appendChild(row);
  scrollToBottom();
  return body;
}

function showTyping() {
  const row = document.createElement("div");
  row.className = "message assistant";
  row.id = "typingIndicator";
  row.innerHTML = '<div class="message-avatar">N</div><div class="typing"><i></i><i></i><i></i></div>';
  messagesEl.appendChild(row);
  scrollToBottom();
}

function scrollToBottom() {
  requestAnimationFrame(() => {
    const area = $(".conversation");
    area.scrollTop = area.scrollHeight;
    window.scrollTo(0, document.body.scrollHeight);
  });
}

async function sendMessage(text) {
  const content = text.trim();
  if (!content || busy) return;
  if (!activeId) {
    activeId = crypto.randomUUID();
    conversations.push({ id: activeId, title: content.slice(0, 32), messages: [] });
  }
  const conversation = currentConversation();
  conversation.messages.push({ role: "user", content });
  welcome.hidden = true;
  addMessage("user", content);
  input.value = "";
  resizeInput();
  busy = true;
  sendButton.disabled = true;
  showTyping();
  save();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversation.messages.slice(-30) })
    });
    const data = await response.json();
    $("#typingIndicator")?.remove();
    if (!response.ok) throw new Error(data.error || "エラーが発生しました。");
    conversation.messages.push({ role: "assistant", content: data.reply });
    addMessage("assistant", data.reply);
    save();
  } catch (error) {
    $("#typingIndicator")?.remove();
    const errorText = error.message || "通信に失敗しました。";
    addMessage("assistant", "申し訳ありません。\n" + errorText);
  } finally {
    busy = false;
    sendButton.disabled = false;
    input.focus();
  }
}

function resizeInput() {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 180) + "px";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(input.value);
});
input.addEventListener("input", resizeInput);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});
$("#newChat").addEventListener("click", newChat);
$("#clearChat").addEventListener("click", () => {
  if (!activeId) return;
  conversations = conversations.filter((item) => item.id !== activeId);
  newChat();
  save();
});
document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});
$("#openSidebar").addEventListener("click", () => {
  $("#sidebar").classList.add("open");
  $("#scrim").classList.add("show");
});
$("#closeSidebar").addEventListener("click", closeSidebar);
$("#scrim").addEventListener("click", closeSidebar);
function closeSidebar() {
  $("#sidebar").classList.remove("open");
  $("#scrim").classList.remove("show");
}

renderHistory();
