(function () {
  'use strict';

  const Music = window.DawnMusic;
  const Physics = window.DawnPhysics;
  const Presets = window.DawnPresets;
  const Audio = window.DawnAudio;
  const Renderer = window.DawnRenderer;

  const STORAGE_THEME = 'dawn-loom:theme';
  const STORAGE_SITE_THEME = 'cooljz-site:theme';
  const STORAGE_UNLOCKED = 'dawn-loom:postcard-unlocked';
  const FIXED_DT = 1 / 60;
  const UNLOCK_NOTE_THRESHOLD = 29;

  const $ = (sel) => document.querySelector(sel);

  const canvas = $('#stageCanvas');
  const ctx = canvas.getContext('2d');
  const stageWrap = $('#stageWrap');

  const audio = Audio.createAudioEngine({ music: Music });

  let theme =
    readStorage(STORAGE_THEME) ||
    readStorage(STORAGE_SITE_THEME) ||
    (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);

  let currentPresetId = 'dawn-nocturne';
  let scene = Presets.getPreset(currentPresetId);
  let world = {
    elements: JSON.parse(JSON.stringify(scene.elements)),
    marbles: [],
    time: 0,
    nextMarbleId: 1,
  };

  let running = true;
  let muted = false;
  let volume = 0.72;
  let padEnabled = false;
  let dawnGlow = true;
  let showTrajectory = false;
  let cachedTrajectories = [];
  let trajDirty = true;
  let tool = 'select';
  let selectedId = null;
  let hoverId = null;
  let draftChime = null;
  let pendingPortalPair = null;
  let dragState = null;

  let history = [];
  let redoStack = [];
  const MAX_HISTORY = 40;

  let ripples = [];
  let sparks = [];
  let noteCount = 0;
  let recentNotes = [];
  let lastNoteName = '—';
  let postcardUnlocked = readStorage(STORAGE_UNLOCKED) === '1';

  let transform = Renderer.createTransform(800, 500);
  let nextElSeq = 1;
  let toastTimer = null;

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch {
      // ignore storage failure (e.g. strict file:// privacy mode)
    }
  }

  function showToast(msg, ms) {
    const el = $('#stageToast');
    el.textContent = msg;
    el.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
    }, ms || 2200);
  }

  function makeId(prefix) {
    nextElSeq += 1;
    return `${prefix}-${Date.now().toString(36).slice(-4)}-${nextElSeq}`;
  }

  function snapshotElements() {
    return JSON.parse(JSON.stringify(world.elements));
  }

  function pushHistory() {
    history.push(snapshotElements());
    if (history.length > MAX_HISTORY) history.shift();
    redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    $('#btnUndo').disabled = history.length === 0;
    $('#btnRedo').disabled = redoStack.length === 0;
  }

  function undo() {
    if (history.length === 0) return;
    redoStack.push(snapshotElements());
    world.elements = history.pop();
    if (selectedId && !world.elements.some((e) => e.id === selectedId)) {
      selectedId = null;
    }
    updateHistoryButtons();
    renderSelectionInspector();
    showToast('已撤销上一步');
  }

  function redo() {
    if (redoStack.length === 0) return;
    history.push(snapshotElements());
    world.elements = redoStack.pop();
    updateHistoryButtons();
    renderSelectionInspector();
    showToast('已重做');
  }

  function updateAudioButton() {
    const btn = $('#btnAudio');
    const label = $('#audioLabel');
    btn.classList.remove('is-live', 'is-muted');
    if (muted) {
      btn.classList.add('is-muted');
      label.textContent = '已静音';
    } else if (audio.isReady()) {
      btn.classList.add('is-live');
      label.textContent = '声音已开启';
    } else {
      label.textContent = '点击开启声音';
    }
  }

  function ensureAudio() {
    const prev = audio.isReady();
    audio.unlock();
    if (!prev && audio.isReady()) {
      updateAudioButton();
    }
    setTimeout(updateAudioButton, 80);
  }

  function applySceneMeta() {
    $('#ctrlScale').value = scene.scaleId;
    $('#ctrlVoice').value = scene.defaultVoice || 'marimba';
    $('#ctrlBpm').value = String(scene.bpm);
    $('#outBpm').textContent = String(scene.bpm);
    $('#ctrlGravity').value = String(scene.gravity);
    $('#outGravity').textContent = `${Number(scene.gravity).toFixed(2).replace(/\.00$/, '.0')}×`;
    $('#ctrlReverb').value = String(scene.reverb);
    $('#outReverb').textContent = `${Math.round(scene.reverb * 100)}%`;
    $('#inspSceneMeta').textContent = scene.subtitle || '';
    if ($('#ctrlNoDrag')) $('#ctrlNoDrag').checked = Boolean(scene.noDrag);
    trajDirty = true;

    audio.setBpm(scene.bpm);
    audio.setReverb(scene.reverb);
    audio.setScale(scene.scaleId);

    document.querySelectorAll('.preset-btn').forEach((btn) => {
      const active = btn.getAttribute('data-preset') === currentPresetId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function loadPreset(presetObj, presetId) {
    scene = JSON.parse(JSON.stringify(presetObj));
    currentPresetId = presetId || presetObj.id || 'shared';
    world.elements = JSON.parse(JSON.stringify(scene.elements));
    world.marbles = [];
    world.time = 0;
    selectedId = null;
    hoverId = null;
    draftChime = null;
    pendingPortalPair = null;
    ripples = [];
    sparks = [];
    history = [];
    redoStack = [];
    updateHistoryButtons();
    applySceneMeta();
    renderSelectionInspector();
  }

  function buildPresetButtons() {
    const group = $('#presetGroup');
    group.innerHTML = '';
    for (const p of Presets.getPresetList()) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('data-preset', p.id);
      btn.textContent = p.name;
      btn.title = p.subtitle;
      btn.addEventListener('click', () => {
        ensureAudio();
        loadPreset(Presets.getPreset(p.id), p.id);
        showToast(`已切换：${p.name}`);
      });
      group.appendChild(btn);
    }
  }

  function buildScaleOptions() {
    const sel = $('#ctrlScale');
    sel.innerHTML = '';
    for (const sc of Music.getScaleList()) {
      const opt = document.createElement('option');
      opt.value = sc.id;
      opt.textContent = `${sc.name} · ${sc.subtitle}`;
      sel.appendChild(opt);
    }
  }

  function setTool(nextTool) {
    tool = nextTool;
    draftChime = null;
    pendingPortalPair = null;
    document.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-tool') === tool);
    });
    const cursorMap = {
      select: 'default',
      chime: 'crosshair',
      emitter: 'copy',
      bumper: 'copy',
      well: 'copy',
      gate: 'copy',
      portal: 'copy',
      marble: 'pointer',
      erase: 'not-allowed',
    };
    canvas.style.cursor = cursorMap[tool] || 'default';
    if (tool === 'portal') {
      showToast('点击画布放置传送门入口，再点击放置出口');
    } else if (tool === 'chime') {
      showToast('按住拖拽绘制琴键，长度决定音高');
    }
  }

  function setTheme(next) {
    theme = next === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    writeStorage(STORAGE_THEME, theme);
    $('#btnTheme').textContent = theme === 'dark' ? '暖纸' : '深夜';
  }

  function hitTestElement(wx, wy) {
    // Check chime endpoints first for smooth resizing
    for (let i = world.elements.length - 1; i >= 0; i -= 1) {
      const el = world.elements[i];
      if (el.type === 'chime') {
        if (Math.hypot(wx - el.x1, wy - el.y1) <= 13) return { el, part: 'p1' };
        if (Math.hypot(wx - el.x2, wy - el.y2) <= 13) return { el, part: 'p2' };
      }
    }
    // Check centers / bodies
    for (let i = world.elements.length - 1; i >= 0; i -= 1) {
      const el = world.elements[i];
      if (el.type === 'chime') {
        const vx = el.x2 - el.x1;
        const vy = el.y2 - el.y1;
        const lenSq = vx * vx + vy * vy || 1;
        const t = Math.max(0, Math.min(1, ((wx - el.x1) * vx + (wy - el.y1) * vy) / lenSq));
        const px = el.x1 + vx * t;
        const py = el.y1 + vy * t;
        if (Math.hypot(wx - px, wy - py) <= 12) return { el, part: 'body' };
      } else {
        const r = Math.max(24, (el.radius || 22) + 6);
        if (Math.hypot(wx - el.x, wy - el.y) <= r) return { el, part: 'body' };
      }
    }
    return null;
  }

  function renderSelectionInspector() {
    const body = $('#selectionBody');
    const delBtn = $('#btnDeleteSel');
    const el = world.elements.find((x) => x.id === selectedId);
    if (!el) {
      delBtn.hidden = true;
      body.className = 'insp-empty';
      body.textContent = '点击画布上的琴键、发射器、鼓点或引力井即可微调。';
      return;
    }

    delBtn.hidden = false;
    body.className = '';
    body.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.style.display = 'flex';
    wrap.style.flexDirection = 'column';
    wrap.style.gap = '9px';

    if (el.type === 'chime') {
      const midi = Physics.computeChimeMidi(el, scene.scaleId, Music);
      const isLocked = typeof el.fixedMidi === 'number' && Number.isFinite(el.fixedMidi);
      const info = document.createElement('div');
      info.className = 'field-row';
      info.innerHTML = `<span>琴键音高</span><output>${Music.midiToName(midi)}${isLocked ? ' · 锁音' : ''} (${Math.round(Physics.segmentLength(el))}px)</output>`;
      wrap.appendChild(info);

      const lockLab = document.createElement('label');
      lockLab.className = 'check-label';
      const lockChk = document.createElement('input');
      lockChk.type = 'checkbox';
      lockChk.checked = isLocked;
      const lockSpan = document.createElement('span');
      lockSpan.textContent = '锁定音高（独立于长度，支持半音）';
      lockLab.append(lockChk, lockSpan);
      lockChk.addEventListener('change', () => {
        pushHistory();
        if (lockChk.checked) {
          el.fixedMidi = Physics.computeChimeMidi(el, scene.scaleId, Music);
        } else {
          delete el.fixedMidi;
        }
        renderSelectionInspector();
      });
      wrap.appendChild(lockLab);

      wrap.appendChild(makeSelectField('音色', [
        ['marimba', '木琴 (Marimba)'],
        ['bell', '玻璃钟 (Bell)'],
        ['rhodes', '电钢 (Rhodes)'],
        ['pluck', '拨弦 (Pluck)'],
      ], el.voice, (v) => {
        pushHistory();
        el.voice = v;
      }));

      if (isLocked) {
        wrap.appendChild(makeRangeField('锁定音高 (半音)', 36, 96, 1, el.fixedMidi, (v) => Music.midiToName(Number(v)), (v) => {
          el.fixedMidi = Number(v);
          info.querySelector('output').textContent = `${Music.midiToName(el.fixedMidi)} · 锁音 (${Math.round(Physics.segmentLength(el))}px)`;
        }));
      } else {
        wrap.appendChild(makeRangeField('音阶微调', -4, 4, 1, el.pitchOffset || 0, (v) => `${v > 0 ? '+' : ''}${v}`, (v) => {
          el.pitchOffset = Number(v);
          const m = Physics.computeChimeMidi(el, scene.scaleId, Music);
          info.querySelector('output').textContent = `${Music.midiToName(m)} (${Math.round(Physics.segmentLength(el))}px)`;
        }));
      }

      wrap.appendChild(makeRangeField('弹性系数', 0.25, 1.15, 0.02, el.restitution || 0.88, (v) => `${Number(v).toFixed(2)}`, (v) => {
        el.restitution = Number(v);
        trajDirty = true;
      }));
    } else if (el.type === 'emitter') {
      const hasRatchet = Array.isArray(el.angles) && el.angles.length > 1;
      const ratchetWrap = document.createElement('div');
      ratchetWrap.className = 'field';
      const rLab = document.createElement('span');
      rLab.className = 'field-label';
      rLab.textContent = hasRatchet ? `棘轮扇形轮询（${el.angles.length} 通道）` : '发射模式（单向 / 棘轮多通道）';
      const seg = document.createElement('div');
      seg.className = 'seg-mini';
      for (const count of [1, 2, 4, 8]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = count === 1 ? '单向' : `${count}道`;
        const active = (count === 1 && !hasRatchet) || (hasRatchet && el.angles.length === count);
        if (active) b.className = 'is-active';
        b.addEventListener('click', () => {
          pushHistory();
          if (count === 1) {
            delete el.angles;
            delete el.speeds;
            delete el.angleIdx;
          } else {
            const center = Number.isFinite(el.angle) ? el.angle : Math.PI / 2;
            const span = count === 2 ? 0.36 : count === 4 ? 0.72 : 1.05;
            el.angles = Array.from({ length: count }, (_, idx) =>
              Math.round((center - span / 2 + (span * idx) / (count - 1)) * 1000) / 1000
            );
            el.angleIdx = 0;
            el.angle = el.angles[0];
          }
          trajDirty = true;
          renderSelectionInspector();
        });
        seg.appendChild(b);
      }
      ratchetWrap.append(rLab, seg);
      wrap.appendChild(ratchetWrap);

      wrap.appendChild(makeRangeField('发射角度', -180, 180, 2, Math.round((el.angle * 180) / Math.PI), (v) => `${v}°`, (v) => {
        const nextAngle = (Number(v) * Math.PI) / 180;
        if (Array.isArray(el.angles) && el.angles.length > 1) {
          const delta = nextAngle - el.angle;
          el.angles = el.angles.map((a) => a + delta);
        }
        el.angle = nextAngle;
        trajDirty = true;
      }));
      wrap.appendChild(makeRangeField('初速度', 30, 420, 5, Math.round(el.speed || 120), (v) => `${v}`, (v) => {
        el.speed = Number(v);
        delete el.speeds;
        trajDirty = true;
      }));
      wrap.appendChild(makeRangeField('节奏脉冲 (Pulses)', 1, 8, 1, el.pulses || 4, (v) => `${v}/${el.steps || 8}`, (v) => {
        el.pulses = Number(v);
      }));
      wrap.appendChild(makeRangeField('节奏步长 (Steps)', 2, 16, 1, el.steps || 8, (v) => `${v}`, (v) => {
        el.steps = Number(v);
        if (el.pulses > el.steps) el.pulses = el.steps;
      }));
      wrap.appendChild(makeRangeField('节拍分频', 1, 8, 1, el.rateDiv || 2, (v) => `×${v}`, (v) => {
        el.rateDiv = Number(v);
      }));
    } else if (el.type === 'bumper') {
      wrap.appendChild(makeSelectField('打击音色', [
        ['wood', '木鱼 (Wood)'],
        ['kick', '底鼓 (Kick)'],
        ['rim', '鼓边 (Rim)'],
      ], el.sound || 'wood', (v) => {
        pushHistory();
        el.sound = v;
      }));
      wrap.appendChild(makeRangeField('反弹增益', 0.9, 1.8, 0.05, el.boost || 1.18, (v) => `${Number(v).toFixed(2)}×`, (v) => {
        el.boost = Number(v);
      }));
    } else if (el.type === 'well') {
      const seg = document.createElement('div');
      seg.className = 'seg-mini';
      const bAtt = document.createElement('button');
      bAtt.type = 'button';
      bAtt.textContent = '引力 (吸引)';
      bAtt.className = el.mode !== 'repel' ? 'is-active' : '';
      const bRep = document.createElement('button');
      bRep.type = 'button';
      bRep.textContent = '斥力 (推开)';
      bRep.className = el.mode === 'repel' ? 'is-active' : '';
      bAtt.addEventListener('click', () => {
        pushHistory();
        el.mode = 'attract';
        renderSelectionInspector();
      });
      bRep.addEventListener('click', () => {
        pushHistory();
        el.mode = 'repel';
        renderSelectionInspector();
      });
      seg.append(bAtt, bRep);
      wrap.appendChild(seg);
      wrap.appendChild(makeRangeField('场强', 60000, 480000, 10000, el.strength || 180000, (v) => `${Math.round(v / 1000)}k`, (v) => {
        el.strength = Number(v);
      }));
    } else if (el.type === 'gate') {
      wrap.appendChild(makeRangeField('角度 A', -65, 65, 1, Math.round((el.angleA * 180) / Math.PI), (v) => `${v}°`, (v) => {
        el.angleA = (Number(v) * Math.PI) / 180;
      }));
      wrap.appendChild(makeRangeField('角度 B', -65, 65, 1, Math.round((el.angleB * 180) / Math.PI), (v) => `${v}°`, (v) => {
        el.angleB = (Number(v) * Math.PI) / 180;
      }));
    } else if (el.type === 'portal') {
      wrap.appendChild(makeRangeField('出射角度', -180, 180, 5, Math.round((el.exitAngle * 180) / Math.PI), (v) => `${v}°`, (v) => {
        el.exitAngle = (Number(v) * Math.PI) / 180;
      }));
      const note = document.createElement('div');
      note.className = 'insp-empty';
      note.textContent = `传送配对组：${el.pairId}`;
      wrap.appendChild(note);
    }

    body.appendChild(wrap);
  }

  function makeSelectField(label, options, value, onChange) {
    const field = document.createElement('label');
    field.className = 'field';
    const lab = document.createElement('span');
    lab.className = 'field-label';
    lab.textContent = label;
    const sel = document.createElement('select');
    sel.className = 'select-input';
    for (const [val, text] of options) {
      const o = document.createElement('option');
      o.value = val;
      o.textContent = text;
      sel.appendChild(o);
    }
    sel.value = value;
    sel.addEventListener('change', () => onChange(sel.value));
    field.append(lab, sel);
    return field;
  }

  function makeRangeField(label, min, max, step, value, fmt, onInput) {
    const field = document.createElement('label');
    field.className = 'field';
    const row = document.createElement('span');
    row.className = 'field-row';
    const sp = document.createElement('span');
    sp.textContent = label;
    const out = document.createElement('output');
    out.textContent = fmt(value);
    row.append(sp, out);
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(value);
    inp.addEventListener('input', () => {
      out.textContent = fmt(inp.value);
      onInput(inp.value);
    });
    field.append(row, inp);
    return field;
  }

  function deleteSelected() {
    if (!selectedId) return;
    pushHistory();
    const target = world.elements.find((e) => e.id === selectedId);
    if (target && target.type === 'portal' && target.pairId) {
      world.elements = world.elements.filter((e) => !(e.type === 'portal' && e.pairId === target.pairId));
    } else {
      world.elements = world.elements.filter((e) => e.id !== selectedId);
    }
    selectedId = null;
    renderSelectionInspector();
  }

  function clampWorld(x, y) {
    return {
      x: Math.max(24, Math.min(Physics.WORLD_WIDTH - 24, x)),
      y: Math.max(24, Math.min(Physics.WORLD_HEIGHT - 24, y)),
    };
  }

  function onPointerDown(e) {
    ensureAudio();
    const rect = canvas.getBoundingClientRect();
    const pt = Renderer.clientToWorld(e.clientX, e.clientY, rect, transform);

    // Right click anywhere drops a marble immediately
    if (e.button === 2 || tool === 'marble') {
      Physics.createMarble(world, { x: pt.x, y: pt.y, vx: (Math.random() - 0.5) * 40, vy: 20, color: Math.random() > 0.5 ? 'accent' : 'signal' });
      spawnRipple(pt.x, pt.y, 'accent', 8, 55, 0.45);
      return;
    }

    if (tool === 'erase') {
      const hit = hitTestElement(pt.x, pt.y);
      if (hit) {
        selectedId = hit.el.id;
        deleteSelected();
        showToast('已删除元件');
      }
      return;
    }

    if (tool === 'chime') {
      const c = clampWorld(pt.x, pt.y);
      draftChime = { x1: c.x, y1: c.y, x2: c.x, y2: c.y };
      canvas.setPointerCapture(e.pointerId);
      return;
    }

    if (tool === 'emitter') {
      pushHistory();
      const c = clampWorld(pt.x, pt.y);
      const el = {
        id: makeId('em'),
        type: 'emitter',
        x: c.x,
        y: c.y,
        angle: Math.PI / 2,
        speed: 110,
        rateDiv: 2,
        pulses: 4,
        steps: 8,
        color: world.elements.filter((x) => x.type === 'emitter').length % 2 === 0 ? 'accent' : 'signal',
        stepIdx: 0,
        accum: 0.9,
      };
      world.elements.push(el);
      selectedId = el.id;
      renderSelectionInspector();
      return;
    }

    if (tool === 'bumper') {
      pushHistory();
      const c = clampWorld(pt.x, pt.y);
      const el = { id: makeId('bm'), type: 'bumper', x: c.x, y: c.y, radius: 24, boost: 1.18, sound: 'wood', energy: 0.8 };
      world.elements.push(el);
      selectedId = el.id;
      renderSelectionInspector();
      audio.playBumper('wood', 0.65, c.x / Physics.WORLD_WIDTH);
      return;
    }

    if (tool === 'well') {
      pushHistory();
      const c = clampWorld(pt.x, pt.y);
      const el = { id: makeId('wl'), type: 'well', x: c.x, y: c.y, radius: 24, strength: 185000, mode: 'attract', energy: 0 };
      world.elements.push(el);
      selectedId = el.id;
      renderSelectionInspector();
      return;
    }

    if (tool === 'gate') {
      pushHistory();
      const c = clampWorld(pt.x, pt.y);
      const el = { id: makeId('gt'), type: 'gate', x: c.x, y: c.y, radius: 38, angleA: 0.36, angleB: -0.36, state: 0, cooldown: 0, energy: 0 };
      world.elements.push(el);
      selectedId = el.id;
      renderSelectionInspector();
      return;
    }

    if (tool === 'portal') {
      const c = clampWorld(pt.x, pt.y);
      if (!pendingPortalPair) {
        pushHistory();
        const pairId = makeId('pr');
        const el = { id: makeId('pta'), type: 'portal', pairId, x: c.x, y: c.y, radius: 26, exitAngle: -Math.PI / 2, energy: 0.8 };
        world.elements.push(el);
        pendingPortalPair = pairId;
        selectedId = el.id;
        showToast('请点击画布放置配对的出口传送门');
      } else {
        const el = { id: makeId('ptb'), type: 'portal', pairId: pendingPortalPair, x: c.x, y: c.y, radius: 24, exitAngle: 0.45, energy: 0.8 };
        world.elements.push(el);
        pendingPortalPair = null;
        selectedId = el.id;
        renderSelectionInspector();
        showToast('传送门已配对完成');
      }
      return;
    }

    // Select / drag
    const hit = hitTestElement(pt.x, pt.y);
    if (hit) {
      selectedId = hit.el.id;
      renderSelectionInspector();
      pushHistory();
      dragState = {
        el: hit.el,
        part: hit.part,
        startX: pt.x,
        startY: pt.y,
        orig: JSON.parse(JSON.stringify(hit.el)),
      };
      canvas.setPointerCapture(e.pointerId);
    } else {
      selectedId = null;
      renderSelectionInspector();
    }
  }

  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    const pt = Renderer.clientToWorld(e.clientX, e.clientY, rect, transform);

    if (draftChime) {
      const c = clampWorld(pt.x, pt.y);
      draftChime.x2 = c.x;
      draftChime.y2 = c.y;
      return;
    }

    if (dragState) {
      const { el, part, startX, startY, orig } = dragState;
      const dx = pt.x - startX;
      const dy = pt.y - startY;
      if (el.type === 'chime') {
        if (part === 'p1') {
          const c = clampWorld(orig.x1 + dx, orig.y1 + dy);
          el.x1 = c.x;
          el.y1 = c.y;
        } else if (part === 'p2') {
          const c = clampWorld(orig.x2 + dx, orig.y2 + dy);
          el.x2 = c.x;
          el.y2 = c.y;
        } else {
          el.x1 = orig.x1 + dx;
          el.y1 = orig.y1 + dy;
          el.x2 = orig.x2 + dx;
          el.y2 = orig.y2 + dy;
        }
        renderSelectionInspector();
      } else {
        const c = clampWorld(orig.x + dx, orig.y + dy);
        el.x = c.x;
        el.y = c.y;
      }
      return;
    }

    const hit = hitTestElement(pt.x, pt.y);
    hoverId = hit ? hit.el.id : null;
  }

  function onPointerUp(e) {
    if (draftChime) {
      const len = Math.hypot(draftChime.x2 - draftChime.x1, draftChime.y2 - draftChime.y1);
      if (len >= 32) {
        pushHistory();
        const el = {
          id: makeId('ch'),
          type: 'chime',
          x1: draftChime.x1,
          y1: draftChime.y1,
          x2: draftChime.x2,
          y2: draftChime.y2,
          voice: scene.defaultVoice || 'marimba',
          restitution: 0.88,
          pitchOffset: 0,
          energy: 0.9,
          phase: 0,
        };
        world.elements.push(el);
        selectedId = el.id;
        renderSelectionInspector();
        const midi = Physics.computeChimeMidi(el, scene.scaleId, Music);
        audio.playChime(midi, 0.72, el.voice, ((el.x1 + el.x2) / 2) / Physics.WORLD_WIDTH);
        registerNote(midi);
      }
      draftChime = null;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    }

    if (dragState) {
      dragState = null;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    }
  }

  function onWheel(e) {
    const el = world.elements.find((x) => x.id === (selectedId || hoverId));
    if (!el) return;
    if (el.type === 'emitter' || el.type === 'portal') {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.09 : -0.09;
      if (el.type === 'emitter') el.angle += delta;
      else el.exitAngle += delta;
      renderSelectionInspector();
    } else if (el.type === 'gate') {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.05 : -0.05;
      el.angleA += delta;
      el.angleB -= delta;
      renderSelectionInspector();
    }
  }

  function spawnRipple(x, y, color, r0, speed, maxT) {
    ripples.push({ x, y, color, r0: r0 || 6, speed: speed || 78, t: 0, maxT: maxT || 0.58 });
    if (ripples.length > 60) ripples.shift();
  }

  function spawnSparks(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 120;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 1.8 + Math.random() * 1.8,
        color,
        t: 0,
        maxT: 0.32 + Math.random() * 0.24,
      });
    }
    if (sparks.length > 160) sparks.splice(0, sparks.length - 160);
  }

  function registerNote(midi) {
    noteCount += 1;
    recentNotes.push(midi);
    if (recentNotes.length > 72) recentNotes.shift();
    lastNoteName = Music.midiToName(midi);

    if (!postcardUnlocked && noteCount >= UNLOCK_NOTE_THRESHOLD) {
      postcardUnlocked = true;
      writeStorage(STORAGE_UNLOCKED, '1');
      $('#btnPostcard').classList.add('is-unlocked');
      showToast('已收集 29 个音符 · 点击右上角 2026·12·29 查看音符明信片', 3800);
    }
  }

  function handleEvents(events) {
    for (const ev of events) {
      if (ev.kind === 'chime') {
        audio.playChime(ev.midi, ev.velocity, ev.voice, ev.x / Physics.WORLD_WIDTH);
        spawnRipple(ev.x, ev.y, ev.voice === 'bell' ? 'signal' : 'accent', 8, 88 + ev.velocity * 40, 0.55);
        spawnSparks(ev.x, ev.y, ev.color || 'accent', 5);
        registerNote(ev.midi);
      } else if (ev.kind === 'bumper') {
        audio.playBumper(ev.sound, ev.velocity, ev.x / Physics.WORLD_WIDTH);
        spawnRipple(ev.x, ev.y, ev.sound === 'rim' ? 'signal' : 'accent', 18, 95, 0.42);
        spawnSparks(ev.x, ev.y, 'accent', 4);
      } else if (ev.kind === 'portal') {
        spawnRipple(ev.x, ev.y, 'signal', 10, 105, 0.48);
      } else if (ev.kind === 'gate') {
        spawnRipple(ev.x, ev.y, 'ink', 6, 52, 0.28);
      }
    }
  }

  function renderConstellation() {
    const svg = $('#constellationSvg');
    const c = Music.buildConstellation(recentNotes, 440, 150);
    const meta = $('#constellationMeta');
    if (c.points.length === 0) {
      meta.textContent = '先让弹珠弹几个音符吧';
      svg.innerHTML = `<text x="220" y="78" text-anchor="middle" fill="var(--ink-faint)" font-size="12">画布正在酝酿第一串音符…</text>`;
      return;
    }
    meta.textContent = `${c.summary.count} 音 · ${c.summary.lowName}–${c.summary.highName} · 主音 ${c.summary.dominantName}`;
    const edgeLines = c.edges
      .map((ed) => `<line x1="${ed.x1}" y1="${ed.y1}" x2="${ed.x2}" y2="${ed.y2}" stroke="var(--border-strong)" stroke-width="1.2" opacity="0.72" />`)
      .join('');
    const dots = c.points
      .map((p, i) => {
        const col = i === c.points.length - 1 ? 'var(--accent)' : i % 3 === 0 ? 'var(--signal)' : 'var(--ink)';
        return `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="${col}"><title>${p.name}</title></circle>`;
      })
      .join('');
    svg.innerHTML = edgeLines + dots;
  }

  function openPostcard() {
    renderConstellation();
    const modal = $('#postcardModal');
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    postcardUnlocked = true;
    writeStorage(STORAGE_UNLOCKED, '1');
    $('#btnPostcard').classList.add('is-unlocked');
  }

  function closePostcard() {
    const modal = $('#postcardModal');
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
  }

  function openHelp() {
    closePostcard();
    const modal = $('#helpModal');
    if (!modal) return;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeHelp() {
    const modal = $('#helpModal');
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
  }

  function shareUrl() {
    const payload = Presets.serializeScene({
      name: scene.name,
      bpm: scene.bpm,
      gravity: scene.gravity,
      noDrag: Boolean(scene.noDrag),
      scaleId: scene.scaleId,
      reverb: scene.reverb,
      defaultVoice: scene.defaultVoice,
      elements: world.elements,
    });
    const url = `${window.location.href.split('#')[0]}#scene=${payload}`;
    window.history.replaceState(null, '', `#scene=${payload}`);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        showToast('分享链接已复制到剪贴板');
      }).catch(() => {
        showToast('链接已更新到地址栏，可直接复制');
      });
    } else {
      showToast('链接已更新到地址栏，可直接复制');
    }
  }

  function exportPng() {
    const sc = Music.getScale(scene.scaleId);
    const now = new Date();
    const dateLabel = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    Renderer.exportPostcardPng(canvas, {
      theme,
      presetId: currentPresetId,
      sceneName: scene.name,
      scaleName: sc.name,
      bpm: scene.bpm,
      noteCount,
      dateLabel: `${dateLabel} · DAWN`,
      fileDate: dateLabel.replace(/-/g, ''),
    });
    showToast('已导出 PNG 明信片');
  }

  // Resize canvas sharply
  let viewW = 800;
  let viewH = 500;
  let dpr = 1;

  function resizeCanvas() {
    const rect = stageWrap.getBoundingClientRect();
    viewW = Math.max(240, Math.floor(rect.width));
    viewH = Math.max(200, Math.floor(rect.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    canvas.style.width = `${viewW}px`;
    canvas.style.height = `${viewH}px`;
  }

  // Wire controls
  function bindUI() {
    buildPresetButtons();
    buildScaleOptions();
    setTheme(theme);

    if (postcardUnlocked) {
      $('#btnPostcard').classList.add('is-unlocked');
    }

    document.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ensureAudio();
        setTool(btn.getAttribute('data-tool'));
      });
    });

    $('#btnPlay').addEventListener('click', () => {
      ensureAudio();
      running = !running;
      $('#btnPlay').textContent = running ? '暂停' : '播放';
      $('#btnPlay').setAttribute('aria-pressed', running ? 'true' : 'false');
    });

    $('#btnClearMarbles').addEventListener('click', () => {
      world.marbles = [];
      ripples = [];
      sparks = [];
      showToast('已清空弹珠');
    });

    $('#btnUndo').addEventListener('click', undo);
    $('#btnRedo').addEventListener('click', redo);

    $('#btnAudio').addEventListener('click', () => {
      if (!audio.isReady()) {
        ensureAudio();
        muted = false;
        audio.setMuted(false);
        showToast('声音已开启');
      } else {
        muted = !muted;
        audio.setMuted(muted);
      }
      updateAudioButton();
    });

    $('#btnTheme').addEventListener('click', () => {
      setTheme(theme === 'dark' ? 'light' : 'dark');
    });

    $('#btnShare').addEventListener('click', shareUrl);
    $('#btnExport').addEventListener('click', exportPng);
    $('#btnHelp')?.addEventListener('click', openHelp);
    $('#btnCloseHelp')?.addEventListener('click', closeHelp);
    $('#btnHelpGotIt')?.addEventListener('click', () => {
      ensureAudio();
      closeHelp();
    });
    $('#helpModal')?.addEventListener('click', (e) => {
      if (e.target === $('#helpModal')) closeHelp();
    });

    // Hide back-home link when embedded inside an iframe (e.g. /projects/dawn-loom/)
    if (window.self !== window.top) {
      const backBtn = $('#btnBackHome');
      if (backBtn) backBtn.hidden = true;
    }

    $('#btnPostcard').addEventListener('click', () => {
      closeHelp();
      openPostcard();
    });
    $('#btnClosePostcard').addEventListener('click', closePostcard);
    $('#btnPostcardKeep').addEventListener('click', closePostcard);
    $('#btnPostcardExport').addEventListener('click', exportPng);
    $('#postcardModal').addEventListener('click', (e) => {
      if (e.target === $('#postcardModal')) closePostcard();
    });

    $('#btnDeleteSel').addEventListener('click', deleteSelected);

    $('#ctrlScale').addEventListener('change', (e) => {
      scene.scaleId = e.target.value;
      audio.setScale(scene.scaleId);
      renderSelectionInspector();
      showToast(`已切换音阶：${Music.getScale(scene.scaleId).name}`);
    });

    $('#ctrlVoice').addEventListener('change', (e) => {
      scene.defaultVoice = e.target.value;
    });

    $('#ctrlBpm').addEventListener('input', (e) => {
      scene.bpm = Number(e.target.value);
      $('#outBpm').textContent = String(scene.bpm);
      audio.setBpm(scene.bpm);
    });

    $('#ctrlGravity').addEventListener('input', (e) => {
      scene.gravity = Number(e.target.value);
      $('#outGravity').textContent = `${scene.gravity.toFixed(2).replace(/\.00$/, '.0')}×`;
      trajDirty = true;
    });

    $('#ctrlReverb').addEventListener('input', (e) => {
      scene.reverb = Number(e.target.value);
      $('#outReverb').textContent = `${Math.round(scene.reverb * 100)}%`;
      audio.setReverb(scene.reverb);
    });

    $('#ctrlVolume').addEventListener('input', (e) => {
      volume = Number(e.target.value);
      $('#outVolume').textContent = `${Math.round(volume * 100)}%`;
      audio.setVolume(volume);
    });

    $('#ctrlPad').addEventListener('change', (e) => {
      ensureAudio();
      padEnabled = e.target.checked;
      audio.setPadEnabled(padEnabled);
    });

    $('#ctrlGlow').addEventListener('change', (e) => {
      dawnGlow = e.target.checked;
    });

    $('#ctrlTrajectory')?.addEventListener('change', (e) => {
      showTrajectory = e.target.checked;
      trajDirty = true;
    });

    $('#ctrlNoDrag')?.addEventListener('change', (e) => {
      scene.noDrag = e.target.checked;
      trajDirty = true;
    });

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('resize', resizeCanvas);

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      const k = e.key.toLowerCase();
      if (k === ' ') {
        e.preventDefault();
        $('#btnPlay').click();
      } else if (k === 'escape') {
        closePostcard();
        closeHelp();
        setTool('select');
      } else if (k === 'backspace' || k === 'delete') {
        deleteSelected();
      } else if (k === 'v') setTool('select');
      else if (k === 'c') setTool('chime');
      else if (k === 'e') setTool('emitter');
      else if (k === 'b') setTool('bumper');
      else if (k === 'w') setTool('well');
      else if (k === 'g') setTool('gate');
      else if (k === 'p') setTool('portal');
      else if (k === 'm') setTool('marble');
      else if (k === 'x') setTool('erase');
      else if (k === '?' || k === 'h') {
        if ($('#helpModal') && $('#helpModal').hidden) openHelp();
        else closeHelp();
      } else if (k === 'k') {
        if ($('#postcardModal').hidden) openPostcard();
        else closePostcard();
      }
    });
  }

  // Main fixed-timestep simulation loop
  let lastTs = performance.now();
  let accumulator = 0;
  let statTick = 0;

  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    if (running) {
      accumulator += dt;
      while (accumulator >= FIXED_DT) {
        const res = Physics.stepWorld(world, FIXED_DT, {
          bpm: scene.bpm,
          gravity: scene.gravity,
          noDrag: Boolean(scene.noDrag),
          scaleId: scene.scaleId,
          music: Music,
        });
        handleEvents(res.events);
        accumulator -= FIXED_DT;
      }
    }

    // Recompute predicted trajectories on demand (when toggle enabled or actively dragging/drawing)
    const wantTraj = showTrajectory || Boolean(dragState) || Boolean(draftChime);
    if (wantTraj && (trajDirty || dragState || draftChime || statTick % 12 === 0)) {
      const simEls = draftChime && Math.hypot(draftChime.x2 - draftChime.x1, draftChime.y2 - draftChime.y1) >= 24
        ? world.elements.concat([{
            id: '__draft__',
            type: 'chime',
            x1: draftChime.x1,
            y1: draftChime.y1,
            x2: draftChime.x2,
            y2: draftChime.y2,
            voice: scene.defaultVoice || 'marimba',
            restitution: 0.88,
            pitchOffset: 0,
          }])
        : world.elements;
      const selEl = world.elements.find((x) => x.id === selectedId);
      cachedTrajectories = Physics.predictTrajectories(simEls, {
        bpm: scene.bpm,
        gravity: scene.gravity,
        noDrag: Boolean(scene.noDrag),
        scaleId: scene.scaleId,
        music: Music,
      }, {
        emitterId: selEl && selEl.type === 'emitter' ? selEl.id : undefined,
        durationSec: 2.2,
        maxSpokes: 4,
      });
      trajDirty = false;
    } else if (!wantTraj) {
      cachedTrajectories = [];
    }

    // Update FX
    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      ripples[i].t += dt;
      if (ripples[i].t >= ripples[i].maxT) ripples.splice(i, 1);
    }
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const sp = sparks[i];
      sp.t += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 120 * dt;
      if (sp.t >= sp.maxT) sparks.splice(i, 1);
    }

    transform = Renderer.renderStage(ctx, viewW, viewH, dpr, world, {
      theme,
      scaleId: scene.scaleId,
      selectedId,
      hoverId,
      draftChime,
      defaultVoice: scene.defaultVoice,
      trajectories: cachedTrajectories,
      ripples,
      sparks,
      dawnGlow,
      sceneName: scene.name,
      bpm: scene.bpm,
      noteCount,
    });

    statTick += 1;
    if (statTick % 6 === 0) {
      $('#statNotes').textContent = String(noteCount);
      $('#statMarbles').textContent = String(world.marbles.length);
      $('#statLastNote').textContent = lastNoteName;
    }

    requestAnimationFrame(frame);
  }

  // Boot
  bindUI();
  resizeCanvas();

  // Load shared URL hash if present
  const hash = window.location.hash || '';
  if (hash.startsWith('#scene=')) {
    const decoded = Presets.deserializeScene(hash.slice(7));
    if (decoded) {
      loadPreset(decoded, 'shared');
      showToast('已从链接加载分享场景');
    } else {
      loadPreset(Presets.getPreset('dawn-nocturne'), 'dawn-nocturne');
    }
  } else {
    loadPreset(Presets.getPreset('dawn-nocturne'), 'dawn-nocturne');
  }

  updateAudioButton();
  requestAnimationFrame(frame);
})();
