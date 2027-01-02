// Wild encounters are independent of the quest and battle saved in S.active.
const hearts = (w) => S.friends?.[w.name]?.hearts || 0;
const friends = () => wordlings.filter((w) => hearts(w) === 2);
const buddy = () => wordlings.findIndex((w) => w.name === S.buddy && hearts(w) === 2);
const partnerName = () => wordlings[buddy()]?.name || S.nick;
const partnerPic = () => buddy() < 0 ? palIcon() : wildArt.image(buddy());
const region = (i) => Math.floor(i / 2);
const heartRow = (n) =>
  `<span class="hearts" aria-label="${n} of 2 hearts">${'♥'.repeat(n)}<i>${'♡'.repeat(2 - n)}</i></span>`;

function wildSpots() {
  return wordlings.flatMap((w, i) => {
    if (region(i) > crystals() || hearts(w) === 2) return [];
    return [{ key: 'wild' + i, wild: i, x: w.at[0], y: w.at[1], label: w.name, verb: 'Meet', cls: 'wild' }];
  });
}

function drawWild(g, i, x, y, time, calm) {
  const phase = time * 4 + i * 2;
  const hop = calm ? 0 : Math.round(Math.max(0, Math.sin(phase)) * 3);
  g.drawImage(wildArt.views[i][0], Math.round(x) - 12, Math.round(y) - 24 - hop);
  for (const side of [-1, 1]) {
    const px = Math.round(x) + side * 13;
    const py = Math.round(y) - (side < 0 ? 12 : 22);
    const r = calm ? 2 : 2 + Math.round(Math.sin(phase * side));
    g.fillStyle = '#ffb336';
    g.fillRect(px - r, py - 1, 2 * r + 1, 3);
    g.fillRect(px - 1, py - r - 1, 3, r * 2 + 3);
    g.fillStyle = '#fffadd';
    g.fillRect(px - r, py, 2 * r + 1, 1);
    g.fillRect(px, py - r - 1, 1, r * 2 + 3);
  }
}

function chooseBuddy(i) {
  if (i >= 0 && hearts(wordlings[i]) !== 2) return;
  S.buddy = wordlings[i]?.name || null;
  save();
  modal.close();
  fx('win');
  if (screen === 'play') return play(true);
  explore();
  toast(i < 0 ? S.nick + ' is walking with you.' : S.nick + ' and ' + partnerName() + ' are coming with you!');
}

function talkToBuddy(i = buddy()) {
  const w = wordlings[i];
  const message = w ? w.greeting
    : !crystals() ? 'The egg rocks gently. A little tap comes from inside! Find the Snow Village crystal to hatch it.'
    : crystals() < 4 ? 'I love exploring with you! Four crystals will help me grow.'
    : 'We’ve come so far together! Let’s see who else we can find.';
  const hint = questLive() && trail().accepted && !trail().returned && trail().found.length < 2
    ? clue()[2] : goal().text + '.';
  pop(esc(w?.name || S.nick), `<div class="partnerChat">
    ${w ? wildArt.image(i) : art(pet())}
    <p>${esc(message)}</p></div><h3>${w ? w.skill + ' · ' + w.move.name : 'Full attack'}</h3>
    <small>${moveStats(w?.move || fullAttack)}</small>
    <div class="clue"><h3>Trail tip</h3><p>${esc(hint)}</p></div>
    <div class="actions">${btn('guide', 'Wordlings')}${btn('close', 'Keep exploring', 'primary')}</div>`);
}

// The guide can start a walk only while the town is mounted.
let trackWild;
function fieldGuide() {
  const count = friends().length;
  const entries = wordlings.map((w, i) => {
    const n = hearts(w), locked = region(i) > crystals();
    const action = n === 2 ? (buddy() === i ? 'With you' : 'Walk together') : locked ? 'Frozen road' : 'Find me';
    return `<button class="specimen ${n === 2 ? 'caught' : ''}" data-index="${i}" ${locked ? 'disabled' : ''}>
      ${wildArt.image(i)}<span>${locked ? '???' : w.name}<small>${n === 2 ? w.move.name : quests[region(i)][0]}</small>
      ${locked ? '' : '<small class="topic">' + w.skill + '</small>'}
      ${n === 2 ? '<small>' + moveStats(w.move) + '</small>' : ''}</span>
      <span>${locked ? icon('lock') : heartRow(n)}<small>${action}</small></span></button>`;
  });
  pop('Wordlings · ' + count + '/' + wordlings.length, `
    <p>${count === wordlings.length ? 'All twelve friends found! You earned the Word explorer badge.' : 'Meet a sparkling Wordling and solve two clues to make a friend.'}</p>
    <div class="guidePartner">${palIcon()}${buddy() < 0 ? '' : wildArt.image(buddy())}
    <span>Walking with ${esc(S.nick)}${buddy() < 0 ? '' : ' and ' + partnerName()}</span>
    ${buddy() >= 0 ? '<button id="originalPal">Rest ' + partnerName() + '</button>' : ''}</div>
    <div class="specimens">${entries.join('')}</div>`);
  modal.classList.add('fieldGuide');
  if ($('originalPal')) $('originalPal').onclick = () => chooseBuddy(-1);
  for (const el of modal.querySelectorAll('[data-index]')) {
    const i = +el.dataset.index;
    el.onclick = () => {
      if (hearts(wordlings[i]) === 2) return friendPage(i);
      modal.close();
      trackWild(i);
    };
  }
}

function friendPage(i) {
  const w = wordlings[i];
  pop(w.name, `<div class="partnerChat">${wildArt.image(i)}<p>${w.greeting}</p></div>
    <h3>${w.move.name}</h3><p>${moveStats(w.move)}</p>
    <div class="clue"><h3>${w.skill}</h3>${w.clues.map(([, , why]) => '<p>' + esc(why) + '</p>').join('')}</div>
    <div class="actions">${btn('guide', 'Wordlings')}<button id="practise">Practise again</button>
    ${buddy() === i ? '' : '<button id="together" class="primary">Walk together</button>'}</div>`);
  $('practise').onclick = () => encounter(i, 0);
  if ($('together')) $('together').onclick = () => chooseBuddy(i);
}

function encounter(i, step = hearts(wordlings[i])) {
  const w = wordlings[i], replay = hearts(w) === 2;
  const [prompt, choices, tip] = w.clues[step];
  const options = choices.split('|');
  const place = townArt.battleScene(region(i), false, 192, 66, daylight());
  const hero = townArt.person('hero' + S.hero, 2, 0);
  pop(w.name, `<div class="wildScene" style="background-image:url(${place.toDataURL()})">
    <span>${w.skill}</span>${heartRow(step)}
    <img class="meetHero" alt="" src="${hero.toDataURL()}">${wildArt.image(i)}</div>
    <div class="wildQuestion"><strong>${esc(prompt)}</strong><div class="wildAnswers">
    ${mix(options).map((answer) => '<button>' + esc(answer) + '</button>').join('')}</div>
    <div class="wildFeedback" role="status">${replay ? 'Practise with ' + w.name + '.' : 'Earn two hearts to make a friend.'}</div></div>
    <div class="actions" id="wildNext"></div>`);
  modal.classList.add('encounter');
  const feedback = modal.querySelector('.wildFeedback');
  const answers = modal.querySelector('.wildAnswers');
  const record = ((S.friends ??= {})[w.name] ??= { hearts: 0, missed: [] });
  for (const button of answers.children) {
    button.onclick = () => {
      if (button.textContent !== options[0]) {
        if (!replay && !record.missed.includes(step)) {
          record.missed.push(step);
          save();
        }
        fx('wrong');
        button.disabled = true;
        feedback.textContent = 'Try again. ' + tip;
        answers.querySelector('button:not(:disabled)').focus();
        return;
      }
      fx('win');
      const complete = step === 1;
      if (!replay) {
        record.hearts = step + 1;
        save();
        if (complete) explore();
      }
      modal.querySelector('.hearts').outerHTML = heartRow(step + 1);
      modal.querySelector('.wildPixel').classList.add('delighted');
      answers.innerHTML = '<b>' + icon('check') + esc(options[0]) + '</b>';
      feedback.textContent = tip;
      if (!complete) {
        $('wildNext').innerHTML = '<button class="primary">Next clue ' + icon('right') + '</button>';
        $('wildNext').firstChild.onclick = () => encounter(i, 1);
      } else {
        $('wildNext').innerHTML = `<h3>${replay ? 'Well done!' : w.name + ' joined you! +10 XP'}</h3>
          <small>${w.move.name} · ${moveStats(w.move)}</small>
          ${btn('close', 'Back to town')}${buddy() === i ? btn('guide', 'Wordlings', 'primary') : '<button class="primary" id="together">Walk together</button>'}`;
        if ($('together')) $('together').onclick = () => chooseBuddy(i);
      }
      $('wildNext').querySelector('.primary').focus();
    };
  }
}

function wildReport() {
  const attempted = wordlings.filter((w) => S.friends?.[w.name]);
  if (!attempted.length) return '';
  return `<h3>Wordlings · ${friends().length} friends</h3>
    <p class="micro">Hearts show clues solved on the first adventure. Open a name to review any tricky clues.</p>
    ${attempted.map((w) => {
      const { missed } = S.friends[w.name];
      const line = w.name + ' · ' + w.skill + ' · ' + hearts(w) + '/2';
      return missed.length
        ? '<details><summary>' + line + ' · Review</summary>' + missed.map((j) =>
          '<p>' + esc(w.clues[j][0]) + '</p><p>' + esc(w.clues[j][2]) + '</p>').join('') + '</details>'
        : '<div>' + line + '</div>';
    }).join('')}`;
}
