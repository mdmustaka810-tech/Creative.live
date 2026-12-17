# CreativeNest – public live streaming

## Setup (10 minute)
1. https://cloud.livekit.io par free account banayein, ek project banayein.
   Settings > Keys se URL, API Key, API Secret copy karein.
2. Node.js (v18+) install karein.
3. Is folder mein `.env.example` ko `.env` naam se copy karein aur values bharein.
4. Terminal mein:
       npm install
       npm start
5. Browser mein http://localhost:3000 kholein.

## Kaise use karein
- Viewers: naam daal kar "Dekhne aaiye" (login nahi chahiye), chat kar sakte hain.
- Host: naam + host password daal kar "Host ban kar aaiye", phir "Go Live".
- Invite: "Abhi yahan" list mein kisi ke aage "Invite" dabayein. Us viewer ko banner dikhega,
  "Join" dabate hi uska camera stage par aayega. "Hatao" se wapas viewer.

## Sabke liye public karna (deploy)
Camera sirf HTTPS par chalta hai (localhost chhodkar). Is folder ko Render, Railway ya Fly.io par deploy karein,
wahan same 4 environment variables set karein (.env upload na karein). Aapko public https link mil jayega.
