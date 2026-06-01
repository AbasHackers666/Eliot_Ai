function start(){
document.getElementById("intro").style.display="none";
document.getElementById("login").style.display="flex";
}

async function register(){

const name = document.getElementById("name").value;
const family = document.getElementById("family").value;
const phone = document.getElementById("phone").value;

if(!name || !family || !phone){
alert("همه فیلدها را پر کن");
return;
}

// رفتن به چت
document.getElementById("login").style.display="none";
document.getElementById("chat").style.display="flex";
}

async function send(){

const input = document.getElementById("input");
const text = input.value.trim();

if(!text) return;

// پیام کاربر
document.getElementById("messages").innerHTML +=
`<div class="msg-user">${text}</div>`;

// پاک کردن input
input.value = "";

// اسکرول پایین
document.getElementById("messages").scrollTop = 999999;

// ⏳ typing
const typingId = "typingMsg";
document.getElementById("messages").innerHTML +=
`<div class="msg-bot" id="${typingId}">⏳ در حال تایپ...</div>`;

try{

const res = await fetch("/chat",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({message:text})
});

const data = await res.json();

// حذف typing
const typing = document.getElementById(typingId);
if(typing) typing.remove();

// جواب AI
document.getElementById("messages").innerHTML +=
`<div class="msg-bot">${data.reply}</div>`;

// اسکرول پایین
document.getElementById("messages").scrollTop = 999999;

}catch(e){

const typing = document.getElementById(typingId);
if(typing) typing.remove();

document.getElementById("messages").innerHTML +=
`<div class="msg-bot">❌ خطا در اتصال</div>`;
}

}
