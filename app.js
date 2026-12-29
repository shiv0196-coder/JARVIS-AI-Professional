const chat = document.getElementById("chat");
const welcome = document.getElementById("welcome");
const input = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");
const micBtn = document.getElementById("micBtn");
const statusText = document.getElementById("statusText");

let history = [];
let busy = false;
let recognition = null;

// Create JARVIS voice visualizer
const orbWrap = document.querySelector(".orb-wrap");
let visualizer = null;

if (orbWrap) {
    visualizer = document.createElement("div");
    visualizer.className = "voice-visualizer";
    visualizer.innerHTML = `
        <span></span><span></span><span></span>
        <span></span><span></span><span></span>
        <span></span><span></span><span></span>
    `;
    orbWrap.appendChild(visualizer);
}

function setSpeaking(active) {
    if (visualizer) {
        visualizer.classList.toggle("active", active);
    }
}

async function checkStatus() {
    try {
        const r = await fetch("/api/health");
        const data = await r.json();
        statusText.textContent =
            data.status === "online" ? "ALL SYSTEMS NOMINAL" : "OFFLINE";
    } catch {
        statusText.textContent = "CONNECTION ERROR";
    }
}

checkStatus();

function addMessage(role, text) {
    if (welcome) welcome.style.display = "none";

    const row = document.createElement("div");
    row.className = `message ${role}`;

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = role === "user" ? "YOU" : "J";

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = text;

    row.append(avatar, bubble);
    chat.appendChild(row);
    chat.scrollTop = chat.scrollHeight;

    return bubble;
}

// Speak JARVIS response
function speak(text) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();
    setSpeaking(false);

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.rate = 1.02;
    utterance.pitch = 0.92;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => /en-IN|en-US|en-GB/i.test(v.lang));

    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
}

// Stop JARVIS voice
function stopSpeaking() {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    console.log("JARVIS voice stopped");
}

async function sendMessage(text) {
    text = (text || input.value).trim();

    if (!text || busy) return;

    input.value = "";
    input.style.height = "auto";

    addMessage("user", text);

    const typing = addMessage("assistant", "JARVIS is thinking...");
    typing.classList.add("typing");

    busy = true;
    sendBtn.disabled = true;

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({message: text, history})
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Request failed.");
        }

        typing.classList.remove("typing");
        typing.textContent = data.reply;

        history.push(
            {role: "user", content: text},
            {role: "assistant", content: data.reply}
        );

        history = history.slice(-10);

        chat.scrollTop = chat.scrollHeight;

        speak(data.reply);

    } catch (error) {
        typing.classList.remove("typing");
        typing.textContent = "Sorry. " + error.message;
    } finally {
        busy = false;
        sendBtn.disabled = false;
        input.focus();
    }
}

// Send button
sendBtn.addEventListener("click", () => sendMessage());

// Enter to send
input.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Auto-resize input
input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 150) + "px";
});

// Suggestion buttons
document.querySelectorAll(".suggestion").forEach(btn => {
    btn.addEventListener("click", () => sendMessage(btn.textContent));
});

// New chat
document.getElementById("newChat").addEventListener("click", () => {
    history = [];
    chat.innerHTML = "";

    stopSpeaking();

    if (welcome) {
        chat.appendChild(welcome);
        welcome.style.display = "block";
    }
});

// Stop button
const stopBtn = document.getElementById("stopSpeakingBtn");

if (stopBtn) {
    stopBtn.addEventListener("click", stopSpeaking);
}

// Voice recognition
const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
        micBtn.classList.add("listening");
        micBtn.textContent = "◉";
    };

    recognition.onend = () => {
        micBtn.classList.remove("listening");
        micBtn.textContent = "🎙";
    };

    recognition.onerror = e => {
        document.getElementById("voiceHint").textContent =
            "VOICE ERROR: " + e.error.toUpperCase();
    };

    recognition.onresult = e => {
        const transcript = e.results[0][0].transcript;
        input.value = transcript;
        sendMessage(transcript);
    };

    micBtn.addEventListener("click", () => {
        try {
            recognition.start();
        } catch {
            recognition.stop();
        }
    });

} else {
    micBtn.disabled = true;
    micBtn.title =
        "Speech recognition is not supported. Try Edge or Chrome.";

    document.getElementById("voiceHint").textContent =
        "VOICE INPUT NOT SUPPORTED — TRY EDGE OR CHROME";
}