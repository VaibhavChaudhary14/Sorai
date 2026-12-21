import { PET_PERSONALITIES } from '../assets/pets';

export async function generatePetDailyNoteText(state) {
  const ck = state.yesterdayCheckin;
  const doneHabits = state.habits.filter((h) => h.completedToday).length;
  const doneTodos = state.todos.filter((t) => t.done).length;
  const petName = state.pet.name;
  const userName = state.profile.name;
  const pObj = PET_PERSONALITIES.find((p) => p.id === state.pet.personality) || PET_PERSONALITIES[0];
  const activeVision = state.visions.find((v) => v.status !== 'Manifested ✨')?.title || 'your big dreams';

  const systemPrompt = `You are ${petName}, a whimsical virtual pet companion with a "${pObj.label}" personality (${pObj.desc}) inside DoodleDaily. Write a warm, personalized morning note to ${userName} (2-3 sentences, max 55 words, 2 emojis) reflecting on how yesterday went and encouraging them for today.`;
  const userPrompt = `User role: ${state.profile.role}, focus: ${state.profile.focus}, rhythm: ${state.profile.rhythm}. Yesterday's mood: ${ck.mood} (${ck.moodEmoji}), energy: ${ck.energy}/5, win: "${ck.win || 'showed up'}", note: "${ck.note || 'none'}". Today: ${doneHabits}/${state.habits.length} habits done, ${doneTodos}/${state.todos.length} tasks done, active vision: "${activeVision}".`;

  let generatedText = '';
  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
    const payload = {
      contents: [{ parts: [{ text: userPrompt }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
    };

    if (apiKey) {
      let response = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        response = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (response.ok) break;
        await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, attempt)));
      }
      if (response && response.ok) {
        const data = await response.json();
        generatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
      }
    }
  } catch {
    // Fall back to offline note below
  }

  if (!generatedText) {
    const moodLine =
      ck.energy <= 2
        ? `After a low-battery ${ck.mood.toLowerCase()} day, let's take today super gently, ${userName}.`
        : `Love that ${ck.mood.toLowerCase()} energy (${ck.energy}/5) from yesterday, ${userName}!`;
    const winLine = ck.win
      ? `Still cheering for "${ck.win}"!`
      : `Showing up yesterday already counts as a huge win!`;
    generatedText = `${petName} here! ${moodLine} ${winLine} Take one playful step toward "${activeVision}" today ✨🐾`;
  }

  return generatedText;
}
