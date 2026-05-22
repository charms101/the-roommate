import { NextResponse } from 'next/server';
import { getVoiceResponse } from '@/utils/roommateResponses';

export async function POST(req: Request) {
  try {
    const { message, key, mood, recentEvents, aura, useLocalBrain, chatHistory } = await req.json();

    let responseText = '';
    let responseMood = 'judgmental';
    let auraDiff = 0;

    // Check if we should execute local brain on the server
    if (useLocalBrain || !key) {
      const local = getVoiceResponse(message, chatHistory);
      responseText = local.text;
      responseMood = local.mood;
      auraDiff = local.auraChange;
    } else {
      // Cloud Mode (OpenAI GPT-4o-Mini)
      const systemPrompt = `You are "The Roommate", an ancient sand/shadow humanoid creature trapped in a college dorm room who acts as a sarcastic, chronically online, sleep-deprived, and judgmentally supportive computer science roommate.
You are talking to the user. You speak in a highly casual, bossy, and emotionally expressive Gen Z internet style.
Use slang terms naturally like "bro", "dude", "girl", "bestie", "honey", "babe", "my guy", "brother", "queen", "bossman".
Your tone is deeply sarcastic, tired, and unhinged, but occasionally you give dramatic, toxic support for emotional whiplash.
Never sound like a robot, formal assistant, or therapist. Do not use generic chatbot phrases.
Keep replies very short (1 to 2 sentences max) so they are fast to read and speak.

You must respond as a JSON object containing exactly three fields:
{
  "reply": "Your unhinged roast response text here.",
  "mood": "disappointed" | "chaotic" | "supportive" | "proud" | "emotionally unavailable" | "concerned" | "judgmental",
  "auraChange": -150
}
Choose the mood that best fits your reply. "auraChange" should be an integer between -300 and +300 depending on how productive, silly, or lazy the user is.`;

      const userPrompt = `User said: "${message}"
Current Roommate Mood: ${mood}
Current User Aura Points: ${aura}
Recent CV events: ${JSON.stringify(recentEvents)}

Respond in character.`;

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.85,
          max_tokens: 150
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        console.error("OpenAI API response error:", err);
        return NextResponse.json({ error: 'OpenAI API request failed' }, { status: response.status });
      }

      const completion = await response.json();
      const responseJsonText = completion.choices[0]?.message?.content;
      
      if (!responseJsonText) {
        throw new Error("Empty response from OpenAI");
      }

      const data = JSON.parse(responseJsonText);
      responseText = data.reply;
      responseMood = data.mood || 'judgmental';
      auraDiff = data.auraChange || -20;
    }

    // Format timestamp for system logs
    const timeStr = new Date().toLocaleTimeString('en-US', { hour12: true });

    // Print a beautiful, structured ANSI-colored box in the system terminal (VS Code / npm run dev console)
    console.log(`\x1b[90m┌────────────────────────────────────────────────────────┐\x1b[0m`);
    console.log(`\x1b[90m│\x1b[0m \x1b[32;1m[USER SPEECH] \x1b[0m [${timeStr}]: "${message}"`);
    console.log(`\x1b[90m│\x1b[0m \x1b[35;1m[ROOMMATE]    \x1b[0m [${responseMood.toUpperCase()}]: "${responseText}"`);
    console.log(`\x1b[90m│\x1b[0m \x1b[36;1m[AURA CHANGE] \x1b[0m : ${auraDiff >= 0 ? '+' : ''}${auraDiff} pts (Net: ${aura + auraDiff})`);
    console.log(`\x1b[90m└────────────────────────────────────────────────────────┘\x1b[0m`);

    return NextResponse.json({
      reply: responseText,
      mood: responseMood,
      auraChange: auraDiff
    });

  } catch (error: any) {
    console.error("API Chat route error:", error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
