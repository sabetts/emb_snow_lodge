// War stories + hand-painted signs (canvas 2D → WebGL textures, no assets).
const STORIES = {
  Moth: [
    "Messenger bag, no brakes, downtown at rush hour. A cab door opened in front of me — I skidded sideways down an entire block. Left a curved black line on the asphalt. Still proud of that line.",
    "Fixed gear in the city is just a conversation with momentum. You don't argue. You negotiate through the pedals.",
    "Six winters riding downtown, studded tires, minus twenty. My braid froze to my balaclava and I still beat the subway home.",
    "Rode the plains on a steel tourer with three speeds. Three! The wind pushed me sideways for two days and I sang to stay upright.",
    "Dooring, potholes, bus mirrors, tourists stepping off curbs staring at their phones — the city's a pinball machine and you're the ball. You learn to read the flippers before they move.",
    "First time on a fixie I tried to coast. It didn't appreciate that. Went over the bars at a red light in front of a whole cafe.",
    "Somebody asked why I don't ride a freewheel. I said, I'm working on my relationship with the concept of stopping.",
    "They call me Moth because I rode across the desert in the dark and the only thing that found me was the porch light of a gas station.",
    "Hail in June on a descent, sleet in October on the flats, a headwind that took my helmet off. Nobody tours for the weather. We tour through it.",
  ],
  Rusty: [
    "Pamir Highway, four thousand six hundred meters up. Hail sideways, then sun so bright the road looked like a mirror. A truck passed and the driver threw me an apple. Best apple of my life.",
    "Toured the Andes with a hand-knitted scarf and a radiator. The scarf iced at dawn, thawed at lunch, and I drank the meltwater in my coffee.",
    "A tram track ate my front wheel in the rain once. Front wheel went one way, I went the other, and my fixie kept going and folded the wheel into a taco.",
    "Rode a coastal highway for nine days of rain that never stopped. Good fenders. That's the whole story. Good fenders.",
    "Winter bikepacking: your bottle freezes at hour two, the stove barely lights, and still you get to sit on a frozen lake eating noodles, and you think, this is the best restaurant in the world.",
    "On a ferry in Vietnam a man looked at my mud-caked tourer and said, beautiful bicycle. It was the most seen I have ever felt.",
    "Ever ride a fixie over a bridge into a headwind? It's like arguing with a wall. The wall lets you win eventually.",
    "Raced a storm down the coast for sixty kilometers. Lost by about the width of my rain jacket. Would do it again tomorrow.",
  ],
  Pannier: [
    "They call me Pannier because I brought four of them on a three-day trip. I had a wardrobe. I wore one jersey.",
    "Getting doored in Lisbon: the door opened so wide I could read the passenger's watch. I bunny-hopped it. Still not sure how.",
    "The trick is to ride like you're invisible and then make sure you're never where they'd look anyway.",
    "Across Iceland the wind wasn't bad until it started to rain sideways. Then the rain was horizontal and the road was vertical and I just kept pedaling.",
    "Drop out of the clouds on a mountain road in Japan: your brake discs start to sing and the whole valley opens up beneath you. One of the great rides.",
    "Fixie in traffic means your cadence is your speedometer. When you forget, the pedals remind you.",
    "I toured from this lodge down to the coast in November. Snow on the passes, sleet in the valleys, found a hostel with a hot tub and stayed three days.",
    "Every close call ends the same way: you stop shaking, you laugh once, and then you ride on like nothing happened. That's the job.",
  ],
  Soak: [
    "Every one of these scars is from a different door. One in Berlin, one in Melbourne, one in... actually the third was a hot radiator hose, not a door. But it sounds better as a door.",
    "Crossing Patagonia we carried our bikes over a pass through shin-deep icy runoff because the road had become a river. Two days later a French couple gave us steak and we cried a little.",
    "Rode through the night on a fixie in a typhoon. The city was empty and lit up like an aquarium. Best ride I never tell anyone about.",
    "I always say you're not cold if you keep moving. Then I got off the bike in a hailstorm and my gloves froze to the handlebars. So: you're not cold until you stop.",
    "Close call with a city bus: the driver pulled out and my shoulder went through his mirror. I kept the mirror. It's in my pannier.",
    "Touring in the dry season I ran out of water and a goat herder walked me six kilometers to his cistern. We didn't share a language. We shared a cup.",
    "My heart rate on a fixie going downhill in San Francisco is a spiritual event.",
    "The hot tub is fed by the mountain. It's about the only thing up here that isn't trying to freeze you.",
  ],
  Mud: [
    "Nearly got right-hooked at a six-lane intersection on a rainy Tuesday. I stopped on the far side of the car with both feet down. He never saw me. I still ride like he's still out there.",
    "Fixies break in recognizable ways. Riding without brakes, you learn to read your knees.",
    "Winters back I rode fat tires across a frozen lake in a storm. Eight hours to do thirty kilometers. Best mechanical day of my life.",
    "The secret to touring in bad weather is a fender line that doesn't sing and a coffee pot that doesn't wait.",
    "Built this wheel from a hub I found in a snowbank. Still true. The guy who rode it headfirst into a curb doesn't know where it went.",
    "A crosswind on a pass once blew me and the bike onto the rumble strip. I steered back with body weight and thoughts.",
    "I never trust a bike that's too clean. Leaves no room in the story.",
    "Around here we ride through potholes, tram rails, and the occasional open car door. After that a snow couloir is just a calm evening.",
    "Grab a log on your way in. Fire's the only thing in this lodge that doesn't talk back.",
  ],
  Bassline: [
    "Tonight's mix: 126 beats per minute, tuned to the rattle of a loose headset.",
    "You ever ride home at four in the morning with your ears ringing and the whole city completely yours? That's the reason I do this.",
    "I got doored once so hard the sampler in my bag survived the crash. The song I wrote after is the one playing right now.",
    "Toured from here to the coast with a synth on the rear rack. Every rainstorm changed the arpeggio.",
    "This plane hasn't flown since the nineties. Now it flies at 126 beats per minute, one night at a time. I'm working on a longer flight plan.",
    "Somebody left a fixie outside the cargo door five winters ago. I keep a pump strapped to it in case the owner comes back.",
    "The trick to riding a fixie in the city: see everything, commit to nothing.",
    "Played a set in a blizzard once when the power went out. Kept the beat on a bike frame with a wrench. The whole room danced by candlelight.",
  ],
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
function wrapText(ctx, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
function spaced(ctx, text, x, y, spacing, align) {
  const oldAlign = ctx.textAlign, oldSp = ctx.letterSpacing;
  ctx.letterSpacing = spacing + 'px';
  ctx.textAlign = align === 'center' ? 'center' : 'left';
  ctx.fillText(text, align === 'center' ? x + spacing / 2 : x, y);
  ctx.letterSpacing = oldSp; ctx.textAlign = oldAlign;
}
function plankBg(ctx, w, h, base, border) {
  ctx.fillStyle = base; rr(ctx, 4, 4, w - 8, h - 8, 16); ctx.fill();
  ctx.strokeStyle = border; ctx.lineWidth = 8; rr(ctx, 8, 8, w - 16, h - 16, 14); ctx.stroke();
  ctx.globalAlpha = 0.12; ctx.fillStyle = '#000';
  for (let i = 1; i < 4; i++) ctx.fillRect(10, (h / 4) * i, w - 20, 3);
  ctx.globalAlpha = 1;
}

const SIGN_DRAW = {
  lodge(c, w, h) {
    const ctx = c.getContext('2d');
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255,150,40,0.95)'; ctx.shadowBlur = 34;
    ctx.font = '900 172px "Arial Black", Impact, sans-serif';
    ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(8,20,30,0.9)'; ctx.strokeText('EMB', 34, h * 0.42);
    const grad = ctx.createLinearGradient(0, 20, 0, h * 0.7); grad.addColorStop(0, '#fff6c8'); grad.addColorStop(0.55, '#ffd23a'); grad.addColorStop(1, '#ff8a1e');
    ctx.fillStyle = grad; ctx.fillText('EMB', 34, h * 0.42);
    // electric bolts
    ctx.shadowColor = 'rgba(60,210,255,0.95)'; ctx.shadowBlur = 20; ctx.strokeStyle = '#7fe4ff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const [bx, by] of [[402, 44], [408, 128], [616, 38]]) {
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 26, by + 4); ctx.lineTo(bx + 9, by + 28); ctx.lineTo(bx + 36, by + 30); ctx.lineTo(bx - 4, by + 68); ctx.lineTo(bx + 8, by + 38); ctx.lineTo(bx - 12, by + 34); ctx.closePath(); ctx.stroke();
    }
    ctx.shadowColor = 'rgba(60,200,255,0.9)'; ctx.shadowBlur = 18;
    ctx.font = '700 50px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = '#a8efff';
    spaced(ctx, 'ELECTRIC MOON BANANAS', 512, h * 0.8, 9, 'center');
    // little banana
    ctx.shadowBlur = 10; ctx.shadowColor = 'rgba(255,220,90,0.7)'; ctx.strokeStyle = '#ffe15a'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.arc(880, h * 0.33, 54, 0.35, 2.55); ctx.stroke();
  },
  wood(c, w, h) {
    const ctx = c.getContext('2d');
    plankBg(ctx, w, h, '#4b2f18', '#2a190c');
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-0.025);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 92px "Comic Sans MS", "Trebuchet MS", cursive, sans-serif';
    ctx.fillStyle = '#f3e3c2'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 4;
    ctx.fillText('FIREWOOD', 0, -2);
    ctx.restore();
  },
  bikes(c, w, h) {
    const ctx = c.getContext('2d');
    plankBg(ctx, w, h, '#1d2a26', '#0d1512');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 84px "Arial Black", Impact, sans-serif';
    ctx.fillStyle = '#f7dfa0'; ctx.shadowColor = 'rgba(255,170,60,0.55)'; ctx.shadowBlur = 14;
    ctx.fillText('THE HERD', 0 + w / 2, h * 0.42);
    ctx.shadowBlur = 0; ctx.font = '700 30px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#8fe3d8';
    spaced(ctx, 'FIXIES · TOURERS · WINTER BEASTS', w / 2, h * 0.79, 4, 'center');
  },
  raveOut(c, w, h) {
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e9b322'; rr(ctx, 4, 4, w - 8, h - 8, 14); ctx.fill();
    ctx.fillStyle = '#0d1424'; ctx.fillRect(4, 12, w - 8, 16); ctx.fillRect(4, h - 28, w - 8, 16);
    // stripes from banana logo
    ctx.fillStyle = '#0d1424';
    ctx.beginPath(); ctx.arc(w - 96, h / 2, 62, 0.5, 2.6); ctx.lineWidth = 26; ctx.strokeStyle = '#0d1424'; ctx.stroke();
    ctx.beginPath(); ctx.arc(w - 112, h / 2 + 6, 62, 0.5, 2.6); ctx.lineWidth = 14; ctx.strokeStyle = '#1d8f95'; ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = 'italic 900 118px "Arial Black", Impact, sans-serif';
    ctx.fillStyle = '#0d1424'; ctx.fillText('EMB AIR', 36, h * 0.44);
    ctx.font = '700 36px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#7a1414';
    spaced(ctx, 'AIRBORNE RAVE CABIN · EST. WHENEVER', 44, h * 0.8, 4, 'left');
  },
  raveIn(c, w, h) {
    const ctx = c.getContext('2d');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'italic 900 128px "Arial Black", Impact, sans-serif';
    ctx.shadowColor = '#ff3fd0'; ctx.shadowBlur = 30; ctx.fillStyle = '#ff8fe6'; ctx.fillText('EMB AIR', w / 2, h * 0.42);
    ctx.shadowColor = '#39e6ff'; ctx.shadowBlur = 16; ctx.font = '700 40px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#b6f4ff';
    spaced(ctx, 'FLY THE NIGHT', w / 2, h * 0.82, 10, 'center');
  },
  coffee(c, w, h) {
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e8dcc3'; rr(ctx, 6, 6, w - 12, h - 12, 22); ctx.fill();
    ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 8; rr(ctx, 12, 12, w - 24, h - 24, 18); ctx.stroke();
    // steam curls sit above the word, clear of the glyphs
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const sx of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(w / 2 + sx, 42); ctx.quadraticCurveTo(w / 2 + sx + 8, 34, w / 2 + sx, 26); ctx.stroke(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 62px Georgia, serif'; ctx.fillStyle = '#4a2a12';
    ctx.fillText('COFFEE', w / 2, h * 0.47);
    ctx.font = 'italic 700 21px Georgia, serif'; ctx.fillStyle = '#7a4a22';
    ctx.fillText('wood-fired · boil it yourself', w / 2, h * 0.8);
  },
};
function makeSignCanvas(id) {
  const sizes = { lodge: [1024, 288], wood: [640, 208], bikes: [768, 176], raveOut: [1024, 240], raveIn: [768, 192], coffee: [512, 176], vrHelp: [1024, 560], desktopHelp: [1024, 560], trophy: [512, 88] };
  const [w, h] = sizes[id] || [512, 160];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  if (SIGN_DRAW[id]) SIGN_DRAW[id](c, w, h);
  return c;
}
function makeSpeechCanvas(name, text) {
  // 768px wide keeps the synchronous canvas redraw cheap while the bubble still covers ~1.3 m in world
  const W = 768, FONT = 'italic 600 42px Georgia, "Times New Roman", serif', ctx0 = document.createElement('canvas').getContext('2d');
  ctx0.font = FONT;
  const lines = wrapText(ctx0, text, W - 100);
  const lh = 54, H = 84 + lines.length * lh + 40;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(10,12,18,0.84)'; rr(ctx, 10, 8, W - 20, H - 44, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.34)'; ctx.lineWidth = 3; rr(ctx, 10, 8, W - 20, H - 44, 26); ctx.stroke();
  // tail
  ctx.fillStyle = 'rgba(10,12,18,0.84)'; ctx.beginPath(); ctx.moveTo(W / 2 - 20, H - 38); ctx.lineTo(W / 2, H - 4); ctx.lineTo(W / 2 + 20, H - 38); ctx.closePath(); ctx.fill();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.font = '700 24px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = '#ffc76a';
  spaced(ctx, name.toUpperCase(), 38, 42, 4, 'left');
  ctx.strokeStyle = 'rgba(255,199,106,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(38, 64); ctx.lineTo(W - 38, 64); ctx.stroke();
  ctx.font = FONT; ctx.fillStyle = '#f6ecd9';
  for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], 38, 96 + i * lh);
  return c;
}

const TROPHY_CAPTION = 'Ruminantia Bicycalis';
SIGN_DRAW.trophy = function(c, w, h) {
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b98a3d'; rr(ctx, 4, 4, w - 8, h - 8, 12); ctx.fill();
  ctx.strokeStyle = '#6b4a1c'; ctx.lineWidth = 5; rr(ctx, 7, 7, w - 14, h - 14, 10); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'italic 700 27px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#2b1b09';
  ctx.fillText(TROPHY_CAPTION, w / 2, h / 2 + 1);
};

// ---------- mode-specific help ----------
const HELP_DESKTOP_ROWS = [
  ['MOVE / LOOK', 'WASD or arrows · mouse'],
  ['RUN', 'double-tap W or hold Shift'],
  ['GRAB / CARRY', 'hold right-click, E or F · Q left hand'],
  ['USE / TIP', 'left-click'],
  ['RAISE TO SIP', 'Space · mouse wheel pushes/pulls'],
];
const HELP_DESKTOP = HELP_DESKTOP_ROWS.map(r => r[0] + ' ' + r[1]).join(' / ');
const HELP_XR_ROWS = [
  ['TRIGGER', 'activate · tip kettle · aim laser · press again off-target to hide it'],
  ['SQUEEZE', 'hand-grab near · laser on: aimed tether-grab · release drops'],
  ['STICKS', 'move · snap-turn · tethered: forward/back push-pull, left/right spin'],
  ['ONE HAND HOLDS', 'the other stick moves you any direction'],
];
const HELP_XR = HELP_XR_ROWS.map(r => r[0] + ' ' + r[1]).join(' / ');
const DEATH_PROMPT_DESKTOP = 'CLICK TO GET BACK UP';
const DEATH_PROMPT_XR = 'PULL TRIGGER TO GET BACK UP';
SIGN_DRAW.vrHelp = function(c, w, h) {
  const ctx = c.getContext('2d');
  plankBg(ctx, w, h, '#3a2818', '#1b1009');
  ctx.fillStyle = 'rgba(8,7,6,0.62)'; rr(ctx, 26, 26, w - 52, h - 52, 14); ctx.fill();
  ctx.strokeStyle = '#c89945'; ctx.lineWidth = 5; rr(ctx, 26, 26, w - 52, h - 52, 14); ctx.stroke();
  for (const [rx, ry] of [[42, 42], [w - 42, 42], [42, h - 42], [w - 42, h - 42]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 7, 0, TAU); ctx.fillStyle = '#d9ad5b'; ctx.fill();
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255,190,90,0.55)'; ctx.shadowBlur = 10;
  ctx.font = '700 40px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = '#ffd98a';
  spaced(ctx, 'VR CONTROLS', 56, 72, 7, 'left');
  ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(200,153,69,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(56, 108); ctx.lineTo(w - 56, 108); ctx.stroke();
  let y = 156;
  for (const [label, desc] of HELP_XR_ROWS) {
    ctx.font = 'italic 600 27px Georgia, "Times New Roman", serif';
    const lines = wrapText(ctx, desc, w - 310 - 60);
    ctx.font = '700 24px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = '#9fe8ff';
    ctx.fillText(label, 56, y + 3);
    ctx.font = 'italic 600 27px Georgia, "Times New Roman", serif'; ctx.fillStyle = '#f6ecd9';
    for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], 310, y + 3 + i * 33);
    y += Math.max(64, 30 + lines.length * 33);
  }
};
SIGN_DRAW.desktopHelp = function(c, w, h) {
  const ctx = c.getContext('2d');
  plankBg(ctx, w, h, '#33231a', '#170e09');
  ctx.fillStyle = 'rgba(8,7,6,0.62)'; rr(ctx, 26, 26, w - 52, h - 52, 14); ctx.fill();
  ctx.strokeStyle = '#b9873c'; ctx.lineWidth = 5; rr(ctx, 26, 26, w - 52, h - 52, 14); ctx.stroke();
  for (const [rx, ry] of [[42, 42], [w - 42, 42], [42, h - 42], [w - 42, h - 42]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 7, 0, TAU); ctx.fillStyle = '#d2a04a'; ctx.fill();
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255,190,90,0.55)'; ctx.shadowBlur = 10;
  ctx.font = '700 40px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = '#ffd98a';
  spaced(ctx, 'DESKTOP CONTROLS', 56, 72, 6, 'left');
  ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(185,135,60,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(56, 108); ctx.lineTo(w - 56, 108); ctx.stroke();
  let y = 156;
  for (const [label, desc] of HELP_DESKTOP_ROWS) {
    ctx.font = 'italic 600 27px Georgia, "Times New Roman", serif';
    const lines = wrapText(ctx, desc, w - 320 - 60);
    ctx.font = '700 24px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = '#9fe8ff';
    ctx.fillText(label, 56, y + 3);
    ctx.font = 'italic 600 27px Georgia, "Times New Roman", serif'; ctx.fillStyle = '#f6ecd9';
    for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], 320, y + 3 + i * 33);
    y += Math.max(62, 30 + lines.length * 33);
  }
};
const NICHE_TEXT = 'niche';
function makeNicheCanvas() {
  const W = 384, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'italic 900 104px "Trebuchet MS", "Arial Black", sans-serif';
  ctx.fillStyle = '#171310';
  ctx.fillText(NICHE_TEXT, W / 2, H / 2 + 4);
  return c;
}
