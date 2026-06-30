
const input = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const chatBox = document.getElementById("chat-box");
const newChatBtn = document.getElementById("new-chat-btn");
const historyBox = document.getElementById("chat-history");
let currentChatIndex = null;
sendBtn.addEventListener("click", sendMessage);

// Enter key ने message send होईल
input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();
        sendMessage();
    }
});
async function sendMessage() {

    const text = input.value.trim();

    if (text === "") return;

    const welcome = document.querySelector(".welcome");
    if (welcome) {
        welcome.style.display = "none";
    }

    // User Message
    const userMsg = document.createElement("div");
    userMsg.classList.add("user-message");
    userMsg.innerText = text;
    chatBox.appendChild(userMsg);

input.value = "";
    // AI Message
    const aiMsg = document.createElement("div");
    aiMsg.classList.add("ai-message");
    aiMsg.innerText = "Thinking...";
    chatBox.appendChild(aiMsg);

    chatBox.scrollTop = chatBox.scrollHeight;
try{
   const response = await fetch(
    "http://127.0.0.1:5000/chat",
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            message: text
        })
    }
);

const data = await response.json();

aiMsg.innerText = data.reply;

saveChat(); 

} catch (error) {

    console.log(error);

    aiMsg.innerText =
        "⚠️ Sorry, AI is currently unavailable.";
}
    chatBox.scrollTop = chatBox.scrollHeight;
}
const micBtn = document.getElementById("mic-btn");

const recognition =
new(window.SpeechRecognition ||
window.webkitSpeechRecognition)();

recognition.lang = "mr-IN";

micBtn.addEventListener("click", () => {
    recognition.start();
});

recognition.onresult = (event) => {
    input.value = event.results[0][0].transcript;
};
function saveChat() {

    let chats =
        JSON.parse(localStorage.getItem("allChats"))
        || [];

    // नवीन chat असेल
    if (currentChatIndex === null) {

        chats.push(chatBox.innerHTML);

        currentChatIndex = chats.length - 1;

    } else {

        // जुनी chat update कर
        chats[currentChatIndex] = chatBox.innerHTML;
    }

    localStorage.setItem(
        "allChats",
        JSON.stringify(chats)
    );

    loadHistory();
}
function loadHistory(){

    historyBox.innerHTML = "";

    const chats =
        JSON.parse(localStorage.getItem("allChats"))
        || [];

    chats.forEach((chat,index)=>{

        const item =
            document.createElement("div");

        item.classList.add("chat-item");
        const deleteBtn = document.createElement("span");

deleteBtn.innerHTML = "🗑️";
deleteBtn.classList.add("delete-chat");

       const tempDiv = document.createElement("div");
tempDiv.innerHTML = chat;

const firstMessage =
    tempDiv.querySelector(".user-message");

if (firstMessage) {

    item.innerText =
        firstMessage.innerText.substring(0, 30);

} else {

    item.innerText = `New Chat`;
}
deleteBtn.onclick = (e) => {

    e.stopPropagation();

    let chats =
        JSON.parse(localStorage.getItem("allChats"))
        || [];

    chats.splice(index, 1);

    localStorage.setItem(
        "allChats",
        JSON.stringify(chats)
    );

    loadHistory();
};
       item.onclick = () => {

    chatBox.innerHTML = chat;

    currentChatIndex = index;
};
item.appendChild(deleteBtn);
historyBox.appendChild(item);
    });

}
newChatBtn.addEventListener("click", () => {

    currentChatIndex = null;

    chatBox.innerHTML = `
        <div class="welcome">
            <div class="icon">✨</div>
            <h1>How can I help you today?</h1>
            <p>Start a conversation in English, Marathi, or Hindi.</p>
        </div>
    `;

});

window.onload = () => {

    loadHistory();

};
