/* ===== The fun bits of the parents' page: rock-paper-scissors + confetti =====
   The robot really does learn: it counts what you tend to play after each
   move, guesses your next one and plays the hand that beats it. Nothing is
   saved or sent anywhere. */
(function () {
  const U = window.CourseUI;
  const HANDS = ['rock', 'paper', 'scissors'];
  const TXT = {
    zh: {
      title: '先跟机器人猜个拳', intro: '它一开始乱猜。你多玩几次，它就会发现你的习惯。AI 就是这样学东西的！',
      start: '选一个，我准备好了！', names: ['石头', '剪刀', '布'],
      out: ['平手！', '你赢了！', '我赢了！'],
      learning: (n) => `我还在观察你，已经看了 ${n} 次。`,
      right: (a, b) => `你出完${a}，我猜你会出${b}。猜中了！`,
      wrong: (a, b) => `你出完${a}，我以为你会出${b}。没猜中，记下来。`,
      score: (w, l, d) => `你赢 ${w} 次，机器人赢 ${l} 次，平手 ${d} 次`,
    },
    en: {
      title: 'Beat the robot first', intro: 'It starts by guessing. Keep playing and it spots your habits. That’s how AI learns!',
      start: 'Pick one. I’m ready!', names: ['rock', 'scissors', 'paper'],
      out: ['A draw!', 'You win!', 'I win!'],
      learning: (n) => `I’m still watching you. Rounds so far: ${n}.`,
      right: (a, b) => `After ${a}, I guessed you’d play ${b}. Got it!`,
      wrong: (a, b) => `After ${a}, I thought you’d play ${b}. Wrong, so I’ll remember that.`,
      score: (w, l, d) => `You ${w}, robot ${l}, draws ${d}`,
    },
  };
  const tx = () => TXT[U.lang];
  const name = (i) => tx().names[[0, 2, 1][i]];
  const seen = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; // seen[last][next]
  let last = -1, rounds = 0, wins = 0, losses = 0, draws = 0;

  function gameHtml() {
    const x = tx();
    return `<section class="game cut" id="game"><div class="bot"><img src="img/robot.webp" width="480" height="676" alt=""><img class="played" id="botHand" alt="" hidden></div>
      <div><h2>${x.title}</h2><p>${x.intro}</p>
      <div class="say" id="say" role="status">${x.start}</div>
      <div class="hands">${HANDS.map((h, i) => `<button type="button" data-hand="${i}"><img src="img/${h}.webp" width="240" height="240" alt="">${name(i)}</button>`).join('')}</div>
      <p class="score" id="score">${rounds ? x.score(wins, losses, draws) : ''}</p></div></section>`;
  }

  function play(me, btn) {
    const x = tx(), row = last < 0 ? [0, 0, 0] : seen[last], best = Math.max(...row);
    const guess = rounds >= 3 && best > 0 ? row.indexOf(best) : -1;
    const bot = guess >= 0 ? (guess + 1) % 3 : Math.floor(Math.random() * 3); // paper(1) beats rock(0), …
    const r = (me - bot + 3) % 3; // 0 draw, 1 you win, 2 robot wins
    const why = guess < 0 ? x.learning(rounds + 1) : (guess === me ? x.right : x.wrong)(name(last), name(guess));
    if (last >= 0) seen[last][me]++;
    last = me; rounds++;
    if (r === 0) draws++; else if (r === 1) wins++; else losses++;
    const h = document.getElementById('botHand');
    h.src = `img/${HANDS[bot]}.webp`; h.alt = name(bot); h.hidden = false;
    h.classList.remove('new'); h.parentElement.classList.remove('think'); void h.offsetWidth; h.classList.add('new'); h.parentElement.classList.add('think');
    const say = document.getElementById('say'); say.textContent = '';
    const b = document.createElement('b'); b.textContent = x.out[r]; say.append(b, why);
    document.getElementById('score').textContent = x.score(wins, losses, draws);
    if (r === 1) confetti(btn);
  }

  function confetti(from) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = from.getBoundingClientRect(), colours = ['#2456c8', '#ef6351', '#7db65f', '#fcbb34', '#17245c'];
    for (let i = 0; i < 36; i++) {
      const p = document.createElement('i'); p.className = 'bit'; p.style.background = colours[i % 5];
      p.style.left = b.left + b.width / 2 + 'px'; p.style.top = b.top + b.height / 2 + 'px';
      document.body.append(p);
      const a = Math.random() * 6.3, d = 80 + Math.random() * 190, dx = Math.cos(a) * d, dy = Math.sin(a) * d - 110;
      p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(300deg)`, opacity: 1, offset: .5 },
        { transform: `translate(${dx * 1.2}px,${dy + 300}px) rotate(700deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => p.remove();
    }
  }

  // A booking went through: paper petals and confetti fall over the whole page.
  function celebrate() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colours = ['#2456c8', '#ef6351', '#7db65f', '#fcbb34', '#ffffff', '#17245c'], shapes = ['2px', '50%', '80% 0'];
    for (let i = 0; i < 130; i++) {
      const p = document.createElement('i'), size = 9 + Math.random() * 11, drift = (Math.random() - .5) * 260;
      p.className = 'bit'; p.style.background = colours[i % 6]; p.style.borderRadius = shapes[i % 3];
      p.style.width = size + 'px'; p.style.height = size * (i % 3 ? 1 : 1.5) + 'px'; p.style.left = Math.random() * 100 + 'vw'; p.style.top = '-30px';
      document.body.append(p);
      p.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .8 }, { transform: `translate(${drift}px, 108vh) rotate(${360 + Math.random() * 900}deg)`, opacity: 0 }],
        { duration: 2400 + Math.random() * 2200, delay: Math.random() * 900, easing: 'cubic-bezier(.3,.2,.6,1)', fill: 'backwards' }).onfinish = () => p.remove();
    }
  }

  document.addEventListener('click', (e) => {
    const h = e.target.closest('[data-hand]'); if (h) return play(+h.dataset.hand, h);
    const art = e.target.closest('.hero .art'); if (art) confetti(art);
  });
  window.CourseFun = { gameHtml, confetti, celebrate };
})();
