const SAVE_KEY = 'little-dreamer-blue-hole-v1';
const SKILLS = {
  needs: '需要與想要',
  saving: '儲蓄與規劃',
  risk: '投資風險'
};
const SKILL_TIPS = {
  needs: '先想想：不買這項東西，會不會影響安全、健康或日常生活？',
  saving: '先設定目標，再安排一小部分固定存下來。',
  risk: '分散能降低單一選擇的風險；投資仍可能下跌，也沒有保證獲利。'
};
const fresh = () => ({
  unlocked: 1,
  score: 0,
  best: {1: 0, 2: 0},
  medals: {1: false, 2: false},
  sound: false,
  learning: { pre: null, post: null, firstTry: {}, pending: null }
});

function loadSave() {
  try {
    const stored = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    const base = fresh();
    return {
      ...base,
      ...stored,
      best: {...base.best, ...(stored.best || {})},
      medals: {...base.medals, ...(stored.medals || {})},
      learning: {...base.learning, ...(stored.learning || {})}
    };
  } catch {
    return fresh();
  }
}

let save = loadSave();
let stage = 1, questionIndex = 0, correct = 0;
let lockedQuestion = false, selectedAnswer = -1, toastTimer;
let currentAssessment = null;
const modal = document.querySelector('#modal');
const content = document.querySelector('#gameContent');

const questions = {
  1: [
    {id:'need_tool', skill:'needs', title:'小潛潛收到 100 枚貝幣', desc:'肚子餓了，舊蛙鞋也磨破了。先把什麼當作「需要」？', choices:[['買一支發亮的珊瑚筆','很喜歡，但可以等等。','✧'],['換一雙合腳的蛙鞋','修好工具，才能安全探索。','⌁'],['全部買糖果','甜甜的點心是想要，不是每天都需要。','◇']], answer:1, explain:'答對了！蛙鞋是探索必需的工具。先照顧需要，再決定想要。'},
    {id:'save_goal', skill:'saving', title:'海兔正在存一顆珍珠', desc:'如果想在三週後買一本故事書，哪種做法最有幫助？', choices:[['先存一小部分，定期放進存錢罐','小小的固定存款，慢慢就會累積。','◉'],['等剩下很多錢再存','不先安排，常常就花掉了。','◇'],['把所有錢借給陌生海怪','借錢有風險，要先跟可信任的大人討論。','!']], answer:0, explain:'答對了！先存再花，設定小目標會讓存錢更容易。'},
    {id:'save_plan', skill:'saving', title:'市集送來了 10 枚額外貝幣', desc:'想買玩具，也想留錢給下次旅行。你會怎麼分配？', choices:[['今天全花光','旅行還沒開始，就沒有旅費了。','◇'],['一部分存起來，剩下再挑喜歡的','同時照顧未來的目標和現在的小願望。','✧'],['偷偷放在海草裡，忘記它','沒有計畫的錢，容易不知不覺消失。','⌁']], answer:1, explain:'答對了！分配計畫讓你可以享受現在，也為未來準備。'}
  ],
  2: [
    {id:'risk_diversify', skill:'risk', title:'珊瑚投資站有兩座花園', desc:'第一座最近長得特別快，第二座比較穩定。該怎麼放入手上的貝幣？', choices:[['全放進長最快的花園','看起來亮眼的投資也可能突然變差。','◇'],['分散放在不同地方，不押單一花園','分散可以降低單一選擇帶來的風險。','✧'],['保證每一座都會一直長大','沒有任何投資能保證永遠獲利。','!']], answer:1, explain:'答對了！分散投資能降低風險，但不能保證獲利。'},
    {id:'risk_pause', skill:'risk', title:'暴風浪讓珊瑚園暫時縮小了', desc:'才過幾天，貝幣的數字上下跳動，你會怎麼做？', choices:[['緊張地把全部貝幣放進唯一的花園','集中在一處會承受更大的單一風險。','◇'],['先停下來，和家人看看原本的計畫','了解風險、請教可信任的大人，再依目標做決定。','⌁'],['相信海怪說的「保證賺很多」','聽到保證高報酬要先提高警覺，並和大人討論。','!']], answer:1, explain:'答對了！先理解風險、保持冷靜，重要的金錢決定和信任的大人討論。'},
    {id:'risk_uncertainty', skill:'risk', title:'一顆小珍珠什麼時候會長大？', desc:'投資成果會受很多事情影響，哪個說法比較正確？', choices:[['放一晚就保證變成十倍','快速致富的保證並不可信。','◇'],['給時間成長，也記得結果可能上升或下跌','長期思考很重要，但投資仍然有風險。','✧'],['只要選對一次，以後都不會賠','沒有誰能保證永遠做對投資。','!']], answer:1, explain:'答對了！長期觀念很重要，也要記住投資不保證獲利。'}
  ]
};

const assessments = {
  pre: [
    {id:'pre_needs', skill:'needs', title:'出發前｜需要與想要', desc:'小潛潛今天要搭船回家，手上的貝幣不夠買兩樣東西。哪一項先照顧？', choices:['回家需要的船票','發亮的珊瑚貼紙','先買兩樣，之後再想辦法借錢'], answer:0},
    {id:'pre_saving', skill:'saving', title:'出發前｜儲蓄與規劃', desc:'四週後想買一本故事書，怎麼安排比較容易達成？', choices:['每次拿到零用錢先存一小部分','等最後一天看還剩多少','現在就把全部零用錢花掉'], answer:0},
    {id:'pre_risk', skill:'risk', title:'出發前｜投資風險', desc:'兩座珊瑚園都可能長不好。哪個做法比較能分散風險？', choices:['全部放在最近長最快的一座','分一些到不同花園，並記得仍可能虧損','選一座保證永遠不會下跌的花園'], answer:1}
  ],
  post: [
    {id:'post_needs', skill:'needs', title:'結尾檢查｜需要與想要', desc:'潛水背包的扣帶壞了，今天還想買漂亮徽章。貝幣只夠買一樣，哪個較像需要？', choices:['修好背包扣帶，確保物品不會掉出來','買限量徽章，因為它很稀有','兩樣都買，之後不必計畫'], answer:0},
    {id:'post_saving', skill:'saving', title:'結尾檢查｜儲蓄與規劃', desc:'想在下個月參加海底展覽，哪個計畫較有幫助？', choices:['每週先存一部分，再看剩下的錢能買什麼','每天把錢花完，月底再想辦法','把所有貝幣交給不認識的海怪保管'], answer:0},
    {id:'post_risk', skill:'risk', title:'結尾檢查｜投資風險', desc:'珊瑚花園的價值會上下變化。哪個說法較合理？', choices:['分散在不同花園可以降低部分風險，但仍可能虧損','只要分散就保證賺錢','挑最近漲最多的一座，就不會有風險'], answer:0}
  ]
};

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
}

function paintProgress() {
  document.querySelector('#headerScore').textContent = `珍珠 ${String(save.score).padStart(3, '0')}`;
  const unlocked = save.unlocked >= 2;
  document.querySelector('#card2').classList.toggle('locked', !unlocked);
  document.querySelector('[data-stage="2"]').disabled = !unlocked;
  document.querySelector('[data-stage="2"]').innerHTML = unlocked ? '再探珊瑚園 <span>→</span>' : '先取得第一把鑰匙 <span>⌑</span>';
  document.querySelector('#status1').textContent = save.medals[1] ? `✦ ${save.best[1]} 分・已取得鑰匙` : '尚未開始';
  document.querySelector('#status2').textContent = save.medals[2] ? `✦ ${save.best[2]} 分・已取得鑰匙` : unlocked ? '第一把鑰匙已取得' : '🔒 等待第一把鑰匙';
}

function showToast(text) {
  const el = document.querySelector('#toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function playSound(kind = 'tap') {
  if (!save.sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = kind === 'key' ? 740 : kind === 'correct' ? 660 : 440;
    gain.gain.setValueAtTime(.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .22);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + .23);
    osc.onended = () => ctx.close();
  } catch {}
}

function begin(n) {
  if (n === 2 && save.unlocked < 2) {
    showToast('先完成第一關，拿到第一把鑰匙吧！');
    return;
  }
  if (save.learning.pending) {
    startAssessment(save.learning.pending.type);
    return;
  }
  if (n === 1 && !save.learning.pre) {
    startAssessment('pre');
    return;
  }
  startStage(n);
}

function startStage(n) {
  stage = n;
  questionIndex = 0;
  correct = 0;
  lockedQuestion = false;
  selectedAnswer = -1;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  drawQuestion();
}

function startAssessment(type) {
  const pending = save.learning.pending;
  currentAssessment = pending && pending.type === type
    ? {...pending, items: assessments[type]}
    : {type, index: 0, answers: [], currentAnswer: null, items: assessments[type]};
  save.learning.pending = {
    type: currentAssessment.type,
    index: currentAssessment.index,
    answers: currentAssessment.answers,
    currentAnswer: currentAssessment.currentAnswer
  };
  persist();
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  drawAssessment();
}

function updatePendingAssessment() {
  save.learning.pending = {
    type: currentAssessment.type,
    index: currentAssessment.index,
    answers: currentAssessment.answers,
    currentAnswer: currentAssessment.currentAnswer
  };
  persist();
}

function drawAssessment() {
  const item = currentAssessment.items[currentAssessment.index];
  const isPre = currentAssessment.type === 'pre';
  const total = currentAssessment.items.length;
  document.querySelector('#modalStage').textContent = isPre ? '出發前・快速檢查' : '結尾・快速檢查';
  document.querySelector('#roundLabel').textContent = `第 ${currentAssessment.index + 1} / ${total} 題`;
  document.querySelector('#progressFill').style.width = `${(currentAssessment.index / total) * 100}%`;
  const answered = currentAssessment.currentAnswer !== null;
  content.innerHTML = `<div class="game-kicker">${item.title}　✦</div>
    <h2 id="modalTitle">${item.desc}</h2>
    <p class="game-desc">${isPre ? '這份小檢查不計分、不影響鑰匙，也不會在作答後立刻公布對錯。' : '換一個新情境看看你的判斷。這份檢查不加珍珠，也不影響關卡成績。'}</p>
    <div class="choices">${item.choices.map((choice, i) => `<button class="choice" data-assess="${i}" ${answered ? 'disabled' : ''} ${answered && currentAssessment.currentAnswer === i ? 'style="border-color:#82dfbe"' : ''}>
      <span class="choice-icon">${['✧','⌁','◉'][i]}</span><span><strong>${choice}</strong></span></button>`).join('')}</div>
    <div id="assessmentFeedback">${answered ? '<div class="feedback">已記下你的想法。檢查完成後會一起看結果，不加珍珠，也不影響通關。</div>' : ''}</div>
    ${isPre ? '<div class="modal-next"><small>起點檢查可以略過</small><button id="skipPretest" type="button">直接開始冒險　→</button></div>' : ''}`;
  if (isPre) document.querySelector('#skipPretest').addEventListener('click', skipPretest);
  if (!answered) content.querySelectorAll('[data-assess]').forEach(button => button.addEventListener('click', () => answerAssessment(Number(button.dataset.assess))));
  if (answered) {
    const slot = document.querySelector('#assessmentFeedback');
    slot.insertAdjacentHTML('beforeend', `<div class="modal-next"><small>本題不計入關卡分數</small><button id="assessmentNext">${currentAssessment.index + 1 === total ? '查看學習紀錄' : '繼續'}　→</button></div>`);
    document.querySelector('#assessmentNext').addEventListener('click', nextAssessment);
  }
}

function skipPretest() {
  save.learning.pre = null;
  save.learning.pending = null;
  currentAssessment = null;
  persist();
  startStage(1);
}

function answerAssessment(choice) {
  if (currentAssessment.currentAnswer !== null) return;
  currentAssessment.currentAnswer = choice;
  updatePendingAssessment();
  drawAssessment();
}

function nextAssessment() {
  const item = currentAssessment.items[currentAssessment.index];
  currentAssessment.answers.push({
    id: item.id,
    skill: item.skill,
    correct: currentAssessment.currentAnswer === item.answer
  });
  currentAssessment.index++;
  currentAssessment.currentAnswer = null;
  if (currentAssessment.index < currentAssessment.items.length) {
    updatePendingAssessment();
    drawAssessment();
    return;
  }
  finishAssessment();
}

function summarizeAssessment(answers) {
  const skills = {};
  for (const skill of Object.keys(SKILLS)) {
    const rows = answers.filter(row => row.skill === skill);
    skills[skill] = {correct: rows.filter(row => row.correct).length, total: rows.length};
  }
  return {total: answers.filter(row => row.correct).length, count: answers.length, skills};
}

function finishAssessment() {
  const result = summarizeAssessment(currentAssessment.answers);
  if (currentAssessment.type === 'pre') {
    save.learning.pre = result;
    save.learning.pending = null;
    persist();
    currentAssessment = null;
    document.querySelector('#modalStage').textContent = '出發前紀錄完成';
    document.querySelector('#roundLabel').textContent = '起點已保存';
    document.querySelector('#progressFill').style.width = '100%';
    content.innerHTML = `<div class="result-seal">✧</div><div class="game-kicker" style="text-align:center">這不是考試，也沒有通關門檻</div>
      <h2 id="modalTitle" style="text-align:center">出發點已記錄</h2>
      <p class="result-caption">接下來的冒險會練習需要與想要、儲蓄規劃和投資風險。完成兩關後，會用不同情境再做一次快速檢查。</p>
      <div class="modal-next"><small>不計入珍珠或鑰匙</small><button id="startAdventure">開始第一關　→</button></div>`;
    document.querySelector('#startAdventure').addEventListener('click', () => startStage(1));
    return;
  }
  save.learning.post = result;
  save.learning.pending = null;
  persist();
  currentAssessment = null;
  renderLearningReport();
}

function drawQuestion() {
  const q = questions[stage][questionIndex];
  document.querySelector('#modalStage').textContent = `${stage === 1 ? '第一關' : '第二關'}・互動挑戰`;
  document.querySelector('#roundLabel').textContent = `第 ${questionIndex + 1} / 3 題`;
  document.querySelector('#progressFill').style.width = `${(questionIndex / 3) * 100}%`;
  lockedQuestion = false;
  selectedAnswer = -1;
  content.innerHTML = `<div class="game-kicker">練習能力：${SKILLS[q.skill]}　✦</div>
    <h2 id="modalTitle">${q.title}</h2><p class="game-desc">${q.desc}</p>
    <div class="choices">${q.choices.map((c, i) => `<button class="choice" data-choice="${i}"><span class="choice-icon">${c[2]}</span><span><strong>${c[0]}</strong><small>${c[1]}</small></span></button>`).join('')}</div>
    <div id="feedbackSlot"></div>`;
  content.querySelectorAll('.choice').forEach(button => button.addEventListener('click', () => answer(Number(button.dataset.choice))));
}

function recordFirstTry(q, choice, right) {
  const key = `L${stage}-${q.id}`;
  if (!save.learning.firstTry[key]) {
    save.learning.firstTry[key] = {skill: q.skill, correct: right, choice};
  }
}

function answer(i) {
  if (lockedQuestion) return;
  lockedQuestion = true;
  selectedAnswer = i;
  const q = questions[stage][questionIndex];
  const right = i === q.answer;
  recordFirstTry(q, i, right);
  if (right) {
    correct++;
    save.score += 10;
    playSound('correct');
    document.querySelector('#headerScore').textContent = `珍珠 ${String(save.score).padStart(3, '0')}`;
  } else playSound();
  persist();
  document.querySelectorAll('.choice').forEach((button, j) => {
    button.disabled = true;
    if (j === q.answer) button.style.borderColor = '#82dfbe';
    if (j === i && !right) button.style.borderColor = '#dfa968';
  });
  document.querySelector('#feedbackSlot').innerHTML = `<div class="feedback ${right ? '' : 'wrong'}">${right ? '✧ ' + q.explain : '再想一想！' + q.choices[q.answer][0] + '。' + q.explain}</div>
    <div class="modal-next"><small>${right ? '答對 +10 珍珠・已記錄首次作答' : '勇敢嘗試也是學習・已記錄首次作答'}</small><button id="nextQuestion">${questionIndex === 2 ? '查看本關成果' : '繼續前進'}　→</button></div>`;
  document.querySelector('#nextQuestion').addEventListener('click', () => {
    if (questionIndex < 2) { questionIndex++; drawQuestion(); }
    else finish();
  });
}

function skillPractice() {
  const counts = Object.fromEntries(Object.keys(SKILLS).map(skill => [skill, {correct: 0, total: 0}]));
  for (const item of Object.values(save.learning.firstTry || {})) {
    if (!counts[item.skill]) continue;
    counts[item.skill].total++;
    if (item.correct) counts[item.skill].correct++;
  }
  return counts;
}

function finish() {
  const passed = correct >= 2;
  save.best[stage] = Math.max(save.best[stage] || 0, correct * 30);
  const first = passed && !save.medals[stage];
  if (passed) {
    save.medals[stage] = true;
    save.unlocked = Math.max(save.unlocked, 2);
    if (first) playSound('key');
  }
  persist();
  paintProgress();
  document.querySelector('#progressFill').style.width = '100%';
  document.querySelector('#roundLabel').textContent = '挑戰完成';
  const isFinalLevel = stage === 2 && passed;
  const hasFinalAssessment = Boolean(save.learning.post);
  const headline = passed ? (stage === 1 ? '第一把鑰匙，到手！' : '第二把鑰匙，到手！') : '每次練習都在進步';
  const summary = passed
    ? (stage === 1 ? '你練習了辨認需要、安排儲蓄目標與規劃花費。' : '你練習了分散選擇、冷靜面對波動，以及辨認投資風險。')
    : '答對 2 題可取得鑰匙。看看題目說明，再試一次。';
  content.innerHTML = `<div class="result-seal">${passed ? '✦' : '⌁'}</div>
    <div class="game-kicker" style="text-align:center">${passed ? '勇敢的小小理財家' : '每次練習都在進步'}</div>
    <h2 id="modalTitle" style="text-align:center">${headline}</h2>
    <div class="result-score">${correct * 30}<span style="font-size:15px;color:#9bb8bf"> / 90</span></div>
    <p class="result-caption">${summary}</p>
    <div class="result-stats"><div><strong>${correct} / 3</strong><span>本關答對</span></div>
      <div><strong>+${correct * 10}</strong><span>本次珍珠</span></div>
      <div><strong>${save.best[stage]}</strong><span>本關最高遊戲分</span></div></div>
    <div class="feedback">${isFinalLevel ? (hasFinalAssessment ? '結尾檢查已完成；重玩不會覆蓋這份學習紀錄。' : '完成了兩關！再做 3 題不同情境的結尾檢查，就能看到起點與現在的快速比較。') : passed && stage === 1 ? '第一把鑰匙已加入旅程，珊瑚投資站開啟了！' : '首次作答紀錄會保留；重新挑戰不會覆蓋首次表現。'}</div>
    <div class="modal-next"><small>${first ? '新鑰匙已加入旅程 ✦' : passed ? '進度已儲存' : '答錯不扣珍珠'}</small>
      <button id="resultAction">${isFinalLevel ? (hasFinalAssessment ? '查看學習紀錄' : '開始結尾檢查') : '回到旅程'}　→</button></div>`;
  document.querySelector('#resultAction').addEventListener('click', () => {
    closeModal();
    if (isFinalLevel) {
      if (save.learning.post) renderLearningReport();
      else startAssessment('post');
      return;
    }
    if (passed && stage === 1) {
      document.querySelector('#journey').scrollIntoView({behavior: 'smooth'});
      showToast('珊瑚投資站已開啟，下一站見！');
    }
  });
}

function renderLearningReport() {
  const pre = save.learning.pre;
  const post = save.learning.post;
  const practice = skillPractice();
  const hasBaseline = Boolean(pre);
  const summary = hasBaseline
    ? `出發前 ${pre.total} / 3 → 結尾 ${post.total} / 3`
    : `結尾快速檢查 ${post.total} / 3`;
  const cards = Object.keys(SKILLS).map(skill => {
    const before = pre?.skills?.[skill];
    const after = post.skills[skill];
    const first = practice[skill];
    const compare = before ? `${before.correct} → ${after.correct}` : `${after.correct} / ${after.total}`;
    const label = before ? '起點 → 結尾（各 1 題）' : '結尾檢查（1 題）';
    const gameEvidence = first.total ? `遊戲首次作答 ${first.correct} / ${first.total}` : '尚無遊戲首次作答紀錄';
    const tip = after.correct ? '本題答對' : SKILL_TIPS[skill];
    return `<div><strong>${compare}</strong><span>${SKILLS[skill]}・${label}</span><small>${gameEvidence}；${tip}</small></div>`;
  }).join('');
  content.innerHTML = `<div class="result-seal">✧</div>
    <div class="game-kicker" style="text-align:center">藍洞探險・本次學習紀錄</div>
    <h2 id="modalTitle" style="text-align:center">${summary}</h2>
    <p class="result-caption">珍珠與關卡分數代表遊戲表現。這裡的起點／結尾檢查每項只有一道題，只是本次快速提示，不是精熟判定，也不能單獨證明進步是遊戲造成的。</p>
    <div class="result-stats learning-stats">${cards}</div>
    <div class="feedback">首次作答會保留，不因重玩而改寫。答案與摘要只存在這個瀏覽器，遊戲不傳送姓名或成績。若用於課堂研究，請先安排適當同意；要確認記憶維持，可隔一至兩週用新情境再問一次。</div>
    <div class="modal-next"><small>總遊戲珍珠 ${save.score}・已取得 ${save.medals[1] && save.medals[2] ? '2' : save.medals[1] ? '1' : '0'} 把鑰匙</small>
      <button id="downloadReport">下載匿名摘要　↓</button></div>
    <div class="modal-next"><small>可以再玩；首次作答紀錄會保留</small><button id="reportClose">回到旅程　→</button></div>`;
  document.querySelector('#downloadReport').addEventListener('click', downloadLearningReport);
  document.querySelector('#reportClose').addEventListener('click', closeModal);
  document.querySelector('#modalStage').textContent = '學習紀錄';
  document.querySelector('#roundLabel').textContent = '兩關完成';
  document.querySelector('#progressFill').style.width = '100%';
}

function downloadLearningReport() {
  const report = {
    format: 'little-dreamer-learning-summary-v1',
    containsPersonalIdentifiers: false,
    precheck: save.learning.pre,
    postcheck: save.learning.post,
    firstTryByItem: save.learning.firstTry,
    firstTryBySkill: skillPractice()
  };
  const blob = new Blob([JSON.stringify(report, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'blue-hole-learning-summary.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('匿名摘要已下載到這台裝置');
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = '';
}

document.querySelector('#startBtn').addEventListener('click', () => document.querySelector('#journey').scrollIntoView({behavior: 'smooth'}));
document.querySelectorAll('[data-stage]').forEach(button => button.addEventListener('click', () => begin(Number(button.dataset.stage))));
document.querySelector('#closeModal').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closeModal(); });
document.querySelector('#howBtn').addEventListener('click', () => {
  document.querySelector('#modalStage').textContent = '探險須知';
  document.querySelector('#roundLabel').textContent = '藍洞小指南';
  document.querySelector('#progressFill').style.width = '100%';
  content.innerHTML = `<div class="game-kicker">出發前的小提醒　✦</div><h2 id="modalTitle">慢慢探索，放心選擇</h2>
    <p class="game-desc">每關有 3 個情境挑戰，答對至少 2 題取得鑰匙。第一次進入遊戲會先做 3 題起點檢查；兩關完成後有 3 題新情境快速檢查。檢查不計珍珠、不影響鑰匙。</p>
    <div class="feedback">珍珠和關卡分數是遊戲表現；起點／結尾檢查與首次答題紀錄是學習線索，不是考試或精熟證明。資料只留在這個瀏覽器。遊戲不提供真實投資建議，重要的金錢決定請和信任的大人討論。</div>
    <div class="modal-next"><small>準備好了嗎？</small><button id="howStart">開始第一關　→</button></div>`;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  document.querySelector('#howStart').addEventListener('click', () => begin(1));
});
document.querySelector('#soundToggle').addEventListener('click', event => {
  save.sound = !save.sound;
  event.currentTarget.innerHTML = `${save.sound ? '♪' : '♫'} <span>${save.sound ? '音效已開' : '音效已關'}</span>`;
  persist();
  showToast(save.sound ? '音效功能已開啟' : '音效功能已關閉');
});
paintProgress();
if (save.sound) document.querySelector('#soundToggle').innerHTML = '♪ <span>音效已開</span>';
