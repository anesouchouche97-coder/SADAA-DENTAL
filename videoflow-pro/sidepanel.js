/* ============================================================
   VideoFlow Pro — sidepanel.js
   SADAA Agency AI Video Workflow Manager v1.0.0
   ============================================================ */
'use strict';

// ============================================================
// CONSTANTS
// ============================================================
const TOOL_COLORS  = { kling:'#C9A84C', elevenlabs:'#00C8A0', remotion:'#7F77DD', general:'#7A8BA5' };
const TOOL_NAMES   = { kling:'Kling', elevenlabs:'ElevenLabs', remotion:'Remotion', general:'General' };
const TOOL_CLASSES = { kling:'tool-kling', elevenlabs:'tool-elevenlabs', remotion:'tool-remotion', general:'tool-general' };
const STATUS_ORDER = ['draft','scripting','voice','video','assembly','done'];
const STAGES       = ['script','voice','video','assembly','export'];
const STAGE_LABELS = { script:'Script', voice:'Voice-Over', video:'Video Clips', assembly:'Assembly', export:'Final Export' };

// ============================================================
// UTILITIES
// ============================================================
const uid = () => (typeof crypto !== 'undefined' && crypto.randomUUID)
  ? crypto.randomUUID()
  : Date.now().toString(36) + Math.random().toString(36).slice(2);

const nowISO = () => new Date().toISOString();

function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function relTime(iso) {
  if (!iso) return '';
  const d = Date.now() - new Date(iso).getTime();
  const m = Math.floor(d/60000), h = Math.floor(d/3600000), dy = Math.floor(d/86400000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (dy === 1) return 'yesterday';
  return `${dy}d ago`;
}

function dueLabel(iso) {
  if (!iso) return null;
  const diff = new Date(iso) - new Date();
  const days = Math.ceil(diff / 86400000);
  if (days < 0) return { text:`${Math.abs(days)}d overdue`, cls:'danger' };
  if (days === 0) return { text:'Due today', cls:'warning' };
  if (days === 1) return { text:'Due tomorrow', cls:'warning' };
  return { text:`Due in ${days}d`, cls:'normal' };
}

function computeStatus(project) {
  const s = project.stages;
  if (s.export?.done) return 'done';
  if (s.assembly?.done) return 'assembly';
  if (s.video?.done) return 'video';
  if (s.voice?.done) return 'voice';
  if (s.script?.done) return 'scripting';
  return 'draft';
}

function statusPill(status) {
  const labels = { draft:'Draft', scripting:'Scripting', voice:'Voice', video:'Video', assembly:'Assembly', done:'Done' };
  return `<span class="pill pill-${esc(status)}">${esc(labels[status] || status)}</span>`;
}

function priorityPill(p) {
  return `<span class="pill pill-${esc(p)}">${esc(p)}</span>`;
}

function toolBadge(tool) {
  return `<span class="tool-badge ${esc(TOOL_CLASSES[tool] || 'tool-general')}">${esc(TOOL_NAMES[tool] || tool)}</span>`;
}

function progressDots(project) {
  const map = { script:'Script', voice:'Voice', video:'Video', assembly:'Assembly', export:'Export' };
  let html = '<div class="progress-dots">';
  STAGES.forEach((s, i) => {
    const done = project.stages[s]?.done;
    const active = !done && computeStatus(project) !== 'done' && STATUS_ORDER.indexOf(computeStatus(project)) === i + 1;
    html += `<div class="prog-dot ${done?'done':active?'active':''}" data-label="${map[s]}" title="${map[s]}"></div>`;
    if (i < STAGES.length - 1) html += '<div class="prog-line"></div>';
  });
  return html + '</div>';
}

// ============================================================
// DEFAULT PROMPTS (12)
// ============================================================
function buildDefaultPrompts() {
  return [
    {
      id:uid(), name:'Algerian patient searching on phone',
      tool:'kling', category:'hook', language:'mixed',
      text:'Cinematic close-up, Algerian man aged 30s on iPhone searching Google Maps for dentist, warm home interior lighting, realistic 4K, shallow depth of field, slight frustration on face, golden evening light, vertical 9:16 format, no text overlay',
      aspectRatio:'9:16', duration:'5s', voiceSettings:null,
      tags:['dental','hook','phone'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:'Empty dental clinic — pain scene',
      tool:'kling', category:'scene', language:'fr',
      text:'Algerian dentist in white coat sitting alone in modern dental clinic, arms crossed, looking at smartphone, empty waiting chairs, professional medical setting, cinematic color grade, ambient light, quiet atmosphere, 16:9 format',
      aspectRatio:'16:9', duration:'5s', voiceSettings:null,
      tags:['dental','clinic','empty'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:'Busy dental clinic — success scene',
      tool:'kling', category:'scene', language:'fr',
      text:'Same Algerian dentist now smiling and confident, busy dental clinic background with patients, nurse assistant visible, dentist answering phone calls, warm success atmosphere, golden hour lighting, cinematic 4K, 16:9',
      aspectRatio:'16:9', duration:'5s', voiceSettings:null,
      tags:['dental','clinic','success'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:'Google Maps screen close-up',
      tool:'kling', category:'hook', language:'mixed',
      text:'Extreme close-up of smartphone screen showing Google Maps Arabic dentist search results in Algeria, 3 clinic results visible with gold star ratings, realistic phone screen reflections, hand scrolling, 9:16 vertical',
      aspectRatio:'9:16', duration:'3s', voiceSettings:null,
      tags:['google','maps','search'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:'BBA aerial city shot',
      tool:'kling', category:'scene', language:'fr',
      text:'Aerial cinematic drone shot of Bordj Bou Arreridj Algeria city center, warm sunset light, Google Maps pin overlay animation, establishing shot, 16:9 widescreen',
      aspectRatio:'16:9', duration:'5s', voiceSettings:null,
      tags:['bba','aerial','city'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:'Authority consultant direct address',
      tool:'kling', category:'cta', language:'fr',
      text:'Algerian professional male consultant aged 38-42, looking directly at camera, confident smile, clean dark studio background with subtle gradient, broadcast quality lighting, direct address style, 16:9',
      aspectRatio:'16:9', duration:'8s', voiceSettings:null,
      tags:['consultant','cta','direct'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:'Arabic-French male consultant voice',
      tool:'elevenlabs', category:'voice', language:'mixed',
      text:'Voice direction: Algerian professional consultant, aged 38-42, bilingual Arabic/French, warm but authoritative tone. NOT a salesman — a trusted advisor who understands your problem. Calm urgency. Speaks like someone delivering important news to a friend. Speed: 0.9. Pause slightly before key statistics.',
      aspectRatio:null, duration:null,
      voiceSettings:{ speed:0.9, stability:0.75, style:'authoritative-warm' },
      tags:['voice','arabic','french','consultant'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:"Hook script — L'Hémorragie Silencieuse",
      tool:'elevenlabs', category:'hook', language:'fr',
      text:"Vous avez investi des années pour construire votre cabinet dentaire. Mais quand quelqu'un cherche un dentiste sur Google... trois cliniques récoltent TOUS les appels. Pas vous. Ce n'est pas parce qu'ils sont meilleurs. C'est parce qu'ils apparaissent en premier. [pause] Et vous êtes dans la zone invisible.",
      aspectRatio:null, duration:null, voiceSettings:null,
      tags:['hook','hemorragie','invisible'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:'Data script — 120 000 DA perdus',
      tool:'elevenlabs', category:'scene', language:'fr',
      text:"Chaque mois à Bordj Bou Arreridj, plus de six cents personnes cherchent un dentiste sur Google Maps. Le cabinet numéro un capture soixante pour cent de ces appels. Trente nouveaux patients. [pause] Cent vingt mille dinars. [pause] Qui vont à vos concurrents. Chaque mois.",
      aspectRatio:null, duration:null, voiceSettings:null,
      tags:['data','120k','bba','concurrents'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:'CTA script — WhatsApp DEMO',
      tool:'elevenlabs', category:'cta', language:'mixed',
      text:"La concurrence digitale à Bordj Bou Arreridj est encore très faible. La fenêtre est ouverte. [pause] Consultation gratuite, quinze minutes. On analyse votre position sur Google. Zéro engagement. [pause] اضغط على الرابط دابا.",
      aspectRatio:null, duration:null, voiceSettings:null,
      tags:['cta','whatsapp','demo','arabic'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:'Counter animation — 80% stat',
      tool:'remotion', category:'scene', language:'fr',
      text:"const pct = Math.round(interpolate(frame, [78, 130], [0, 80], {extrapolateLeft:'clamp',extrapolateRight:'clamp', easing: Easing.out(Easing.cubic)})); Use with fontSize:148, fontWeight:900, color:#C9A84C, textShadow glow effect. Add popIn scale animation starting at frame 78.",
      aspectRatio:null, duration:null, voiceSettings:null,
      tags:['remotion','counter','animation','stat'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    },
    {
      id:uid(), name:'Stage transition — Gold wipe',
      tool:'remotion', category:'transition', language:'en',
      text:"Gold wipe transition: const wipeWidth = interpolate(frame, [0,12], [0,1920], {extrapolateLeft:'clamp',extrapolateRight:'clamp'}); AbsoluteFill with div width=wipeWidth, background:#C9A84C, then retreat interpolate(frame,[12,24],[0,1920])",
      aspectRatio:null, duration:null, voiceSettings:null,
      tags:['remotion','transition','gold','wipe'], useCount:0, lastUsed:null, createdAt:nowISO(), projectId:null
    }
  ];
}

// ============================================================
// DEFAULT TEMPLATES (3)
// ============================================================
function buildDefaultTemplates() {
  return [
    {
      id:'tpl-dental-bba',
      name:'Dental BBA — Animation Ad',
      industry:'dental',
      adType:'animation',
      scenes:[
        {
          order:1, name:'Hook — L\'Hémorragie Silencieuse',
          klingPrompt:'Cinematic close-up, Algerian man 30s on iPhone searching Google Maps for dentist, warm home interior, 2024 realistic 4K, shallow depth of field, frustration on face, golden evening light, 9:16 vertical',
          elPrompt:"Vous avez investi des années pour construire votre cabinet dentaire. Mais quand quelqu'un cherche un dentiste sur Google... trois cliniques récoltent TOUS les appels. Pas vous.",
          duration:'5s', notes:'Hook scene — establish the problem'
        },
        {
          order:2, name:'Data — +600 searches / 120 000 DA',
          klingPrompt:'Extreme close-up smartphone screen Google Maps dentist search Bordj Bou Arreridj Algeria, 3 results with gold star ratings, hand scrolling, 9:16 vertical',
          elPrompt:'Chaque mois à Bordj Bou Arreridj, plus de six cents personnes cherchent un dentiste sur Google Maps. Cent vingt mille dinars qui vont à vos concurrents. Chaque mois.',
          duration:'5s', notes:'Data credibility scene'
        },
        {
          order:3, name:'Paradox — Split screen transformation',
          klingPrompt:'Split screen: left — Algerian dentist alone in empty clinic, right — same dentist busy with full waiting room, cinematic contrast, 16:9',
          elPrompt:"Ce n'est pas parce qu'ils sont meilleurs. C'est parce qu'ils apparaissent en premier. Et vous êtes dans la zone invisible.",
          duration:'6s', notes:'The paradox reveal'
        },
        {
          order:4, name:'Offer — 3 pillars SADAA',
          klingPrompt:'Clean motion graphics style: three golden pillars appearing with text overlays on dark background, professional corporate animation style, 16:9',
          elPrompt:'SADAA transforme votre cabinet dentaire en machine à patients. Référencement Google. Publicité ciblée. Système de conversion automatique.',
          duration:'6s', notes:'Offer presentation'
        },
        {
          order:5, name:'Pricing — 30 000 DZD ROI',
          klingPrompt:'Algerian professional consultant aged 38-42, looking directly at camera, clean dark studio, broadcast lighting, confident direct address, 16:9',
          elPrompt:'Pour trente mille dinars par mois, vous captez les patients qui cherchent déjà un dentiste. Le retour sur investissement est immédiat.',
          duration:'5s', notes:'Pricing and ROI scene'
        },
        {
          order:6, name:'CTA — WhatsApp DEMO',
          klingPrompt:'WhatsApp chat interface animation on smartphone screen, Arabic message notification, green WhatsApp brand colors, 9:16 vertical, modern clean',
          elPrompt:"La fenêtre est ouverte. Consultation gratuite, quinze minutes. Zéro engagement. [pause] اضغط على الرابط دابا.",
          duration:'5s', notes:'Final CTA — WhatsApp link'
        }
      ]
    },
    {
      id:'tpl-realestate-simple',
      name:'Real Estate BBA — Simple Ad',
      industry:'realestate',
      adType:'simple',
      scenes:[
        {
          order:1, name:'Hook — Invisible Property',
          klingPrompt:'Aerial drone shot of modern Algerian residential complex, warm sunset lighting, Google Maps pin animation overlaid, establishing wide shot, 16:9',
          elPrompt:"Votre projet immobilier est magnifique. Mais si personne ne le trouve en ligne, c'est comme s'il n'existait pas.",
          duration:'5s', notes:'Hook for real estate'
        },
        {
          order:2, name:'Problem — Missed Buyers',
          klingPrompt:'Algerian family on smartphone browsing property listings, serious expressions, modern home interior, realistic 4K, 16:9',
          elPrompt:'Chaque jour, des centaines d\'acheteurs cherchent un appartement à Bordj Bou Arreridj. Combien arrivent sur votre annonce?',
          duration:'5s', notes:'Problem statement'
        },
        {
          order:3, name:'Solution — Digital Presence',
          klingPrompt:'Professional real estate agent Algerian male 35-45 at modern desk, laptop showing Google Analytics dashboard, confident smile, 16:9',
          elPrompt:'SADAA positionne votre projet sur la première page de Google et Facebook. Des acheteurs qualifiés, chaque semaine.',
          duration:'6s', notes:'Solution offer'
        },
        {
          order:4, name:'CTA — Free Audit',
          klingPrompt:'Clean smartphone screen showing property listing with high star ratings, WhatsApp notification popping up, 9:16 vertical',
          elPrompt:'Audit digital gratuit de votre projet immobilier. Appelez maintenant. Les meilleures opportunités disparaissent vite.',
          duration:'5s', notes:'CTA scene'
        }
      ]
    },
    {
      id:'tpl-blank',
      name:'Blank — Custom Ad',
      industry:'general',
      adType:'simple',
      scenes:[
        {
          order:1, name:'Hook',
          klingPrompt:'[Describe your hook visual here]',
          elPrompt:'[Write your hook voiceover script here]',
          duration:'5s', notes:'Opening hook scene'
        },
        {
          order:2, name:'Problem',
          klingPrompt:'[Describe problem visualization]',
          elPrompt:'[Write problem statement script]',
          duration:'5s', notes:'Problem scene'
        },
        {
          order:3, name:'Solution',
          klingPrompt:'[Describe solution visual]',
          elPrompt:'[Write solution script]',
          duration:'5s', notes:'Solution scene'
        },
        {
          order:4, name:'CTA',
          klingPrompt:'[Describe call-to-action visual]',
          elPrompt:'[Write CTA script]',
          duration:'5s', notes:'Call to action'
        }
      ]
    }
  ];
}

const DEFAULT_SETTINGS = {
  theme:'dark',
  sidebarWidth:380,
  defaultClient:'',
  notifications:true,
  klingCreditWarning:50,
  autoSave:true
};

// ============================================================
// STORAGE
// ============================================================
const Storage = {
  async loadAll() {
    return new Promise(resolve => {
      chrome.storage.local.get(['projects','prompts','templates','settings','_firstRun'], resolve);
    });
  },
  async save(key, value) {
    return new Promise(resolve => chrome.storage.local.set({ [key]: value }, resolve));
  },
  async saveProjects(v)  { return this.save('projects', v); },
  async savePrompts(v)   { return this.save('prompts', v); },
  async saveTemplates(v) { return this.save('templates', v); },
  async saveSettings(v)  { return this.save('settings', v); }
};

// ============================================================
// APP STATE
// ============================================================
const state = {
  projects: [],
  prompts: [],
  templates: [],
  settings: { ...DEFAULT_SETTINGS },
  activeTab: 'dashboard',
  expandedProjectId: null,
  projectsFilter: { status:'all', type:'all', client:'all', sort:'latest' },
  promptFilters: { tools:[], categories:[], languages:[], search:'' },
  pendingNotification: null
};

// ============================================================
// TOAST
// ============================================================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 320);
  }, 1800);
}

// ============================================================
// CONFETTI
// ============================================================
function triggerConfetti() {
  const container = document.getElementById('confetti-container');
  const colors = ['#C9A84C','#F0D080','#00C8A0','#FFFFFF','#00C896'];
  for (let i = 0; i < 55; i++) {
    setTimeout(() => {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      const size = 4 + Math.random() * 7;
      p.style.cssText = [
        `left:${Math.random()*100}%`,
        `background:${colors[Math.floor(Math.random()*colors.length)]}`,
        `animation-duration:${1.2 + Math.random()*1.3}s`,
        `animation-delay:${Math.random()*0.4}s`,
        `width:${size}px`,
        `height:${size}px`,
        `border-radius:${Math.random()>0.5?'50%':'2px'}`
      ].join(';');
      container.appendChild(p);
      setTimeout(() => p.remove(), 3000);
    }, i * 28);
  }
}

// ============================================================
// NOTIFICATION
// ============================================================
function fireNotification(title, message) {
  if (!state.settings.notifications) return;
  if (typeof chrome !== 'undefined' && chrome.notifications) {
    chrome.notifications.create(`vfp-${Date.now()}`, {
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title,
      message
    });
  }
}

// ============================================================
// DASHBOARD TAB
// ============================================================
function renderDashboard() {
  const active    = state.projects.filter(p => p.status !== 'done' && p.status !== 'archived').length;
  const done      = state.projects.filter(p => p.status === 'done').length;
  const promptCnt = state.prompts.length;

  const recent = [...state.projects]
    .filter(p => p.status !== 'archived')
    .sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 5);

  const recentPrompts = [...state.prompts]
    .filter(p => p.lastUsed)
    .sort((a,b) => new Date(b.lastUsed) - new Date(a.lastUsed))
    .slice(0, 5);

  const projectsHtml = recent.length
    ? recent.map(p => miniProjectCard(p)).join('')
    : '<p class="empty-state">No active projects yet. Create your first one!</p>';

  const promptsHtml = recentPrompts.length
    ? recentPrompts.map(p => quickPromptRow(p)).join('')
    : '<p class="empty-state">No prompts used yet — visit the Prompts tab.</p>';

  return `
    <div class="dashboard-header">
      <div class="logo-area">
        <h1 class="logo">Video<span>Flow</span> Pro</h1>
        <span class="subtitle">SADAA Agency — AI Video Workflow</span>
      </div>
      <div class="header-actions">
        <button class="icon-btn" data-action="open-settings" title="Settings">⚙</button>
        <button class="btn btn-gold btn-sm" data-action="open-new-project">+ New</button>
      </div>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-number gold">${active}</div>
        <div class="stat-label">Active</div>
      </div>
      <div class="stat-card">
        <div class="stat-number teal">${done}</div>
        <div class="stat-label">Done</div>
      </div>
      <div class="stat-card">
        <div class="stat-number blue">${promptCnt}</div>
        <div class="stat-label">Prompts</div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">Active Projects</div>
      ${projectsHtml}
    </div>

    <div class="section">
      <div class="section-title">Quick Prompt Copy</div>
      ${promptsHtml}
    </div>
  `;
}

function miniProjectCard(p) {
  const due = dueLabel(p.dueDate);
  const tool = getToolIndicator(p);
  return `
    <div class="card project-mini" data-action="goto-project" data-id="${esc(p.id)}">
      <div class="project-mini-header">
        <div class="project-mini-name" title="${esc(p.name)}">${esc(p.name)}</div>
        <div class="project-mini-meta">
          ${statusPill(p.status)}
        </div>
      </div>
      ${progressDots(p)}
      <div class="project-mini-footer">
        ${tool ? `<div class="tool-indicator">
          <div class="tool-indicator-dot" style="background:${esc(tool.color)}"></div>
          <span style="color:${esc(tool.color)}">${esc(tool.name)}</span>
        </div>` : `<span class="text-gray text-xs">${esc(p.client || '')}</span>`}
        <div class="flex" style="gap:5px;align-items:center;">
          ${due ? `<span class="time-label ${due.cls}">${esc(due.text)}</span>` : ''}
          <span class="time-label">${relTime(p.updatedAt)}</span>
        </div>
      </div>
    </div>
  `;
}

function quickPromptRow(p) {
  return `
    <div class="quick-prompt-row">
      ${toolBadge(p.tool)}
      <span class="quick-prompt-name" title="${esc(p.name)}">${esc(p.name)}</span>
      <button class="copy-btn-inline" data-action="copy-prompt" data-id="${esc(p.id)}">Copy</button>
    </div>
  `;
}

function getToolIndicator(p) {
  if (p.status === 'voice')    return { name:'ElevenLabs', color:'#378ADD' };
  if (p.status === 'video')    return { name:'Kling', color:'#C9A84C' };
  if (p.status === 'assembly') return { name:'Remotion', color:'#7F77DD' };
  return null;
}

// ============================================================
// PROJECTS TAB
// ============================================================
function renderProjects() {
  const { projectsFilter: f } = state;

  let list = [...state.projects];
  if (f.status !== 'all') {
    if (f.status === 'active')   list = list.filter(p => !['done','archived'].includes(p.status));
    else if (f.status === 'done')     list = list.filter(p => p.status === 'done');
    else if (f.status === 'archived') list = list.filter(p => p.status === 'archived');
    else list = list.filter(p => p.status !== 'archived');
  } else {
    list = list.filter(p => p.status !== 'archived');
  }
  if (f.type !== 'all') list = list.filter(p => p.adType === f.type);
  if (f.client !== 'all') {
    if (f.client === 'dental')     list = list.filter(p => p.client === 'Dental BBA');
    else if (f.client === 'realestate') list = list.filter(p => p.client === 'Real Estate');
    else list = list.filter(p => !['Dental BBA','Real Estate'].includes(p.client));
  }
  if (f.sort === 'due')      list.sort((a,b) => (a.dueDate||'9999') > (b.dueDate||'9999') ? 1 : -1);
  else if (f.sort === 'priority') list.sort((a,b) => ['high','medium','low'].indexOf(a.priority) - ['high','medium','low'].indexOf(b.priority));
  else list.sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  const cardsHtml = list.length
    ? list.map(p => projectCard(p)).join('')
    : `<div class="empty-state-big">
        <div class="empty-icon">◈</div>
        <div class="empty-title">No projects found</div>
        <div class="empty-desc">Adjust filters or create a new project</div>
       </div>`;

  return `
    <div class="filter-bar">
      <div class="filter-row">
        ${['all','active','done','archived'].map(v =>
          `<button class="filter-pill ${f.status===v?'active':''}" data-action="filter-status" data-val="${v}">
            ${v.charAt(0).toUpperCase()+v.slice(1)}
           </button>`
        ).join('')}
        <select class="sort-select" data-action="filter-sort">
          <option value="latest"   ${f.sort==='latest'?'selected':''}>Latest</option>
          <option value="due"      ${f.sort==='due'?'selected':''}>Due Date</option>
          <option value="priority" ${f.sort==='priority'?'selected':''}>Priority</option>
        </select>
      </div>
      <div class="filter-row">
        ${['all','simple','storyboard','animation'].map(v =>
          `<button class="filter-pill ${f.type===v?'active':''}" data-action="filter-type" data-val="${v}">
            ${v.charAt(0).toUpperCase()+v.slice(1)}
           </button>`
        ).join('')}
      </div>
      <div class="filter-row">
        ${[['all','All'],['dental','Dental'],['realestate','Real Est.'],['other','Other']].map(([v,l]) =>
          `<button class="filter-pill ${f.client===v?'active':''}" data-action="filter-client" data-val="${v}">${l}</button>`
        ).join('')}
        <button class="btn btn-gold btn-xs" data-action="open-new-project" style="margin-left:auto">+ New</button>
      </div>
    </div>

    <div id="projects-list" style="padding-bottom:20px">
      ${cardsHtml}
    </div>
  `;
}

function projectCard(p) {
  const expanded = state.expandedProjectId === p.id;
  const due = dueLabel(p.dueDate);
  return `
    <div class="project-card" data-project-id="${esc(p.id)}">
      <div class="project-card-header" data-action="toggle-project" data-id="${esc(p.id)}">
        <div class="project-card-main">
          <div class="project-card-name">${esc(p.name)}</div>
          <div class="project-card-meta">
            <span class="client-tag">${esc(p.client||'—')}</span>
            ${statusPill(p.status)}
            ${priorityPill(p.priority)}
          </div>
        </div>
        <div class="project-card-right">
          <span style="font-size:14px;color:#7A8BA5">${expanded?'▲':'▼'}</span>
          ${due ? `<span class="time-label ${due.cls}" style="font-size:9px">${esc(due.text)}</span>` : ''}
          ${progressDots(p)}
        </div>
      </div>
      ${expanded ? projectCardBody(p) : ''}
    </div>
  `;
}

function projectCardBody(p) {
  const s = p.stages;
  const formats = s.export?.formats || [];
  return `
    <div class="project-card-body">
      <div class="stage-checklist">
        <div class="stage-checklist-title">Production Stages</div>

        <!-- Script -->
        <div class="stage-item">
          <input type="checkbox" class="stage-check" ${s.script?.done?'checked':''}
            data-action="toggle-stage" data-project-id="${esc(p.id)}" data-stage="script">
          <div class="stage-info">
            <div class="stage-name ${s.script?.done?'done':''}">Script Written</div>
            ${s.script?.done?'':
              `<div class="stage-sub">
                <textarea placeholder="Script notes..." rows="2"
                  data-action="save-stage-notes" data-project-id="${esc(p.id)}" data-stage="script"
                  style="font-size:11px;min-height:50px">${esc(s.script?.notes||'')}</textarea>
              </div>`
            }
          </div>
        </div>

        <!-- Voice -->
        <div class="stage-item">
          <input type="checkbox" class="stage-check" ${s.voice?.done?'checked':''}
            data-action="toggle-stage" data-project-id="${esc(p.id)}" data-stage="voice">
          <div class="stage-info">
            <div class="stage-name ${s.voice?.done?'done':''}">Voice-Over (ElevenLabs)</div>
            <div class="stage-sub">
              <input type="text" placeholder="ElevenLabs Job ID" value="${esc(s.voice?.elevenLabsJobId||'')}"
                data-action="save-voice-jobid" data-project-id="${esc(p.id)}">
              <input type="text" placeholder="Audio filename" value="${esc(s.voice?.audioFile||'')}"
                data-action="save-voice-audiofile" data-project-id="${esc(p.id)}">
            </div>
          </div>
        </div>

        <!-- Video -->
        <div class="stage-item">
          <input type="checkbox" class="stage-check" ${s.video?.done?'checked':''}
            data-action="toggle-stage" data-project-id="${esc(p.id)}" data-stage="video">
          <div class="stage-info">
            <div class="stage-name ${s.video?.done?'done':''}">Video Clips (Kling)</div>
            <div class="stage-sub">
              <div class="clips-counter">
                <span>Clips done:</span>
                <input type="number" min="0" value="${esc(s.video?.completedClips||0)}"
                  data-action="save-video-clips-done" data-project-id="${esc(p.id)}" style="width:44px">
                <span>/</span>
                <input type="number" min="0" value="${esc(s.video?.totalClips||0)}"
                  data-action="save-video-clips-total" data-project-id="${esc(p.id)}" style="width:44px">
              </div>
              <input type="text" placeholder="Kling Job IDs (comma-separated)" value="${esc((s.video?.klingJobIds||[]).join(', '))}"
                data-action="save-video-jobids" data-project-id="${esc(p.id)}">
            </div>
          </div>
        </div>

        <!-- Assembly -->
        <div class="stage-item">
          <input type="checkbox" class="stage-check" ${s.assembly?.done?'checked':''}
            data-action="toggle-stage" data-project-id="${esc(p.id)}" data-stage="assembly">
          <div class="stage-info">
            <div class="stage-name ${s.assembly?.done?'done':''}">Remotion Assembly</div>
            <div class="stage-sub">
              <select data-action="save-assembly-status" data-project-id="${esc(p.id)}">
                ${['In progress','Rendering','Done'].map(v =>
                  `<option ${(s.assembly?.remotionStatus||'In progress')===v?'selected':''}>${v}</option>`
                ).join('')}
              </select>
            </div>
          </div>
        </div>

        <!-- Export -->
        <div class="stage-item">
          <input type="checkbox" class="stage-check" ${s.export?.done?'checked':''}
            data-action="toggle-stage" data-project-id="${esc(p.id)}" data-stage="export">
          <div class="stage-info">
            <div class="stage-name ${s.export?.done?'done':''}">Final Export</div>
            <div class="stage-sub">
              <div class="format-checks">
                ${['16:9','9:16','1:1'].map(fmt =>
                  `<label class="format-check-label">
                    <input type="checkbox" ${formats.includes(fmt)?'checked':''}
                      data-action="toggle-export-format" data-project-id="${esc(p.id)}" data-fmt="${fmt}">
                    ${fmt}
                  </label>`
                ).join('')}
              </div>
              <input type="text" placeholder="Output file path" value="${esc(s.export?.filePath||'')}"
                data-action="save-export-path" data-project-id="${esc(p.id)}">
            </div>
          </div>
        </div>
      </div>

      <!-- Notes -->
      <div class="form-group project-notes">
        <label class="form-label">Notes</label>
        <textarea rows="3" placeholder="Project notes..."
          data-action="save-project-notes" data-project-id="${esc(p.id)}">${esc(p.notes||'')}</textarea>
      </div>

      <!-- Tags -->
      <div class="form-group">
        <label class="form-label">Tags</label>
        <input type="text" placeholder="tag1, tag2, ..." value="${esc((p.tags||[]).join(', '))}"
          data-action="save-project-tags" data-project-id="${esc(p.id)}">
      </div>

      <!-- Actions -->
      <div class="project-actions">
        <button class="btn btn-outline btn-sm" data-action="open-edit-project" data-id="${esc(p.id)}">✏ Edit</button>
        <button class="btn btn-outline btn-sm" data-action="duplicate-project" data-id="${esc(p.id)}">⊕ Duplicate</button>
        <button class="btn btn-outline btn-sm" data-action="archive-project" data-id="${esc(p.id)}">
          ${p.status==='archived'?'↩ Restore':'⊘ Archive'}
        </button>
        <button class="btn btn-danger btn-sm" data-action="delete-project" data-id="${esc(p.id)}">✕ Delete</button>
      </div>
    </div>
  `;
}

// ============================================================
// PROMPTS TAB
// ============================================================
function renderPrompts() {
  const { promptFilters: f } = state;
  let list = [...state.prompts];

  if (f.search) {
    const q = f.search.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.text.toLowerCase().includes(q));
  }
  if (f.tools.length)      list = list.filter(p => f.tools.includes(p.tool));
  if (f.categories.length) list = list.filter(p => f.categories.includes(p.category));
  if (f.languages.length)  list = list.filter(p => f.languages.includes(p.language));

  const toolFilters     = ['kling','elevenlabs','remotion'];
  const catFilters      = ['hook','scene','cta','voice','transition','custom'];
  const langFilters     = ['fr','ar','en','mixed'];

  const promptsHtml = list.length
    ? list.map(p => promptCard(p)).join('')
    : `<div class="empty-state-big">
        <div class="empty-icon">✦</div>
        <div class="empty-title">No prompts found</div>
        <div class="empty-desc">Clear filters or add a new prompt</div>
       </div>`;

  return `
    <div class="prompts-search">
      <div class="search-input-wrap">
        <span class="search-icon">🔍</span>
        <input type="text" placeholder="Search prompts…" value="${esc(f.search)}"
          data-action="search-prompts" id="promptSearchInput">
      </div>
    </div>

    <div class="filter-pills-wrap">
      ${toolFilters.map(t =>
        `<button class="filter-pill ${f.tools.includes(t)?'active':''}"
          data-action="toggle-prompt-filter" data-filter="tools" data-val="${t}">
          ${TOOL_NAMES[t]}
         </button>`
      ).join('')}
      <span style="color:#1E2D4A;margin:0 2px">|</span>
      ${catFilters.map(c =>
        `<button class="filter-pill ${f.categories.includes(c)?'active':''}"
          data-action="toggle-prompt-filter" data-filter="categories" data-val="${c}">
          ${c.charAt(0).toUpperCase()+c.slice(1)}
         </button>`
      ).join('')}
      <span style="color:#1E2D4A;margin:0 2px">|</span>
      ${langFilters.map(l =>
        `<button class="filter-pill ${f.languages.includes(l)?'active':''}"
          data-action="toggle-prompt-filter" data-filter="languages" data-val="${l}">
          ${l.toUpperCase()}
         </button>`
      ).join('')}
    </div>

    <div class="prompts-grid">
      ${promptsHtml}
    </div>

    <div class="new-prompt-fab visible" style="bottom:20px;right:14px;position:sticky;z-index:50;display:flex;padding:0 0 10px">
      <button class="btn btn-gold" data-action="open-new-prompt" style="width:100%">
        + New Prompt
      </button>
    </div>
  `;
}

function promptCard(p) {
  const used = p.useCount > 0
    ? `Used ${p.useCount}× · ${relTime(p.lastUsed)}`
    : 'Not used yet';
  return `
    <div class="prompt-card" data-prompt-card-id="${esc(p.id)}">
      <div class="prompt-card-top">
        ${toolBadge(p.tool)}
        <span class="pill" style="background:rgba(30,45,74,0.8);color:#7A8BA5;font-size:8px">${esc(p.category)}</span>
      </div>
      <div class="prompt-card-name" title="${esc(p.name)}">${esc(p.name)}</div>
      <div class="prompt-card-preview">${esc(p.text)}</div>
      <div class="prompt-card-stats">${used}</div>
      <div class="prompt-card-actions">
        <button class="prompt-copy-btn" data-action="copy-prompt" data-id="${esc(p.id)}">Copy</button>
        <button class="prompt-action-btn" data-action="open-edit-prompt" data-id="${esc(p.id)}" title="Edit">✏</button>
        <button class="prompt-action-btn" data-action="link-prompt-project" data-id="${esc(p.id)}" title="Link to project">⊕</button>
        <button class="prompt-action-btn danger" data-action="delete-prompt" data-id="${esc(p.id)}" title="Delete">✕</button>
      </div>
    </div>
  `;
}

// ============================================================
// TEMPLATES TAB
// ============================================================
function renderTemplates() {
  const tpls = state.templates;
  return `
    <div class="templates-header">
      <span style="font-size:13px;font-weight:700">Templates</span>
      <div style="display:flex;gap:6px">
        <label class="btn btn-outline btn-xs" style="cursor:pointer" title="Import JSON">
          ↑ Import
          <input type="file" accept=".json" style="display:none" data-action="import-template">
        </label>
      </div>
    </div>
    <div class="templates-list">
      ${tpls.map(t => templateCard(t)).join('')}
    </div>
  `;
}

function templateCard(t) {
  const industryColors = { dental:'#378ADD', realestate:'#00C8A0', general:'#7A8BA5' };
  const color = industryColors[t.industry] || '#7A8BA5';
  const expanded = state.expandedTemplateId === t.id;
  return `
    <div class="template-card" data-template-id="${esc(t.id)}">
      <div class="template-card-header">
        <div class="template-card-info">
          <div class="template-card-name">${esc(t.name)}</div>
          <div class="template-card-meta">
            <span class="pill" style="background:rgba(30,45,74,0.8);color:${color};font-size:8px">${esc(t.industry)}</span>
            <span class="pill" style="background:rgba(30,45,74,0.8);color:#7A8BA5;font-size:8px">${esc(t.adType)}</span>
          </div>
          <div class="template-scenes-count">${t.scenes.length} scenes</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;align-items:flex-end">
          <button class="btn btn-gold btn-xs" data-action="use-template" data-id="${esc(t.id)}">Use</button>
          <button class="btn btn-outline btn-xs" data-action="toggle-template" data-id="${esc(t.id)}">${expanded?'Hide':'Scenes'}</button>
          <button class="btn btn-outline btn-xs" data-action="export-template" data-id="${esc(t.id)}">↓ JSON</button>
        </div>
      </div>
      ${expanded ? templateSceneList(t) : ''}
    </div>
  `;
}

function templateSceneList(t) {
  return `
    <div class="scene-list">
      ${t.scenes.map(s => `
        <div class="scene-item">
          <div class="scene-item-name">Scene ${s.order}: ${esc(s.name)}</div>
          <div style="display:flex;gap:4px;margin-bottom:4px;flex-wrap:wrap">
            <span class="tool-badge tool-kling" style="font-size:8px">Kling</span>
            <span class="scene-item-prompt">${esc(s.klingPrompt.slice(0,80))}${s.klingPrompt.length>80?'…':''}</span>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap">
            <span class="tool-badge tool-elevenlabs" style="font-size:8px">EL</span>
            <span class="scene-item-prompt">${esc(s.elPrompt.slice(0,80))}${s.elPrompt.length>80?'…':''}</span>
          </div>
          <div style="margin-top:4px;font-size:9px;color:#7A8BA5">⏱ ${esc(s.duration)} · ${esc(s.notes)}</div>
        </div>
      `).join('')}
    </div>
  `;
}

// ============================================================
// MODALS
// ============================================================
function openModal(html) {
  const overlay   = document.getElementById('modal-overlay');
  const container = document.getElementById('modal-container');
  container.innerHTML = html;
  overlay.classList.remove('hidden');
  // Trap focus on first input
  const first = container.querySelector('input,select,textarea,button');
  if (first) setTimeout(() => first.focus(), 80);
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  document.getElementById('modal-container').innerHTML = '';
}

// ---- New / Edit Project Modal ----
function openNewProjectModal(prefill = {}) {
  openModal(`
    <div class="modal-header">
      <span class="modal-title">${prefill.id ? '✏ Edit Project' : '+ New Project'}</span>
      <button class="modal-close" data-action="close-modal">✕</button>
    </div>

    <div class="form-group">
      <label class="form-label">Project Name *</label>
      <input type="text" id="pm-name" placeholder="e.g. Dental BBA Campaign" value="${esc(prefill.name||'')}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Client</label>
        <select id="pm-client">
          ${['Dental BBA','Real Estate','Custom'].map(c =>
            `<option ${(prefill.client||'Dental BBA')===c?'selected':''}>${c}</option>`
          ).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Priority</label>
        <select id="pm-priority">
          ${['high','medium','low'].map(v =>
            `<option value="${v}" ${(prefill.priority||'medium')===v?'selected':''}>${v.charAt(0).toUpperCase()+v.slice(1)}</option>`
          ).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Ad Type</label>
        <select id="pm-adtype">
          ${['simple','storyboard','animation'].map(v =>
            `<option value="${v}" ${(prefill.adType||'simple')===v?'selected':''}>${v.charAt(0).toUpperCase()+v.slice(1)}</option>`
          ).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Due Date</label>
        <input type="date" id="pm-due" value="${prefill.dueDate ? prefill.dueDate.slice(0,10) : ''}">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Notes</label>
      <textarea id="pm-notes" rows="3" placeholder="Project brief, goals…">${esc(prefill.notes||'')}</textarea>
    </div>
    <div class="form-group">
      <label class="form-label">Tags <span class="form-hint" style="display:inline">(comma-separated)</span></label>
      <input type="text" id="pm-tags" placeholder="dental, bba, animation" value="${esc((prefill.tags||[]).join(', '))}">
    </div>
    <div class="modal-footer">
      <button class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button class="btn btn-gold" data-action="save-project" data-id="${esc(prefill.id||'')}">
        ${prefill.id ? 'Save Changes' : 'Create Project'}
      </button>
    </div>
  `);
}

function saveProjectFromModal(editId) {
  const name   = document.getElementById('pm-name')?.value?.trim();
  if (!name) { showToast('Project name is required', 'error'); return; }

  const client   = document.getElementById('pm-client')?.value || 'Dental BBA';
  const priority = document.getElementById('pm-priority')?.value || 'medium';
  const adType   = document.getElementById('pm-adtype')?.value || 'simple';
  const dueRaw   = document.getElementById('pm-due')?.value;
  const notes    = document.getElementById('pm-notes')?.value || '';
  const tagsRaw  = document.getElementById('pm-tags')?.value || '';
  const tags     = tagsRaw.split(',').map(t=>t.trim()).filter(Boolean);
  const dueDate  = dueRaw ? new Date(dueRaw).toISOString() : null;

  if (editId) {
    const idx = state.projects.findIndex(p => p.id === editId);
    if (idx === -1) return;
    state.projects[idx] = { ...state.projects[idx], name, client, priority, adType, dueDate, notes, tags, updatedAt: nowISO() };
    showToast('Project updated', 'success');
  } else {
    const newProject = {
      id: uid(), name, client, adType, priority,
      status: 'draft',
      createdAt: nowISO(), updatedAt: nowISO(), dueDate,
      stages: {
        script:   { done:false, notes:'' },
        voice:    { done:false, elevenLabsJobId:'', audioFile:'' },
        video:    { done:false, klingJobIds:[], completedClips:0, totalClips:0 },
        assembly: { done:false, remotionStatus:'In progress' },
        export:   { done:false, formats:[], filePath:'' }
      },
      linkedPrompts: [], notes, tags
    };
    state.projects.unshift(newProject);
    showToast('Project created!', 'success');
  }

  Storage.saveProjects(state.projects);
  closeModal();
  renderTab(state.activeTab);
}

// ---- New / Edit Prompt Modal ----
function openNewPromptModal(prefill = {}) {
  openModal(`
    <div class="modal-header">
      <span class="modal-title">${prefill.id ? '✏ Edit Prompt' : '+ New Prompt'}</span>
      <button class="modal-close" data-action="close-modal">✕</button>
    </div>

    <div class="form-group">
      <label class="form-label">Prompt Name *</label>
      <input type="text" id="prm-name" placeholder="e.g. Hook scene — empty clinic" value="${esc(prefill.name||'')}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Tool</label>
        <select id="prm-tool" data-action="prompt-tool-change">
          ${['kling','elevenlabs','remotion','general'].map(v =>
            `<option value="${v}" ${(prefill.tool||'kling')===v?'selected':''}>${TOOL_NAMES[v]}</option>`
          ).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Category</label>
        <select id="prm-cat">
          ${['hook','scene','cta','voice','transition','custom'].map(v =>
            `<option value="${v}" ${(prefill.category||'hook')===v?'selected':''}>${v.charAt(0).toUpperCase()+v.slice(1)}</option>`
          ).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Language</label>
        <select id="prm-lang">
          ${['fr','ar','en','mixed'].map(v =>
            `<option value="${v}" ${(prefill.language||'fr')===v?'selected':''}>${v.toUpperCase()}</option>`
          ).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Link to Project</label>
        <select id="prm-project">
          <option value="">None</option>
          ${state.projects.filter(p=>p.status!=='archived').map(p =>
            `<option value="${esc(p.id)}" ${prefill.projectId===p.id?'selected':''}>${esc(p.name)}</option>`
          ).join('')}
        </select>
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">Prompt Text *</label>
      <textarea id="prm-text" rows="5" placeholder="Enter the full prompt text…">${esc(prefill.text||'')}</textarea>
    </div>

    <!-- Tool-specific fields (shown/hidden by JS) -->
    <div id="tool-fields-kling" class="tool-fields" style="${(prefill.tool||'kling')==='kling'?'':'display:none'}">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Aspect Ratio</label>
          <select id="prm-ar">
            ${['16:9','9:16','1:1'].map(v =>
              `<option ${(prefill.aspectRatio||'16:9')===v?'selected':''}>${v}</option>`
            ).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Duration</label>
          <select id="prm-dur">
            ${['3s','5s','8s','10s'].map(v =>
              `<option ${(prefill.duration||'5s')===v?'selected':''}>${v}</option>`
            ).join('')}
          </select>
        </div>
      </div>
    </div>

    <div id="tool-fields-el" class="tool-fields" style="${prefill.tool==='elevenlabs'?'':'display:none'}">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Speed (0.7–1.2)</label>
          <input type="number" id="prm-speed" step="0.1" min="0.7" max="1.2"
            value="${esc(prefill.voiceSettings?.speed ?? 0.9)}">
        </div>
        <div class="form-group">
          <label class="form-label">Stability (0–1)</label>
          <input type="number" id="prm-stability" step="0.05" min="0" max="1"
            value="${esc(prefill.voiceSettings?.stability ?? 0.75)}">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Style</label>
        <input type="text" id="prm-style" placeholder="e.g. authoritative-warm"
          value="${esc(prefill.voiceSettings?.style||'')}">
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">Tags</label>
      <input type="text" id="prm-tags" placeholder="tag1, tag2" value="${esc((prefill.tags||[]).join(', '))}">
    </div>

    <div class="modal-footer">
      <button class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button class="btn btn-gold" data-action="save-prompt" data-id="${esc(prefill.id||'')}">
        ${prefill.id ? 'Save Changes' : 'Save Prompt'}
      </button>
    </div>
  `);
}

function savePromptFromModal(editId) {
  const name = document.getElementById('prm-name')?.value?.trim();
  const text = document.getElementById('prm-text')?.value?.trim();
  if (!name || !text) { showToast('Name and text are required', 'error'); return; }

  const tool      = document.getElementById('prm-tool')?.value || 'kling';
  const category  = document.getElementById('prm-cat')?.value || 'hook';
  const language  = document.getElementById('prm-lang')?.value || 'fr';
  const projectId = document.getElementById('prm-project')?.value || null;
  const tagsRaw   = document.getElementById('prm-tags')?.value || '';
  const tags      = tagsRaw.split(',').map(t=>t.trim()).filter(Boolean);

  let aspectRatio = null, duration = null, voiceSettings = null;
  if (tool === 'kling') {
    aspectRatio = document.getElementById('prm-ar')?.value || '16:9';
    duration    = document.getElementById('prm-dur')?.value || '5s';
  } else if (tool === 'elevenlabs') {
    voiceSettings = {
      speed:     parseFloat(document.getElementById('prm-speed')?.value || '0.9'),
      stability: parseFloat(document.getElementById('prm-stability')?.value || '0.75'),
      style:     document.getElementById('prm-style')?.value || ''
    };
  }

  if (editId) {
    const idx = state.prompts.findIndex(p => p.id === editId);
    if (idx === -1) return;
    state.prompts[idx] = { ...state.prompts[idx], name, tool, category, language, text, aspectRatio, duration, voiceSettings, tags, projectId };
    showToast('Prompt updated', 'success');
  } else {
    state.prompts.unshift({
      id: uid(), name, tool, category, language, text, aspectRatio, duration, voiceSettings,
      tags, useCount:0, lastUsed:null, createdAt: nowISO(), projectId
    });
    showToast('Prompt saved!', 'success');
  }

  Storage.savePrompts(state.prompts);
  closeModal();
  renderTab(state.activeTab);
}

// ---- Settings Modal ----
function openSettingsModal() {
  const s = state.settings;
  openModal(`
    <div class="modal-header">
      <span class="modal-title">⚙ Settings</span>
      <button class="modal-close" data-action="close-modal">✕</button>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">General</div>
      <div class="form-group">
        <label class="form-label">Default Client</label>
        <select id="set-client">
          <option value="">None</option>
          ${['Dental BBA','Real Estate'].map(c =>
            `<option ${s.defaultClient===c?'selected':''}>${c}</option>`
          ).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="checkbox-label">
          <input type="checkbox" id="set-notifications" ${s.notifications?'checked':''}>
          Enable desktop notifications
        </label>
      </div>
      <div class="form-group">
        <label class="checkbox-label">
          <input type="checkbox" id="set-autosave" ${s.autoSave?'checked':''}>
          Auto-save on input blur
        </label>
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">Kling</div>
      <div class="form-group">
        <label class="form-label">Credit Warning Threshold</label>
        <input type="number" id="set-credits" min="0" value="${esc(s.klingCreditWarning||50)}"
          placeholder="Warn when below X credits">
      </div>
    </div>

    <div class="settings-section">
      <div class="settings-section-title">Data</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-outline btn-sm" data-action="export-all-data">↓ Export All Data</button>
        <button class="btn btn-danger btn-sm" data-action="reset-all-data">⚠ Reset All Data</button>
      </div>
    </div>

    <div class="modal-footer">
      <button class="btn btn-outline" data-action="close-modal">Cancel</button>
      <button class="btn btn-gold" data-action="save-settings">Save Settings</button>
    </div>
  `);
}

function saveSettingsFromModal() {
  state.settings.defaultClient     = document.getElementById('set-client')?.value || '';
  state.settings.notifications     = document.getElementById('set-notifications')?.checked ?? true;
  state.settings.autoSave          = document.getElementById('set-autosave')?.checked ?? true;
  state.settings.klingCreditWarning = parseInt(document.getElementById('set-credits')?.value||'50', 10);
  Storage.saveSettings(state.settings);
  showToast('Settings saved', 'success');
  closeModal();
}

// ============================================================
// COPY PROMPT
// ============================================================
async function copyPrompt(id) {
  const p = state.prompts.find(x => x.id === id);
  if (!p) return;
  try {
    await navigator.clipboard.writeText(p.text);
    p.useCount = (p.useCount || 0) + 1;
    p.lastUsed = nowISO();
    await Storage.savePrompts(state.prompts);

    // Visual feedback on any copy buttons targeting this prompt
    document.querySelectorAll(`[data-action="copy-prompt"][data-id="${CSS.escape(id)}"]`)
      .forEach(btn => {
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Copy';
          btn.classList.remove('copied');
        }, 1500);
      });

    showToast('Copied to clipboard!', 'success');
  } catch {
    showToast('Clipboard write failed', 'error');
  }
}

// ============================================================
// PROJECT STAGE HANDLERS
// ============================================================
async function toggleStage(projectId, stageName) {
  const project = state.projects.find(p => p.id === projectId);
  if (!project) return;

  project.stages[stageName].done = !project.stages[stageName].done;
  project.updatedAt = nowISO();

  const prevStatus = project.status;
  project.status   = computeStatus(project);

  // Check if all stages just completed
  const allDone = STAGES.every(s => project.stages[s]?.done);
  if (allDone && prevStatus !== 'done') {
    project.status = 'done';
    setTimeout(triggerConfetti, 200);
    fireNotification('VideoFlow Pro', `🎉 "${project.name}" is complete!`);
    showToast(`🎉 ${project.name} completed!`, 'gold');
  }

  await Storage.saveProjects(state.projects);
  renderTab(state.activeTab);
}

async function saveProjectField(projectId, updater) {
  const project = state.projects.find(p => p.id === projectId);
  if (!project) return;
  updater(project);
  project.updatedAt = nowISO();
  await Storage.saveProjects(state.projects);
}

// ============================================================
// RENDER ENGINE
// ============================================================
function renderTab(tab) {
  const pane = document.getElementById(`tab-${tab}`);
  if (!pane) return;

  switch (tab) {
    case 'dashboard': pane.innerHTML = renderDashboard(); break;
    case 'projects':  pane.innerHTML = renderProjects();  break;
    case 'prompts':   pane.innerHTML = renderPrompts();   break;
    case 'templates': pane.innerHTML = renderTemplates(); break;
  }

  // Restore search input focus + value after re-render
  if (tab === 'prompts') {
    const inp = document.getElementById('promptSearchInput');
    if (inp) inp.value = state.promptFilters.search;
  }
}

function switchTab(tab) {
  state.activeTab = tab;
  // Update nav buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  // Update panes
  document.querySelectorAll('.tab-pane').forEach(pane => {
    const isActive = pane.id === `tab-${tab}`;
    pane.classList.toggle('active', isActive);
    if (isActive && !pane.innerHTML.trim()) renderTab(tab);
  });
  renderTab(tab);
}

// ============================================================
// GLOBAL EVENT DELEGATION
// ============================================================
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  switch (action) {
    // --- Navigation ---
    case 'switch-tab':
      switchTab(el.dataset.tab);
      break;

    // --- Modals ---
    case 'open-new-project':
      openNewProjectModal({ client: state.settings.defaultClient || 'Dental BBA' });
      break;
    case 'open-edit-project': {
      const p = state.projects.find(x => x.id === el.dataset.id);
      if (p) openNewProjectModal(p);
      break;
    }
    case 'save-project':
      saveProjectFromModal(el.dataset.id || null);
      break;

    case 'open-new-prompt':
      openNewPromptModal();
      break;
    case 'open-edit-prompt': {
      const p = state.prompts.find(x => x.id === el.dataset.id);
      if (p) openNewPromptModal(p);
      break;
    }
    case 'save-prompt':
      savePromptFromModal(el.dataset.id || null);
      break;

    case 'open-settings':
      openSettingsModal();
      break;
    case 'save-settings':
      saveSettingsFromModal();
      break;

    case 'close-modal':
      closeModal();
      break;
    case 'close-modal-overlay':
      if (e.target === el) closeModal();
      break;

    // --- Copy ---
    case 'copy-prompt':
      await copyPrompt(el.dataset.id);
      break;

    // --- Project expand/collapse ---
    case 'toggle-project':
      state.expandedProjectId = state.expandedProjectId === el.dataset.id ? null : el.dataset.id;
      renderTab('projects');
      break;

    // --- Go to project from dashboard ---
    case 'goto-project':
      state.expandedProjectId = el.dataset.id;
      switchTab('projects');
      break;

    // --- Stage checkbox ---
    case 'toggle-stage':
      await toggleStage(el.dataset.projectId, el.dataset.stage);
      break;

    // --- Export format checkbox ---
    case 'toggle-export-format': {
      const fmt = el.dataset.fmt;
      await saveProjectField(el.dataset.projectId, p => {
        const fmts = p.stages.export.formats || [];
        if (el.checked) { if (!fmts.includes(fmt)) fmts.push(fmt); }
        else { p.stages.export.formats = fmts.filter(f => f !== fmt); }
        p.stages.export.formats = fmts;
      });
      break;
    }

    // --- Project CRUD ---
    case 'duplicate-project': {
      const src = state.projects.find(x => x.id === el.dataset.id);
      if (src) {
        const copy = JSON.parse(JSON.stringify(src));
        copy.id        = uid();
        copy.name      = copy.name + ' (copy)';
        copy.createdAt = nowISO();
        copy.updatedAt = nowISO();
        // Reset all stages
        STAGES.forEach(s => { if (copy.stages[s]) copy.stages[s].done = false; });
        copy.status = 'draft';
        state.projects.splice(state.projects.indexOf(src) + 1, 0, copy);
        await Storage.saveProjects(state.projects);
        showToast('Project duplicated', 'success');
        renderTab(state.activeTab);
      }
      break;
    }
    case 'archive-project': {
      const p = state.projects.find(x => x.id === el.dataset.id);
      if (p) {
        p.status    = p.status === 'archived' ? computeStatus(p) : 'archived';
        p.updatedAt = nowISO();
        await Storage.saveProjects(state.projects);
        showToast(p.status === 'archived' ? 'Project archived' : 'Project restored', 'info');
        state.expandedProjectId = null;
        renderTab(state.activeTab);
      }
      break;
    }
    case 'delete-project': {
      if (!confirm('Delete this project? This cannot be undone.')) break;
      state.projects = state.projects.filter(x => x.id !== el.dataset.id);
      await Storage.saveProjects(state.projects);
      state.expandedProjectId = null;
      showToast('Project deleted', 'error');
      renderTab(state.activeTab);
      break;
    }

    // --- Prompt CRUD ---
    case 'delete-prompt': {
      if (!confirm('Delete this prompt?')) break;
      state.prompts = state.prompts.filter(x => x.id !== el.dataset.id);
      await Storage.savePrompts(state.prompts);
      showToast('Prompt deleted', 'error');
      renderTab(state.activeTab);
      break;
    }
    case 'link-prompt-project': {
      const promptId = el.dataset.id;
      if (!state.projects.length) { showToast('No projects to link to', 'error'); break; }
      // Simple project selector via prompt update
      const p = state.prompts.find(x => x.id === promptId);
      if (p) openNewPromptModal(p);
      break;
    }

    // --- Prompt filters ---
    case 'toggle-prompt-filter': {
      const filter = el.dataset.filter;
      const val    = el.dataset.val;
      const arr    = state.promptFilters[filter];
      const idx    = arr.indexOf(val);
      if (idx === -1) arr.push(val);
      else arr.splice(idx, 1);
      renderTab('prompts');
      break;
    }

    // --- Projects filters ---
    case 'filter-status':
      state.projectsFilter.status = el.dataset.val;
      renderTab('projects');
      break;
    case 'filter-type':
      state.projectsFilter.type = el.dataset.val;
      renderTab('projects');
      break;
    case 'filter-client':
      state.projectsFilter.client = el.dataset.val;
      renderTab('projects');
      break;

    // --- Templates ---
    case 'toggle-template':
      state.expandedTemplateId = state.expandedTemplateId === el.dataset.id ? null : el.dataset.id;
      renderTab('templates');
      break;

    case 'use-template': {
      const tpl = state.templates.find(t => t.id === el.dataset.id);
      if (!tpl) break;
      const newP = {
        id: uid(), name: tpl.name + ' — New', client: state.settings.defaultClient || 'Dental BBA',
        adType: tpl.adType, priority:'medium', status:'draft',
        createdAt: nowISO(), updatedAt: nowISO(), dueDate: null,
        stages: {
          script:   { done:false, notes: tpl.scenes.map(s => `Scene ${s.order}: ${s.name}\nKling: ${s.klingPrompt}\nEL: ${s.elPrompt}`).join('\n\n') },
          voice:    { done:false, elevenLabsJobId:'', audioFile:'' },
          video:    { done:false, klingJobIds:[], completedClips:0, totalClips: tpl.scenes.length },
          assembly: { done:false, remotionStatus:'In progress' },
          export:   { done:false, formats:['16:9'], filePath:'' }
        },
        linkedPrompts:[], notes:`Created from template: ${tpl.name}`, tags:[tpl.industry]
      };
      state.projects.unshift(newP);
      await Storage.saveProjects(state.projects);
      state.expandedProjectId = newP.id;
      showToast(`Project created from "${tpl.name}"`, 'success');
      switchTab('projects');
      break;
    }

    case 'export-template': {
      const tpl = state.templates.find(t => t.id === el.dataset.id);
      if (!tpl) break;
      const blob = new Blob([JSON.stringify(tpl, null, 2)], { type:'application/json' });
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(blob),
        download: `vfp-template-${tpl.id}.json`
      });
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('Template exported', 'success');
      break;
    }

    // --- Settings actions ---
    case 'export-all-data': {
      const data = { projects: state.projects, prompts: state.prompts, templates: state.templates, settings: state.settings };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type:'application/json' });
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(blob),
        download: `videoflow-pro-backup-${new Date().toISOString().slice(0,10)}.json`
      });
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('Data exported', 'success');
      break;
    }
    case 'reset-all-data': {
      if (!confirm('Reset ALL data? This will delete all projects and prompts.')) break;
      state.projects = [];
      state.prompts  = buildDefaultPrompts();
      state.templates = buildDefaultTemplates();
      await Storage.saveProjects(state.projects);
      await Storage.savePrompts(state.prompts);
      await Storage.saveTemplates(state.templates);
      closeModal();
      showToast('Data reset to defaults', 'info');
      renderTab(state.activeTab);
      break;
    }

    // --- Tool change in prompt modal ---
    case 'prompt-tool-change':
      updatePromptToolFields();
      break;

    default: break;
  }
});

// ---- Input / Change / Blur delegation ----
document.addEventListener('change', async e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const pid    = el.dataset.projectId;

  switch (action) {
    case 'filter-sort':
      state.projectsFilter.sort = el.value;
      renderTab('projects');
      break;
    case 'save-assembly-status':
      await saveProjectField(pid, p => { p.stages.assembly.remotionStatus = el.value; });
      break;
    case 'toggle-export-format': break; // handled in click
    case 'import-template':
      importTemplateFile(el.files[0]);
      break;
    case 'prompt-tool-change':
      updatePromptToolFields();
      break;
    default: break;
  }
});

document.addEventListener('blur', async e => {
  if (!state.settings.autoSave) return;
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const pid    = el.dataset.projectId;

  switch (action) {
    case 'save-stage-notes':
      await saveProjectField(pid, p => { p.stages[el.dataset.stage].notes = el.value; });
      break;
    case 'save-project-notes':
      await saveProjectField(pid, p => { p.notes = el.value; });
      break;
    case 'save-project-tags':
      await saveProjectField(pid, p => { p.tags = el.value.split(',').map(t=>t.trim()).filter(Boolean); });
      break;
    case 'save-voice-jobid':
      await saveProjectField(pid, p => { p.stages.voice.elevenLabsJobId = el.value; });
      break;
    case 'save-voice-audiofile':
      await saveProjectField(pid, p => { p.stages.voice.audioFile = el.value; });
      break;
    case 'save-video-jobids':
      await saveProjectField(pid, p => { p.stages.video.klingJobIds = el.value.split(',').map(v=>v.trim()).filter(Boolean); });
      break;
    case 'save-video-clips-done':
      await saveProjectField(pid, p => { p.stages.video.completedClips = parseInt(el.value||'0',10); });
      break;
    case 'save-video-clips-total':
      await saveProjectField(pid, p => { p.stages.video.totalClips = parseInt(el.value||'0',10); });
      break;
    case 'save-export-path':
      await saveProjectField(pid, p => { p.stages.export.filePath = el.value; });
      break;
    default: break;
  }
}, true);

document.addEventListener('input', e => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  if (el.dataset.action === 'search-prompts') {
    state.promptFilters.search = el.value;
    clearTimeout(el._debounce);
    el._debounce = setTimeout(() => renderTab('prompts'), 280);
  }
});

// Keyboard shortcut: Escape closes modal
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ============================================================
// PROMPT MODAL — TOOL FIELD TOGGLE
// ============================================================
function updatePromptToolFields() {
  const tool = document.getElementById('prm-tool')?.value;
  if (!tool) return;
  const klingFields = document.getElementById('tool-fields-kling');
  const elFields    = document.getElementById('tool-fields-el');
  if (klingFields) klingFields.style.display = tool === 'kling'       ? '' : 'none';
  if (elFields)    elFields.style.display    = tool === 'elevenlabs'  ? '' : 'none';
}

// ============================================================
// TEMPLATE IMPORT
// ============================================================
function importTemplateFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async ev => {
    try {
      const tpl = JSON.parse(ev.target.result);
      if (!tpl.id || !tpl.name || !Array.isArray(tpl.scenes)) {
        showToast('Invalid template file', 'error'); return;
      }
      tpl.id = uid(); // Give a fresh ID to avoid collisions
      state.templates.push(tpl);
      await Storage.saveTemplates(state.templates);
      showToast(`Template "${tpl.name}" imported`, 'success');
      renderTab('templates');
    } catch {
      showToast('Failed to parse template JSON', 'error');
    }
  };
  reader.readAsText(file);
}

// ============================================================
// BACKGROUND MESSAGE LISTENER
// ============================================================
if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'COPY_PROMPT' && msg.promptId) {
      copyPrompt(msg.promptId);
    }
    if (msg.type === 'OPEN_NEW_PROJECT') {
      openNewProjectModal({ client: state.settings.defaultClient || 'Dental BBA' });
    }
  });
}

// ============================================================
// INITIALIZATION
// ============================================================
async function init() {
  const data = await Storage.loadAll();

  // First-run seed
  if (data._firstRun || !data.prompts) {
    state.prompts   = buildDefaultPrompts();
    state.templates = buildDefaultTemplates();
    state.projects  = data.projects  || [];
    state.settings  = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
    await Storage.savePrompts(state.prompts);
    await Storage.saveTemplates(state.templates);
    await Storage.save('_firstRun', false);
  } else {
    state.projects  = data.projects  || [];
    state.prompts   = data.prompts   || [];
    state.templates = data.templates || buildDefaultTemplates();
    state.settings  = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
  }

  // Initial render
  renderTab('dashboard');

  // Wire up nav click delegation (also handled in global click, but ensure .active class)
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.dataset.tab = btn.dataset.tab || btn.querySelector('.tab-label')?.textContent?.toLowerCase();
  });
}

init().catch(console.error);
