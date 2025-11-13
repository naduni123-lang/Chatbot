const API_KEY = "AIzaSyCzilWlvHB-t0xRwmDMGWxeY0ug7KMSmSw";
// Replace with your actual Gemini API key - this stores the API key to authenticate requests to the Gemini API.

const API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" +
  API_KEY;
// The base URL of the Gemini API used to generate content (for text-based responses).

// DOM ELEMENTS

const chatMessages = document.getElementById("chat-message");
const userInput = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");


// GENERATE AI RESPONSE

async function generateResponse(userMessage) {
  const body = {
    contents: [
      {
        role: "user",
        parts: [{ text: userMessage }]
      }
    ]
  };

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    console.log(await response.text());  // DEBUGGING
    throw new Error("Failed to fetch AI response");
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}


//  CLEAN MARKDOWN

function cleanMarkdown(text) {
  return text
    .replace(/#{1,6}\s?/g, "")
    .replace(/\*\*/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}


// ADD MESSAGE TO CHAT UI

function addMessage(message, isUser) {
  const messageElement = document.createElement("div");
  messageElement.classList.add("message");
  messageElement.classList.add(isUser ? "user-message" : "bot-message");

  const profileImage = document.createElement("img");
  profileImage.classList.add("profile-image");
  profileImage.src = isUser ? "user.jpg" : "bot.jpg";
  profileImage.alt = isUser ? "User" : "Bot";

  const messageContent = document.createElement("div");
  messageContent.classList.add("message-content");
  messageContent.textContent = message;

  messageElement.appendChild(profileImage);
  messageElement.appendChild(messageContent);

  chatMessages.appendChild(messageElement);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}


//  HANDLE INPUT

async function handleUserInput() {
  const userMessage = userInput.value.trim();

  if (!userMessage) return;

  addMessage(userMessage, true);
  userInput.value = "";
  sendButton.disabled = true;
  userInput.disabled = true;

  try {
    const botMessage = await generateResponse(userMessage);
    addMessage(cleanMarkdown(botMessage), false);
  } catch (error) {
    console.error(error);
    addMessage("Sorry, I cannot respond right now.", false);
  } finally {
    sendButton.disabled = false;
    userInput.disabled = false;
    userInput.focus();
  }
}


// EVENT LISTENER

sendButton.addEventListener("click", handleUserInput);

// Adds an event listner to the send button that calls 'handleUserInput' when clicked.

userInput.addEventListener('keypress',(e)=>{
//Adds an event listner for when a key is pressed in the input field.
    if (e.key == 'Enter' && !e.shiftKey) {
    // Checks if the 'Enter' key is pressed and shift is not held (to distinguish from Shift+Enter for newlines).
        e.preventDefault();
        // Prevents the default behavior of adding a newlines.

        handleUserInput();
        // Calls 'handleUserInput' to send the message.
    }
});

