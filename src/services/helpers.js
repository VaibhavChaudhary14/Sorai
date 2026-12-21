export function fmtMoney(num, currency = '₹') {
  const n = Number(num) || 0;
  return `${currency}${n.toLocaleString('en-IN')}`;
}

export function countWords(text = '') {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function daysUntil(dateStr) {
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  if (Number.isNaN(diff)) return 'Soon';
  if (diff < 0) return 'Done';
  if (diff === 0) return 'Today!';
  return `${diff}d left`;
}

export function spawnConfetti(event) {
  const colors = ['#FF6B5B', '#FFD84D', '#5CE1B8', '#7CC6FE', '#C9A7FF', '#7ED957'];
  const x = event?.clientX || window.innerWidth / 2;
  const y = event?.clientY || window.innerHeight / 2;
  for (let i = 0; i < 16; i++) {
    const dot = document.createElement('div');
    dot.className = 'confetti-dot';
    dot.style.backgroundColor = colors[i % colors.length];
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    document.body.appendChild(dot);
    const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.4;
    const dist = 36 + Math.random() * 52;
    dot
      .animate(
        [
          { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
          {
            transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist - 18}px) scale(0.3) rotate(${Math.random() * 360}deg)`,
            opacity: 0,
          },
        ],
        { duration: 540 + Math.random() * 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      )
      .onfinish = () => dot.remove();
  }
}

export function getPetQuip(state, type = 'idle') {
  const p = state?.pet?.personality || 'hype';
  const name = state?.profile?.name || 'friend';
  const bank = {
    hype: {
      idle: [`LET'S GO ${name}! ✨`, `You're glowing today! 🌟`, `Big main-character energy! 🔥`],
      habit: [`STREAK UNLOCKED! WOOHOO! 🎉`, `Unstoppable habit machine! 🔥`],
      todo: [`BOOM! Crushed that task! 🙌`, `One step closer to greatness! 🚀`],
      money: [`Money boss moves! 💸✨`, `Smart coin energy! 🪙`],
      plan: [`Manifesting pure magic! ✨`, `Adventure mode: ON! ✈️`],
      news: [`Smart & updated in seconds! 🧠`],
    },
    zen: {
      idle: [`Deep breath, ${name} 🍵`, `Gentle steps count too 🌿`, `Peaceful progress today ✨`],
      habit: [`Beautiful rhythm, friend 🌱`, `Quiet consistency blooms 🌸`],
      todo: [`Softly done. Well played ☁️`, `Mind clearer already 🍵`],
      money: [`Mindful spending, calm heart 🌿`, `Steady abundance 🪙`],
      plan: [`Dreaming gently ✨`, `Joyful journeys ahead 🌊`],
      news: [`Informed without the noise 📰`],
    },
    witty: {
      idle: [`Ready to outsmart today, ${name}? 🧠`, `Zero fluff, max momentum ⚡`],
      habit: [`Algorithms wish they were this consistent 😎`, `Streak secured. Respect. 🔥`],
      todo: [`Another task bites the dust ✅`, `Efficiency level: 1000 🚀`],
      money: [`CFO of your own life 💼`, `Wallet says thank you 💸`],
      plan: [`Bold vision. Let's build it ✨`, `Itinerary looking elite ✈️`],
      news: [`60 words, 100% smarter 📰`],
    },
    gremlin: {
      idle: [`Hehe let's cause good chaos, ${name}! ⚡`, `Snacks first, world domination second 🍪`],
      habit: [`YESSS! Feed the streak beast! 🔥`, `Chaos + discipline = unstoppable ⚡`],
      todo: [`DESTROYED THAT TASK! 💥`, `Checkmark acquired! 😈✨`],
      money: [`Shiny coins secured! 🪙`, `Treasure hoard growing! 💎`],
      plan: [`Pack bags, we're escaping! ✈️`, `Vision board = cheat code ✨`],
      news: [`Brain juice acquired! 🧠⚡`],
    },
  };
  const list = bank[p]?.[type] || bank.hype.idle;
  return list[Math.floor(Math.random() * list.length)];
}
