// The Last Light of Marrow Bay — the whole story in one file: its scenes and how
// they are painted, its hotspots and what they do, its items, its gull who
// remembers, and the three puzzles that relight the lamp. The engine (world.js,
// render.js) only ever reads this file, so a new story is a new story.js.
//
// The API handed to every hotspot action:
//   say(speaker, lines)  open a dialogue box;  narrate(line)  one narration line
//   addItem(id) / removeItem(id) / hasItem(id)   flag(name) / hasFlag(name)
//   solve()  one more puzzle solved   go(sceneId)   win()   sfx(name)

export const STORY = {
  title: 'The Last Light of Marrow Bay',
  subtitle: 'a point-and-click tale of one keeper, one gull, and a lamp gone dark',
  intro: [
    'Three nights the great lamp has been dark, and three ships have turned away from the bay.',
    'Bram the keeper has one evening left to relight it — before the storm eats the coast.',
  ],
  totalPuzzles: 3,
  startScene: 'lamp',
  startX: 640,

  palette: {
    wall: '#16283e', wallDark: '#0d1a2c', floor: '#3a2c1e', floorLine: '#2a1f14',
    sky: '#0a1424', sea: '#123049', cliff: '#1c2b3a', path: '#4a3d2c',
    brass: '#c9973f', brassDark: '#8a6a26', glass: '#bcd8e8',
    lampGlow: '#ffd27a', lampHot: '#fff3c4',
    text: '#f2e8d5', muted: '#b8ab8d', panel: '#101c2e', panelEdge: '#c9973f',
    panelText: '#f2e8d5', panelMuted: '#b8ab8d',
    accent: '#ffd27a', danger: '#e5534b',
  },

  // ---- the character: Bram, the keeper, drawn by silhouette ----
  player: {
    name: 'Bram',
    draw(ctx, x, groundY, dir, walking, t) {
      const bob = walking ? Math.sin(t * 11) * 2 : 0;
      const legSwing = walking ? Math.sin(t * 11) * 7 : 0;
      ctx.save();
      ctx.translate(x, groundY + bob);
      ctx.scale(dir, 1);
      // legs and boots
      ctx.fillStyle = '#2c2118';
      ctx.fillRect(-11 + legSwing * 0.4, -26, 9, 26);
      ctx.fillRect(2 - legSwing * 0.4, -26, 9, 26);
      ctx.fillStyle = '#1a130c';
      ctx.fillRect(-13 + legSwing * 0.4, -5, 13, 5);
      ctx.fillRect(0 - legSwing * 0.4, -5, 13, 5);
      // oilskin coat, mustard yellow, flared
      ctx.fillStyle = '#b98a2e';
      ctx.beginPath();
      ctx.moveTo(-16, -78);
      ctx.quadraticCurveTo(-20, -30, -14, -24);
      ctx.lineTo(14, -24);
      ctx.quadraticCurveTo(20, -30, 16, -78);
      ctx.quadraticCurveTo(0, -84, -16, -78);
      ctx.fill();
      ctx.fillStyle = '#8a6a26';
      ctx.fillRect(-16, -52, 32, 4);
      // arm holding the lantern forward
      ctx.strokeStyle = '#b98a2e';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(10, -66);
      ctx.lineTo(26, -52);
      ctx.stroke();
      // head, beard, beanie
      ctx.fillStyle = '#e8b88a';
      ctx.beginPath();
      ctx.arc(0, -92, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8e8e8';
      ctx.beginPath();
      ctx.arc(4, -82, 9, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#3a2c1e';
      ctx.beginPath();
      ctx.arc(0, -97, 13, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-13, -100, 26, 6);
      // the hand lantern, glowing
      const glow = ctx.createRadialGradient(30, -46, 2, 30, -46, 26);
      glow.addColorStop(0, 'rgba(255, 210, 122, 0.9)');
      glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(30, -46, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c9973f';
      ctx.fillRect(25, -56, 10, 16);
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(27, -53, 6, 10);
      ctx.restore();
    },
  },

  // ---- items: name, inventory icon painter, description ----
  items: {
    fish: {
      name: 'Smoked Fish',
      desc: 'Salty, smoky, and — to a gull — irresistible.',
      draw(ctx, x, y, s) {
        ctx.fillStyle = '#c8ccd4';
        ctx.beginPath();
        ctx.ellipse(x, y, 26 * s, 9 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + 22 * s, y);
        ctx.lineTo(x + 34 * s, y - 9 * s);
        ctx.lineTo(x + 34 * s, y + 9 * s);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5a6068';
        ctx.beginPath();
        ctx.arc(x - 14 * s, y - 2 * s, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
      },
    },
    oilcan: {
      name: 'Oil Can',
      desc: 'Heavy with lamp oil. The lamp drinks a full can.',
      draw(ctx, x, y, s) {
        ctx.fillStyle = '#b03a2e';
        ctx.fillRect(x - 18 * s, y - 10 * s, 34 * s, 22 * s);
        ctx.fillStyle = '#7c281e';
        ctx.fillRect(x - 18 * s, y - 14 * s, 34 * s, 6 * s);
        ctx.strokeStyle = '#7c281e';
        ctx.lineWidth = 4 * s;
        ctx.beginPath();
        ctx.moveTo(x + 16 * s, y - 8 * s);
        ctx.lineTo(x + 28 * s, y - 20 * s);
        ctx.stroke();
        ctx.fillStyle = '#ffd27a';
        ctx.beginPath();
        ctx.arc(x - 4 * s, y + 2 * s, 4 * s, 0, Math.PI * 2);
        ctx.fill();
      },
    },
    matches: {
      name: 'Box of Matches',
      desc: 'Dry matches. One spark is all the lamp needs.',
      draw(ctx, x, y, s) {
        ctx.fillStyle = '#3f6fb5';
        ctx.fillRect(x - 20 * s, y - 12 * s, 40 * s, 24 * s);
        ctx.fillStyle = '#f2e8d5';
        ctx.fillRect(x - 20 * s, y - 12 * s, 40 * s, 7 * s);
        ctx.fillStyle = '#c9973f';
        for (let i = 0; i < 3; i += 1) {
          ctx.fillRect(x - 14 * s + i * 12 * s, y - 2 * s, 3 * s, 16 * s);
          ctx.fillStyle = '#e5534b';
          ctx.beginPath();
          ctx.arc(x - 12.5 * s + i * 12 * s, y - 3 * s, 3 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#c9973f';
        }
      },
    },
    brasskey: {
      name: 'Brass Key',
      desc: 'Small, bright, and warm from the gull\'s nest.',
      draw(ctx, x, y, s) {
        ctx.strokeStyle = '#c9973f';
        ctx.lineWidth = 5 * s;
        ctx.beginPath();
        ctx.arc(x - 12 * s, y, 10 * s, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 2 * s, y);
        ctx.lineTo(x + 26 * s, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 18 * s, y);
        ctx.lineTo(x + 18 * s, y + 9 * s);
        ctx.moveTo(x + 26 * s, y);
        ctx.lineTo(x + 26 * s, y + 9 * s);
        ctx.stroke();
      },
    },
  },

  win: {
    title: 'The Light Is Lit',
    lines: [
      'The great lamp catches, flares, and throws its beam across the bay —',
      'three ships turn back toward the harbour, and the storm finds no one to take.',
      'Pippin the gull lands on Bram\'s shoulder, as if he had lit it himself.',
    ],
  },

  // ---- scenes ----
  scenes: [
    {
      id: 'lamp',
      name: 'The Lamp Room',
      paint(ctx, W, H, S, t) {
        const P = STORY.palette;
        // wall
        const wall = ctx.createLinearGradient(0, 0, 0, H);
        wall.addColorStop(0, P.wall);
        wall.addColorStop(1, P.wallDark);
        ctx.fillStyle = wall;
        ctx.fillRect(0, 0, W, H);
        // round windows with the night sea
        for (const wx of [180, 640, 1100]) {
          ctx.fillStyle = '#050a14';
          ctx.beginPath();
          ctx.arc(wx, 180, 92, 0, Math.PI * 2);
          ctx.fill();
          const sky = ctx.createLinearGradient(0, 90, 0, 270);
          sky.addColorStop(0, '#0a1424');
          sky.addColorStop(0.7, '#123049');
          sky.addColorStop(1, '#1d4a63');
          ctx.fillStyle = sky;
          ctx.beginPath();
          ctx.arc(wx, 180, 82, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f2e8d5';
          for (const [sx, sy] of [[-40, -40], [20, -55], [45, -20], [-15, 10], [55, 25]]) {
            ctx.fillRect(wx + sx, 180 + sy, 3, 3);
          }
          ctx.fillStyle = '#e8e0c8';
          ctx.beginPath();
          ctx.arc(wx + 30, 180 - 45, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = P.brassDark;
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.arc(wx, 180, 88, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = P.brassDark;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(wx - 82, 180);
          ctx.lineTo(wx + 82, 180);
          ctx.moveTo(wx, 98);
          ctx.lineTo(wx, 262);
          ctx.stroke();
        }
        // floor boards (the scene ends at the dialogue box, y 470)
        ctx.fillStyle = P.floor;
        ctx.fillRect(0, 380, W, 90);
        ctx.fillStyle = P.floorLine;
        for (let y = 398; y < 470; y += 22) ctx.fillRect(0, y, W, 3);
        // the great lamp, centre
        const lit = S.flags.lampLit;
        const lampX = 640;
        if (lit) {
          const glow = ctx.createRadialGradient(lampX, 300, 10, lampX, 300, 420);
          glow.addColorStop(0, 'rgba(255, 210, 122, 0.55)');
          glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, W, H);
          // the sweeping beam
          ctx.save();
          ctx.translate(lampX, 300);
          ctx.rotate(Math.sin(t * 0.5) * 0.5);
          const beam = ctx.createLinearGradient(0, 0, 640, 0);
          beam.addColorStop(0, 'rgba(255, 243, 196, 0.5)');
          beam.addColorStop(1, 'rgba(255, 243, 196, 0)');
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(0, -26);
          ctx.lineTo(640, -110);
          ctx.lineTo(640, 110);
          ctx.lineTo(0, 26);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#2a2f38';
        ctx.fillRect(lampX - 130, 430, 260, 40);
        ctx.fillStyle = P.brass;
        ctx.fillRect(lampX - 100, 250, 200, 30);
        ctx.fillRect(lampX - 110, 400, 220, 30);
        ctx.fillStyle = lit ? P.lampHot : P.glass;
        ctx.fillRect(lampX - 92, 282, 184, 116);
        ctx.strokeStyle = P.brassDark;
        ctx.lineWidth = 6;
        for (let i = -1; i <= 1; i += 1) {
          ctx.beginPath();
          ctx.moveTo(lampX + i * 62, 282);
          ctx.lineTo(lampX + i * 62, 398);
          ctx.stroke();
        }
        ctx.fillStyle = P.brass;
        ctx.beginPath();
        ctx.moveTo(lampX - 100, 250);
        ctx.lineTo(lampX + 100, 250);
        ctx.lineTo(lampX + 60, 210);
        ctx.lineTo(lampX - 60, 210);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = S.flags.hatchOpen ? '#1a2a1a' : P.brassDark;
        ctx.fillRect(lampX - 24, 300, 48, 60);
        ctx.fillStyle = '#e8e0c8';
        ctx.font = '13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(S.flags.hatchOpen ? 'hatch open' : 'hatch locked', lampX, 452);
        // shelf with the oil can, far left under the gull's window
        ctx.fillStyle = '#5a4026';
        ctx.fillRect(40, 380, 140, 12);
        if (!S.flags.tookOil) {
          ctx.fillStyle = '#b03a2e';
          ctx.fillRect(95, 342, 44, 38);
          ctx.fillStyle = '#7c281e';
          ctx.fillRect(95, 334, 44, 10);
        }
        // table with the matchbox
        ctx.fillStyle = '#5a4026';
        ctx.fillRect(960, 400, 190, 14);
        ctx.fillRect(980, 414, 12, 56);
        ctx.fillRect(1118, 414, 12, 56);
        if (!S.flags.tookMatches) {
          ctx.fillStyle = '#3f6fb5';
          ctx.fillRect(1020, 372, 52, 28);
          ctx.fillStyle = '#f2e8d5';
          ctx.fillRect(1020, 372, 52, 9);
        }
        // the gull's nest on the left window ledge
        ctx.strokeStyle = '#6b4e2e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(180, 292, 46, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(180, 292, 34, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();
        // Pippin the gull, perched
        const gy = 262 + Math.sin(t * 2) * 2;
        ctx.fillStyle = '#eef1f5';
        ctx.beginPath();
        ctx.ellipse(180, gy, 30, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        // folded wing
        ctx.fillStyle = '#c8ccd4';
        ctx.beginPath();
        ctx.ellipse(176, gy + 2, 20, 9, -0.25, 0, Math.PI * 2);
        ctx.fill();
        // tail
        ctx.fillStyle = '#c8ccd4';
        ctx.beginPath();
        ctx.moveTo(152, gy + 4);
        ctx.lineTo(138, gy + 12);
        ctx.lineTo(154, gy + 12);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(202, gy - 14, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8a13c';
        ctx.beginPath();
        ctx.moveTo(210, gy - 16);
        ctx.lineTo(224, gy - 12);
        ctx.lineTo(210, gy - 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.arc(205, gy - 16, 2, 0, Math.PI * 2);
        ctx.fill();
        if (S.flags.fedGull && !S.flags.tookKey) {
          ctx.strokeStyle = '#c9973f';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(150, gy + 8, 7, 0, Math.PI * 2);
          ctx.stroke();
        }
        // door to the cliff path, bottom right
        ctx.fillStyle = '#241a10';
        ctx.fillRect(1180, 380, 100, 90);
        ctx.strokeStyle = P.brass;
        ctx.lineWidth = 4;
        ctx.strokeRect(1180, 380, 100, 90);
        ctx.fillStyle = P.brass;
        ctx.beginPath();
        ctx.arc(1196, 428, 5, 0, Math.PI * 2);
        ctx.fill();
      },
      hotspots: [
        {
          id: 'lamp', x: 540, y: 210, w: 200, h: 220, label: 'The Great Lamp', verb: 'use',
          anchor: { x: 540, y: 430 },
          look: 'The great lamp, cold and dark three nights now. Its glass hatch is shut tight.',
          onUse(api, S, item) {
            if (item === 'brasskey' && !S.flags.hatchOpen) {
              api.flag('hatchOpen');
              api.solve();
              api.sfx('solve');
              api.say('Bram', ['The little key turns with a click. The hatch swings open — the wick is bare and waiting.']);
              return true;
            }
            if (item === 'oilcan' && S.flags.hatchOpen && !S.flags.lampOiled) {
              api.flag('lampOiled');
              api.removeItem('oilcan');
              api.solve();
              api.sfx('solve');
              api.say('Bram', ['Oil glugs into the reservoir. The wick drinks it dark. One spark and we are home.']);
              return true;
            }
            if (item === 'matches' && S.flags.hatchOpen && S.flags.lampOiled && !S.flags.lampLit) {
              api.flag('lampLit');
              api.removeItem('matches');
              api.solve();
              api.sfx('win');
              api.win();
              return true;
            }
            return false;
          },
          onClick(api, S) {
            if (!S.flags.hatchOpen) {
              api.narrate('The hatch is locked. The lamp keeper\'s key is somewhere in this room — Pippin has been eyeing it.');
            } else if (!S.flags.lampOiled) {
              api.narrate('The hatch hangs open. The reservoir is dry as bone — it needs lamp oil.');
            } else if (!S.flags.lampLit) {
              api.narrate('Oiled and ready. It only wants a spark now.');
            } else {
              api.narrate('The lamp burns warm and steady, throwing its beam across the bay.');
            }
          },
        },
        {
          id: 'gull', x: 140, y: 225, w: 110, h: 80, label: 'Pippin the Gull', verb: 'talk',
          anchor: { x: 300, y: 430 },
          look: 'Pippin, the bay gull. He has nested in this lamp room for eleven winters and knows every key in it.',
          onUse(api, S, item) {
            if (item === 'fish' && !S.flags.fedGull) {
              api.flag('fedGull');
              api.removeItem('fish');
              api.sfx('gull');
              api.say('Pippin', ['Kraw! A smoked fish — for ME?', 'A shiny thing for a shiny fish, keeper. The little brass key is yours. I remember a kindness.']);
              return true;
            }
            return false;
          },
          onClick(api, S) {
            api.sfx('gull');
            if (S.flags.fedGull) {
              api.say('Pippin', ['Kraw! The key is by my nest, keeper — I keep my bargains. Light that lamp before the storm eats us both.']);
            } else if (S.flags.tookKey) {
              api.say('Pippin', ['Kraw! You have the key. The lamp, keeper — the LAMP.']);
            } else {
              api.say('Pippin', ['Kraw! Three nights dark, keeper. Three! My nest is cold and the ships are gone.', 'I saw where the little brass key went. But a gull does not work on an empty stomach...']);
            }
          },
        },
        {
          id: 'nest', x: 130, y: 280, w: 100, h: 40, label: 'The Gull\'s Nest', verb: 'take', labelBelow: true,
          anchor: { x: 300, y: 430 },
          look: 'Twigs, string, a bottle cap, and something small and brass glinting at the bottom.',
          onClick(api, S) {
            if (S.flags.fedGull && !S.flags.tookKey) {
              api.flag('tookKey');
              api.addItem('brasskey');
              api.sfx('pickup');
              api.say('Bram', ['The little brass key, warm from the nest. It fits the lamp hatch — I would stake my beard on it.']);
            } else if (S.flags.tookKey) {
              api.narrate('The nest is picked clean now — twigs, string, and one smug gull.');
            } else {
              api.narrate('Something brass glints at the bottom of the nest. Pippin watches me with one black, unbribable eye.');
            }
          },
        },
        {
          id: 'oilcan', x: 80, y: 320, w: 90, h: 70, label: 'Oil Can', verb: 'take',
          anchor: { x: 130, y: 430 },
          look: 'The last full can of lamp oil on the shelf. Heavy. Precious.',
          onClick(api, S) {
            if (S.flags.tookOil) {
              api.narrate('The shelf is empty now but for dust.');
            } else {
              api.flag('tookOil');
              api.addItem('oilcan');
              api.sfx('pickup');
              api.narrate('The oil can — full to the brim. The lamp will drink well tonight.');
            }
          },
        },
        {
          id: 'matches', x: 1010, y: 365, w: 80, h: 45, label: 'Box of Matches', verb: 'take',
          anchor: { x: 990, y: 430 },
          look: 'A blue box of matches on the work table. Dry, by some small mercy.',
          onClick(api, S) {
            if (S.flags.tookMatches) {
              api.narrate('The table holds only a ring where the matchbox sat.');
            } else {
              api.flag('tookMatches');
              api.addItem('matches');
              api.sfx('pickup');
              api.narrate('Dry matches. One spark is all the lamp needs.');
            }
          },
        },
        {
          id: 'door', x: 1180, y: 380, w: 100, h: 90, label: 'Cliff Path Door', verb: 'go',
          anchor: { x: 1170, y: 430 },
          look: 'The door down to the cliff path, where the fish barrel waits.',
          onClick(api, S) {
            api.sfx('click');
            api.go('cliff');
          },
        },
      ],
    },
    {
      id: 'cliff',
      name: 'The Cliff Path',
      paint(ctx, W, H, S, t) {
        const P = STORY.palette;
        // dusk sky
        const sky = ctx.createLinearGradient(0, 0, 0, 300);
        sky.addColorStop(0, '#0a1424');
        sky.addColorStop(0.6, '#1d3247');
        sky.addColorStop(1, '#c97e4a');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, 300);
        ctx.fillStyle = '#f2e8d5';
        for (const [sx, sy] of [[120, 80], [300, 50], [520, 110], [900, 60], [1080, 100]]) {
          ctx.fillRect(sx, sy, 3, 3);
        }
        ctx.fillStyle = '#e8e0c8';
        ctx.beginPath();
        ctx.arc(1050, 120, 26, 0, Math.PI * 2);
        ctx.fill();
        // sea
        ctx.fillStyle = P.sea;
        ctx.fillRect(0, 300, W, 80);
        ctx.strokeStyle = 'rgba(188, 216, 232, 0.35)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i += 1) {
          const y = 320 + i * 22;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 40) {
            const yy = y + Math.sin(x * 0.02 + t * 1.4 + i) * 4;
            if (x === 0) ctx.moveTo(x, yy);
            else ctx.lineTo(x, yy);
          }
          ctx.stroke();
        }
        // cliffs
        ctx.fillStyle = P.cliff;
        ctx.beginPath();
        ctx.moveTo(0, 440);
        ctx.lineTo(0, 360);
        ctx.lineTo(220, 330);
        ctx.lineTo(420, 370);
        ctx.lineTo(640, 350);
        ctx.lineTo(900, 390);
        ctx.lineTo(1280, 340);
        ctx.lineTo(1280, 440);
        ctx.closePath();
        ctx.fill();
        // the lighthouse tower
        ctx.fillStyle = '#d8d2c4';
        ctx.beginPath();
        ctx.moveTo(1000, 470);
        ctx.lineTo(1020, 240);
        ctx.lineTo(1120, 240);
        ctx.lineTo(1140, 470);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#8a2f28';
        ctx.fillRect(1006, 400, 128, 34);
        ctx.fillRect(1014, 300, 120, 34);
        ctx.fillStyle = '#1c2b3a';
        ctx.fillRect(1012, 200, 116, 44);
        ctx.fillStyle = S.flags.lampLit ? '#fff3c4' : '#3a4a5a';
        ctx.fillRect(1024, 208, 92, 28);
        if (S.flags.lampLit) {
          const glow = ctx.createRadialGradient(1070, 222, 4, 1070, 222, 120);
          glow.addColorStop(0, 'rgba(255, 210, 122, 0.7)');
          glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(1070, 222, 120, 0, Math.PI * 2);
          ctx.fill();
        }
        // path
        ctx.fillStyle = P.path;
        ctx.beginPath();
        ctx.moveTo(60, 470);
        ctx.lineTo(240, 400);
        ctx.lineTo(1040, 400);
        ctx.lineTo(1220, 470);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        for (let i = 0; i < 8; i += 1) {
          ctx.beginPath();
          ctx.ellipse(200 + i * 110, 425 + (i % 2) * 22, 26, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // fish barrel
        ctx.fillStyle = '#6b4e2e';
        ctx.beginPath();
        ctx.ellipse(150, 392, 52, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(98, 392, 104, 38);
        ctx.beginPath();
        ctx.ellipse(150, 430, 52, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4a3420';
        ctx.fillRect(98, 404, 104, 6);
        ctx.fillRect(98, 418, 104, 6);
        if (!S.flags.tookFish) {
          ctx.fillStyle = '#c8ccd4';
          ctx.beginPath();
          ctx.ellipse(150, 388, 20, 7, -0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(168, 384);
          ctx.lineTo(180, 378);
          ctx.lineTo(180, 392);
          ctx.closePath();
          ctx.fill();
        }
        // signpost
        ctx.fillStyle = '#5a4026';
        ctx.fillRect(830, 380, 10, 90);
        ctx.fillRect(790, 382, 90, 26);
        ctx.fillStyle = P.text;
        ctx.font = '15px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('MARROW BAY', 835, 400);
        // tide pool
        ctx.fillStyle = '#2a4a5e';
        ctx.beginPath();
        ctx.ellipse(430, 448, 90, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(188, 216, 232, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(430, 448, 70, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        // door back into the tower
        ctx.fillStyle = '#241a10';
        ctx.fillRect(1060, 380, 60, 90);
        ctx.strokeStyle = P.brass;
        ctx.lineWidth = 3;
        ctx.strokeRect(1060, 380, 60, 90);
      },
      hotspots: [
        {
          id: 'barrel', x: 90, y: 375, w: 120, h: 65, label: 'Fish Barrel', verb: 'take',
          anchor: { x: 260, y: 430 },
          look: 'A barrel of smoked fish, salted for the winter. One fish would feed a very hungry gull.',
          onClick(api, S) {
            if (S.flags.tookFish) {
              api.narrate('The barrel is nearly empty — the gulls have had the best of it.');
            } else {
              api.flag('tookFish');
              api.addItem('fish');
              api.sfx('pickup');
              api.narrate('A smoked fish, salty and fine. Pippin upstairs would sell his own feathers for this.');
            }
          },
        },
        {
          id: 'signpost', x: 780, y: 375, w: 110, h: 95, label: 'Signpost', verb: 'look',
          anchor: { x: 780, y: 430 },
          look: 'MARROW BAY — and below it, carved smaller: "mind the gulls, they remember".',
          onClick(api, S) {
            api.narrate('MARROW BAY. Below it, carved smaller: "mind the gulls — they remember".');
          },
        },
        {
          id: 'tidepool', x: 340, y: 425, w: 180, h: 40, label: 'Tide Pool', verb: 'look',
          anchor: { x: 430, y: 430 },
          look: 'A tide pool, still as glass. Tiny crabs march in circles, minding their own business.',
          onClick(api, S) {
            api.narrate('A tide pool, still as glass. The crabs march in circles, minding their own business. Not my business tonight.');
          },
        },
        {
          id: 'towerdoor', x: 1060, y: 380, w: 60, h: 90, label: 'Tower Door', verb: 'go',
          anchor: { x: 1050, y: 430 },
          look: 'The tower door, back up to the lamp room.',
          onClick(api, S) {
            api.sfx('click');
            api.go('lamp');
          },
        },
      ],
    },
  ],
};
