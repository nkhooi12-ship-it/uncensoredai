const form = document.querySelector("#form");
const input = document.querySelector("#message");
const chat = document.querySelector("#chat");
const send = document.querySelector("#send");
const clear = document.querySelector("#clear");
let messages = [];

function addMessage(role, content) {
  const welcome = chat.querySelector(".welcome");
  if (welcome) welcome.remove();
  const node = document.createElement("div");
  node.className = `message ${role}`;
  node.textContent = content;
  chat.appendChild(node);
  chat.scrollTop = chat.scrollHeight;
  return node;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const content = input.value.trim();
  if (!content || send.disabled) return;
  messages.push({ role: "user", content });
  addMessage("user", content);
  input.value = "";
  send.disabled = true;
  const pending = addMessage("assistant", "Đang suy nghĩ...");
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    pending.textContent = data.reply || "(AI không trả về nội dung.)";
    messages.push({ role: "assistant", content: pending.textContent });
  } catch (error) {
    pending.textContent = `Lỗi: ${error.message}`;
    messages.pop();
  } finally {
    send.disabled = false;
    input.focus();
  }
});

clear.addEventListener("click", () => {
  messages = [];
  chat.innerHTML = '<div class="welcome"><h2>Xin chào 👋</h2><p>Bạn muốn trò chuyện về điều gì?</p></div>';
});
