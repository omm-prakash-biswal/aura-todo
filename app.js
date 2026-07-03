/**
 * AuraTodo - State, Rendering, Canvas Confetti, Web Audio Synth, Drag-and-Drop, Touch Swipe Gestures
 */

// --- Default Base State ---
const DEFAULT_STATE = {
  tasks: [
    {
      id: "task-1",
      title: "Design AuraTodo interface mockup",
      description: "Craft a beautiful glassmorphic layout using dark modes and purple glow accents.",
      category: "work",
      priority: "high",
      dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 16), // Tomorrow
      subtasks: [
        { id: "sub-1-1", text: "Create typography hierarchy", completed: true },
        { id: "sub-1-2", text: "Select glowing color palette", completed: true },
        { id: "sub-1-3", text: "Design desktop and mobile mockups", completed: false }
      ],
      completed: false,
      createdAt: new Date(Date.now() - 36000000).toISOString() // 10h ago
    },
    {
      id: "task-2",
      title: "Drink 3 liters of water today",
      description: "Keep hydration levels high during coding sessions.",
      category: "fitness",
      priority: "low",
      dueDate: new Date().toISOString().slice(0, 16), // Today
      subtasks: [],
      completed: true,
      createdAt: new Date(Date.now() - 72000000).toISOString() // 20h ago
    },
    {
      id: "task-3",
      title: "Read Chapter 4 of Clean Architecture",
      description: "Focus on component principles and design boundaries.",
      category: "personal",
      priority: "medium",
      dueDate: "",
      subtasks: [
        { id: "sub-3-1", text: "Take notes in markdown", completed: false }
      ],
      completed: false,
      createdAt: new Date(Date.now() - 120000000).toISOString()
    }
  ],
  categories: [
    { id: "inbox", name: "Inbox", icon: "inbox", color: "#8b5cf6" },
    { id: "personal", name: "Personal", icon: "user", color: "#3b82f6" },
    { id: "work", name: "Work", icon: "briefcase", color: "#10b981" },
    { id: "fitness", name: "Fitness", icon: "activity", color: "#e11d48" }
  ],
  settings: {
    theme: "midnight-amethyst",
    soundEnabled: true,
    streakCount: 2,
    lastCompletionDate: new Date(Date.now() - 86400000).toISOString().slice(0, 10) // Completed yesterday
  }
};

let state = null;
let activeCategory = "inbox";
let activeFilter = "all"; // all, active, completed
let audioCtx = null;

// --- SVG Icons Registry for UI rendering ---
const SVG_ICONS = {
  inbox: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>`,
  user: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  briefcase: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  activity: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  tag: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 5 9 9-9 9-9-9 9-9z"/><path d="m15 12-3-3"/></svg>`,
  heart: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
  book: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/></svg>`,
  shopping: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
  calendar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  trash: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`
};

const CATEGORY_COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#e11d48", "#f59e0b", "#06b6d4", "#ec4899", "#14b8a6"];
const CATEGORY_ICONS = ["inbox", "user", "briefcase", "activity", "tag", "heart", "book", "shopping", "calendar"];

const PRODUCTIVITY_QUOTES = [
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "Your mind is for having ideas, not holding them.", author: "David Allen" },
  { text: "It is not that we have a short time to live, but that we waste a lot of it.", author: "Seneca" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso" }
];

// --- Audio Synthesizer (Web Audio API) ---
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playCompletionSound() {
  if (!state.settings.soundEnabled) return;
  initAudio();
  if (!audioCtx) return;

  // Double oscillator chime (harmony)
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  osc1.type = "sine";
  osc2.type = "triangle";

  // C5 (523.25 Hz) and E5 (659.25 Hz) chord
  osc1.frequency.setValueAtTime(523.25, audioCtx.currentTime);
  osc2.frequency.setValueAtTime(659.25, audioCtx.currentTime);

  // Quick slide frequency modulation (cyber glide)
  osc1.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.15); // C6
  osc2.frequency.exponentialRampToValueAtTime(1318.51, audioCtx.currentTime + 0.15); // E6

  // Amplitude Envelope
  gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.12, audioCtx.currentTime + 0.05); // Attack
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4); // Decay

  osc1.connect(gainNode);
  osc2.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  osc1.start();
  osc2.start();
  osc1.stop(audioCtx.currentTime + 0.45);
  osc2.stop(audioCtx.currentTime + 0.45);
}

// --- Confetti Particle System ---
const canvas = document.getElementById("confetti-canvas");
const ctx = canvas.getContext("2d");
let confettiParticles = [];
let animationId = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

class ConfettiParticle {
  constructor(x, y, isSideShower = false) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 8 + 5;
    
    if (isSideShower) {
      this.vx = (x < window.innerWidth / 2 ? Math.random() * 8 + 4 : -Math.random() * 8 - 4);
      this.vy = -Math.random() * 12 - 8;
    } else {
      this.vx = Math.random() * 6 - 3;
      this.vy = Math.random() * -8 - 4;
    }

    this.gravity = 0.28;
    this.friction = 0.98;
    this.color = CATEGORY_COLORS[Math.floor(Math.random() * CATEGORY_COLORS.length)];
    this.shape = Math.random() > 0.5 ? "circle" : "square";
    this.rotation = Math.random() * 360;
    this.rotationSpeed = Math.random() * 8 - 4;
    this.opacity = 1;
    this.fadeSpeed = Math.random() * 0.01 + 0.01;
  }

  update() {
    this.vy += this.gravity;
    this.vx *= this.friction;
    this.vy *= this.friction;
    this.x += this.vx;
    this.y += this.vy;
    this.rotation += this.rotationSpeed;
    this.opacity -= this.fadeSpeed;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = this.color;

    if (this.shape === "circle") {
      ctx.beginPath();
      ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
    }
    ctx.restore();
  }
}

function triggerConfettiBurst(x, y) {
  for (let i = 0; i < 40; i++) {
    confettiParticles.push(new ConfettiParticle(x, y));
  }
  startConfettiLoop();
}

function triggerGrandCelebration() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  // Left border burst
  for (let i = 0; i < 45; i++) {
    confettiParticles.push(new ConfettiParticle(50, h - 50, true));
  }
  // Right border burst
  for (let i = 0; i < 45; i++) {
    confettiParticles.push(new ConfettiParticle(w - 50, h - 50, true));
  }
  startConfettiLoop();
}

function startConfettiLoop() {
  if (animationId) return;
  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiParticles = confettiParticles.filter(p => p.opacity > 0);
    confettiParticles.forEach(p => {
      p.update();
      p.draw();
    });

    if (confettiParticles.length > 0) {
      animationId = requestAnimationFrame(loop);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      animationId = null;
    }
  }
  loop();
}

// --- State Management ---
function loadState() {
  try {
    const raw = localStorage.getItem("auratodo_state");
    if (raw) {
      state = JSON.parse(raw);
    } else {
      state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      saveState();
    }
  } catch (err) {
    console.error("Localstorage load error, resetting state:", err);
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

function saveState() {
  localStorage.setItem("auratodo_state", JSON.stringify(state));
}

// Streak Tracking Logic
function checkAndUpdateStreak(taskCompleted) {
  if (!taskCompleted) return;
  const todayStr = new Date().toISOString().slice(0, 10);
  const lastComp = state.settings.lastCompletionDate;

  if (lastComp === todayStr) {
    // Already did something today, streak is safe
    return;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  if (lastComp === yesterdayStr) {
    state.settings.streakCount += 1;
  } else if (!lastComp || lastComp < yesterdayStr) {
    // Streak broken or brand new
    state.settings.streakCount = 1;
  }
  state.settings.lastCompletionDate = todayStr;
  saveState();
  renderAnalytics();
}

// --- Layout rendering operations ---
function renderCategories() {
  const desktopList = document.getElementById("categories-list");
  const mobileList = document.getElementById("mobile-categories-list");
  
  const generateHTML = () => {
    return state.categories.map(cat => {
      const activeClass = activeCategory === cat.id ? "active" : "";
      
      // Calculate how many active tasks in this category
      let count = 0;
      if (cat.id === "inbox") {
        count = state.tasks.filter(t => !t.completed).length;
      } else {
        count = state.tasks.filter(t => t.category === cat.id && !t.completed).length;
      }

      const iconSVG = SVG_ICONS[cat.icon] || SVG_ICONS["tag"];

      return `
        <button class="category-item ${activeClass}" data-id="${cat.id}" style="--category-color: ${cat.color}">
          <div class="category-item-left">
            <span class="category-icon-holder">${iconSVG}</span>
            <span>${cat.name}</span>
          </div>
          <span class="category-count">${count}</span>
        </button>
      `;
    }).join("");
  };

  const html = generateHTML();
  desktopList.innerHTML = html;
  if (mobileList) mobileList.innerHTML = html;

  // Bind sidebar click listeners
  const bindClicks = (container) => {
    container.querySelectorAll(".category-item").forEach(btn => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-id");
        
        // Hide mobile drawer if it's open
        closeAllModals();

        // Update Nav button focus visual
        document.querySelectorAll(".mobile-nav-btn").forEach(n => n.classList.remove("active"));
        document.getElementById("mobile-nav-btn-tasks").classList.add("active");

        renderCategories();
        renderTasks();
      });
    });
  };

  bindClicks(desktopList);
  if (mobileList) bindClicks(mobileList);

  // Sync category delete button visibility
  const delBtn = document.getElementById("btn-delete-category");
  const systemCats = ["inbox", "personal", "work", "fitness"];
  if (systemCats.includes(activeCategory)) {
    delBtn.style.display = "none";
  } else {
    delBtn.style.display = "flex";
  }
}

function getPriorityValue(p) {
  if (p === "high") return 3;
  if (p === "medium") return 2;
  return 1;
}

function renderTasks() {
  const listContainer = document.getElementById("task-list");
  const emptyState = document.getElementById("task-empty-state");
  const searchVal = document.getElementById("search-input").value.toLowerCase();
  const sortSelectVal = document.getElementById("sort-select").value;

  // Filter tasks
  let filtered = state.tasks;

  // 1. Category Filter
  if (activeCategory !== "inbox") {
    filtered = filtered.filter(t => t.category === activeCategory);
  }

  // 2. Tab Filter (Active / Completed)
  if (activeFilter === "active") {
    filtered = filtered.filter(t => !t.completed);
  } else if (activeFilter === "completed") {
    filtered = filtered.filter(t => t.completed);
  }

  // 3. Search Filter
  if (searchVal) {
    filtered = filtered.filter(t => 
      t.title.toLowerCase().includes(searchVal) || 
      t.description.toLowerCase().includes(searchVal)
    );
  }

  // Sort tasks
  if (sortSelectVal === "dueDate") {
    filtered.sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    });
  } else if (sortSelectVal === "priority") {
    filtered.sort((a, b) => getPriorityValue(b.priority) - getPriorityValue(a.priority));
  } else if (sortSelectVal === "createdAt") {
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Update Category headers details
  const catObj = state.categories.find(c => c.id === activeCategory);
  document.getElementById("active-category-title").textContent = catObj ? catObj.name : "Inbox";
  document.getElementById("active-category-count").textContent = `${filtered.length} task${filtered.length === 1 ? '' : 's'}`;

  // Toggle empty states
  if (filtered.length === 0) {
    listContainer.innerHTML = "";
    emptyState.style.display = "flex";
    return;
  }
  emptyState.style.display = "none";

  // Build list HTML
  listContainer.innerHTML = filtered.map((task, index) => {
    const isCompleted = task.completed ? "completed" : "";
    const isOverdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();
    
    // Check if task has subtasks
    const hasSubtasks = task.subtasks && task.subtasks.length > 0;
    const completedSub = hasSubtasks ? task.subtasks.filter(s => s.completed).length : 0;
    const subtaskProgressText = hasSubtasks ? `(${completedSub}/${task.subtasks.length} steps)` : "";

    // Formatting date
    let dateLabel = "";
    if (task.dueDate) {
      const d = new Date(task.dueDate);
      const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
      dateLabel = d.toLocaleDateString(undefined, options);
    }

    const priorityBadge = `
      <span class="meta-badge priority-${task.priority}">
        ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
      </span>
    `;

    const dateBadge = task.dueDate ? `
      <span class="meta-badge due-date ${isOverdue ? 'overdue' : ''}">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        ${isOverdue ? 'Overdue: ' : ''}${dateLabel}
      </span>
    ` : "";

    const categoryObj = state.categories.find(c => c.id === task.category);
    const categoryBadge = categoryObj && activeCategory === "inbox" ? `
      <span class="meta-badge" style="color: ${categoryObj.color}">
        ${categoryObj.name}
      </span>
    ` : "";

    const subtaskBadge = hasSubtasks ? `
      <span class="meta-badge subtasks-progress-badge">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
        </svg>
        ${completedSub}/${task.subtasks.length} Checkpoints
      </span>
    ` : "";

    return `
      <li class="task-item ${isCompleted}" draggable="${sortSelectVal === 'custom'}" data-index="${index}" data-id="${task.id}" style="--priority-color: var(--priority-${task.priority})">
        <!-- Checkbox -->
        <label class="task-checkbox-wrapper" aria-label="Toggle Complete">
          <input type="checkbox" class="task-checkbox-input" ${task.completed ? 'checked' : ''}>
          <div class="task-checkbox-visual">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
        </label>

        <!-- Task Details -->
        <div class="task-details-col">
          <h4 class="task-title">${task.title}</h4>
          ${task.description ? `<p class="task-description">${task.description}</p>` : ""}
          <div class="task-metadata-row">
            ${priorityBadge}
            ${dateBadge}
            ${categoryBadge}
            ${subtaskBadge}
          </div>
        </div>

        <!-- Actions -->
        <div class="task-actions-col">
          <button class="btn-task-action btn-edit-task" title="Edit Task" aria-label="Edit Task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button class="btn-task-action delete btn-delete-task" title="Delete Task" aria-label="Delete Task">
            ${SVG_ICONS.trash}
          </button>
        </div>
      </li>
    `;
  }).join("");

  // Attach Action Button Listeners
  listContainer.querySelectorAll(".task-item").forEach(item => {
    const taskId = item.getAttribute("data-id");

    // Toggle check checkbox
    const checkbox = item.querySelector(".task-checkbox-input");
    checkbox.addEventListener("change", (e) => {
      const task = state.tasks.find(t => t.id === taskId);
      if (task) {
        task.completed = checkbox.checked;
        saveState();

        // Audio & Visual celebratory reactions
        if (task.completed) {
          playCompletionSound();
          const rect = checkbox.getBoundingClientRect();
          triggerConfettiBurst(rect.left + 10, rect.top + 10);
          checkAndUpdateStreak(true);
        }

        // Delay slight visual update for checkmark slide keyframes completion
        setTimeout(() => {
          renderTasks();
          renderCategories();
          renderAnalytics();
          
          // Grand screen confetti shower if all tasks are complete
          const activeTasks = state.tasks.filter(t => !t.completed);
          if (activeTasks.length === 0 && state.tasks.length > 0) {
            triggerGrandCelebration();
          }
        }, 120);
      }
    });

    // Delete task
    item.querySelector(".btn-delete-task").addEventListener("click", () => {
      item.classList.add("fade-out");
      item.addEventListener("animationend", () => {
        state.tasks = state.tasks.filter(t => t.id !== taskId);
        saveState();
        renderTasks();
        renderCategories();
        renderAnalytics();
      });
    });

    // Edit task
    item.querySelector(".btn-edit-task").addEventListener("click", () => {
      openTaskModal(taskId);
    });

    // --- Drag & Drop Sort listeners ---
    if (sortSelectVal === "custom") {
      item.addEventListener("dragstart", (e) => {
        item.classList.add("dragging");
        e.dataTransfer.setData("text/plain", taskId);
      });

      item.addEventListener("dragend", () => {
        item.classList.remove("dragging");
      });

      item.addEventListener("dragover", (e) => {
        e.preventDefault();
        const draggingItem = listContainer.querySelector(".dragging");
        const siblings = [...listContainer.querySelectorAll(".task-item:not(.dragging)")];
        let nextSibling = siblings.find(sibling => {
          return e.clientY <= sibling.getBoundingClientRect().top + sibling.getBoundingClientRect().height / 2;
        });

        listContainer.insertBefore(draggingItem, nextSibling);
      });

      item.addEventListener("drop", (e) => {
        e.preventDefault();
        
        // Re-align order of tasks in state array based on actual DOM list order
        const reorderedIds = [...listContainer.querySelectorAll(".task-item")].map(el => el.getAttribute("data-id"));
        
        const newTasksArray = [];
        reorderedIds.forEach(id => {
          const task = state.tasks.find(t => t.id === id);
          if (task) newTasksArray.push(task);
        });

        // Add remaining tasks that were filtered out
        state.tasks.forEach(t => {
          if (!reorderedIds.includes(t.id)) {
            newTasksArray.push(t);
          }
        });

        state.tasks = newTasksArray;
        saveState();
      });
    }

    // --- Mobile Touch Gestures (Swipes) ---
    let touchStartX = 0;
    let touchMoveX = 0;
    
    item.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    item.addEventListener("touchmove", (e) => {
      touchMoveX = e.touches[0].clientX;
      const diffX = touchMoveX - touchStartX;

      // Restrict translation and show color layers
      if (Math.abs(diffX) < 140) {
        item.style.transform = `translateX(${diffX}px)`;
        item.style.transition = "none";
      }
    }, { passive: true });

    item.addEventListener("touchend", () => {
      const diffX = touchMoveX - touchStartX;
      item.style.transition = "transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
      
      if (diffX > 80) {
        // Swipe Right - Toggle complete
        const task = state.tasks.find(t => t.id === taskId);
        if (task) {
          task.completed = !task.completed;
          saveState();
          if (task.completed) {
            playCompletionSound();
            const rect = checkbox.getBoundingClientRect();
            triggerConfettiBurst(rect.left + 10, rect.top + 10);
            checkAndUpdateStreak(true);
          }
          item.style.transform = "";
          setTimeout(() => {
            renderTasks();
            renderCategories();
            renderAnalytics();
          }, 150);
        }
      } else if (diffX < -80) {
        // Swipe Left - Delete task
        item.style.transform = "translateX(-100vw)";
        setTimeout(() => {
          state.tasks = state.tasks.filter(t => t.id !== taskId);
          saveState();
          renderTasks();
          renderCategories();
          renderAnalytics();
        }, 200);
      } else {
        // Cancel swipe
        item.style.transform = "";
      }
      touchStartX = 0;
      touchMoveX = 0;
    });
  });
}

function renderAnalytics() {
  const activeTasks = state.tasks.filter(t => !t.completed).length;
  const completedTasks = state.tasks.filter(t => t.completed).length;
  const totalTasks = state.tasks.length;

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Update text displays
  document.getElementById("analytics-percent-num").textContent = `${completionRate}%`;
  document.getElementById("analytics-metric-rate").textContent = `${completionRate}%`;
  document.getElementById("analytics-metric-active").textContent = activeTasks;
  document.getElementById("analytics-metric-completed").textContent = completedTasks;

  // Update SVG radial progress ring stroke-dashoffset
  // Radial ring circumfrence is 2 * Math.PI * r = 2 * 3.14159 * 50 = 314.16
  const circleBar = document.getElementById("analytics-ring-bar");
  const offset = 314.16 - (completionRate / 100) * 314.16;
  circleBar.style.strokeDashoffset = offset;

  // Update Streak Card UI
  document.getElementById("analytics-streak-days").textContent = `${state.settings.streakCount} Day Streak`;
  
  const streakText = document.getElementById("analytics-streak-subtext");
  if (state.settings.streakCount > 0) {
    streakText.textContent = `You completed task(s) yesterday or today. Keep the fire burning!`;
  } else {
    streakText.textContent = `Complete a task daily to keep the fire burning!`;
  }
}

// --- Modals / Interactive Dialog Handlers ---
function closeAllModals() {
  document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.remove("show"));
}

function initCategorySelectorOptions() {
  const select = document.getElementById("task-form-category");
  select.innerHTML = state.categories.map(c => {
    return `<option value="${c.id}">${c.name}</option>`;
  }).join("");
}

// Dialog Add/Edit Tasks
function openTaskModal(taskId = null) {
  initCategorySelectorOptions();
  const form = document.getElementById("task-form");
  form.reset();
  document.getElementById("subtasks-container").innerHTML = "";

  if (taskId) {
    // Edit Mode
    document.getElementById("task-modal-title").textContent = "Edit Task";
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    document.getElementById("task-form-id").value = task.id;
    document.getElementById("task-form-title").value = task.title;
    document.getElementById("task-form-desc").value = task.description || "";
    document.getElementById("task-form-category").value = task.category;
    document.getElementById("task-form-priority").value = task.priority;
    document.getElementById("task-form-due").value = task.dueDate || "";

    // Subtasks rendering in modal edit
    renderSubtasksInModal(task.subtasks || []);
  } else {
    // Create Mode
    document.getElementById("task-modal-title").textContent = "New Task";
    document.getElementById("task-form-id").value = "";
    document.getElementById("task-form-category").value = activeCategory === "inbox" ? "inbox" : activeCategory;
  }

  document.getElementById("task-modal").classList.add("show");
}

function renderSubtasksInModal(subtaskList) {
  const container = document.getElementById("subtasks-container");
  container.innerHTML = subtaskList.map((sub, idx) => {
    return `
      <div class="subtask-form-item ${sub.completed ? 'completed' : ''}" data-idx="${idx}">
        <input type="checkbox" class="subtask-modal-check" ${sub.completed ? 'checked' : ''}>
        <span class="subtask-form-text">${sub.text}</span>
        <button type="button" class="btn-task-action delete btn-remove-subtask-modal" style="width: 24px; height: 24px;">
          ${SVG_ICONS.trash}
        </button>
      </div>
    `;
  }).join("");

  // Attach modal subtask delete and check event triggers
  container.querySelectorAll(".subtask-form-item").forEach(item => {
    const idx = parseInt(item.getAttribute("data-idx"));
    
    // Check toggle
    item.querySelector(".subtask-modal-check").addEventListener("change", (e) => {
      subtaskList[idx].completed = e.target.checked;
      renderSubtasksInModal(subtaskList);
    });

    // Delete subtask click
    item.querySelector(".btn-remove-subtask-modal").addEventListener("click", () => {
      subtaskList.splice(idx, 1);
      renderSubtasksInModal(subtaskList);
    });
  });
}

function collectSubtasksFromModal() {
  const list = [];
  document.querySelectorAll(".subtask-form-item").forEach(item => {
    const checked = item.querySelector(".subtask-modal-check").checked;
    const text = item.querySelector(".subtask-form-text").textContent;
    list.push({
      id: "sub-" + Math.random().toString(36).substr(2, 9),
      text: text,
      completed: checked
    });
  });
  return list;
}

// Dialog Add Custom Categories
function openCategoryModal() {
  const form = document.getElementById("category-form");
  form.reset();

  // Load color pickers & icons in picker grid
  const colorGrid = document.getElementById("category-color-grid");
  colorGrid.innerHTML = CATEGORY_COLORS.map((c, i) => `
    <button type="button" class="color-picker-btn ${i === 0 ? 'active' : ''}" style="background-color: ${c}" data-val="${c}"></button>
  `).join("");

  const iconGrid = document.getElementById("category-icon-grid");
  iconGrid.innerHTML = CATEGORY_ICONS.map((icon, i) => `
    <button type="button" class="icon-picker-btn ${i === 4 ? 'active' : ''}" data-val="${icon}">
      ${SVG_ICONS[icon]}
    </button>
  `).join("");

  document.getElementById("category-form-color").value = CATEGORY_COLORS[0];
  document.getElementById("category-form-icon").value = CATEGORY_ICONS[4]; // Default "tag" icon

  // Bind color and icon pickers click handlers
  colorGrid.querySelectorAll(".color-picker-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      colorGrid.querySelectorAll(".color-picker-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("category-form-color").value = btn.getAttribute("data-val");
    });
  });

  iconGrid.querySelectorAll(".icon-picker-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      iconGrid.querySelectorAll(".icon-picker-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("category-form-icon").value = btn.getAttribute("data-val");
    });
  });

  document.getElementById("category-modal").classList.add("show");
}

// --- Import & Export workspace JSON data functions ---
function exportWorkspaceData() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `auratodo_backup_${new Date().toISOString().slice(0,10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importWorkspaceData(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const imported = JSON.parse(evt.target.result);
      
      // Structure verification
      if (imported && Array.isArray(imported.tasks) && Array.isArray(imported.categories)) {
        state = imported;
        saveState();
        
        // Reapply Theme
        document.documentElement.setAttribute("data-theme", state.settings.theme);
        updateThemeDropdownLabel(state.settings.theme);

        // Rerender layout
        renderCategories();
        renderTasks();
        renderAnalytics();
        triggerGrandCelebration();
      } else {
        alert("Invalid file format. AuraTodo workspace JSON missing fields.");
      }
    } catch(err) {
      alert("Failed to parse JSON backup files.");
      console.error(err);
    }
  };
  reader.readAsText(file);
}

function updateThemeDropdownLabel(val) {
  const label = document.getElementById("current-theme-name");
  if (val === "midnight-amethyst") label.textContent = "Amethyst";
  else if (val === "emerald-aurora") label.textContent = "Aurora";
  else if (val === "sunset-gold") label.textContent = "Sunset Gold";
  else if (val === "nordic-frost") label.textContent = "Nordic Frost";
}

// --- Dynamic motivational quote rotation ---
function rotateQuote() {
  const quote = PRODUCTIVITY_QUOTES[Math.floor(Math.random() * PRODUCTIVITY_QUOTES.length)];
  document.getElementById("productivity-quote").textContent = quote.text;
  document.getElementById("quote-author").textContent = `— ${quote.author}`;
}

// --- Event Listeners Initialization ---
document.addEventListener("DOMContentLoaded", () => {
  loadState();

  // Load Theme
  document.documentElement.setAttribute("data-theme", state.settings.theme);
  updateThemeDropdownLabel(state.settings.theme);

  // Set current date in header greeting
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const now = new Date();
  document.getElementById("current-date-display").textContent = `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;

  // Time-based greeting in header greeting
  const hr = now.getHours();
  let greet = "Hello, Achiever";
  if (hr < 12) greet = "Good morning, Achiever";
  else if (hr < 17) greet = "Good afternoon, Achiever";
  else greet = "Good evening, Achiever";
  document.getElementById("dashboard-greeting").textContent = greet;

  // Initialize display
  renderCategories();
  renderTasks();
  renderAnalytics();
  rotateQuote();

  // Header quick add task trigger
  document.getElementById("btn-add-task-header").addEventListener("click", () => openTaskModal());
  document.getElementById("btn-empty-state-add").addEventListener("click", () => openTaskModal());

  // Search input change listeners
  document.getElementById("search-input").addEventListener("input", renderTasks);

  // Sorting filter change listener
  document.getElementById("sort-select").addEventListener("change", renderTasks);

  // Sound toggle button click
  const soundBtn = document.getElementById("btn-toggle-sound");
  const updateSoundIcons = () => {
    if (state.settings.soundEnabled) {
      soundBtn.querySelector(".sound-on-icon").classList.remove("hidden");
      soundBtn.querySelector(".sound-off-icon").classList.add("hidden");
    } else {
      soundBtn.querySelector(".sound-on-icon").classList.add("hidden");
      soundBtn.querySelector(".sound-off-icon").classList.remove("hidden");
    }
  };
  updateSoundIcons();
  soundBtn.addEventListener("click", () => {
    initAudio();
    state.settings.soundEnabled = !state.settings.soundEnabled;
    saveState();
    updateSoundIcons();
  });

  // Theme Dropdown Toggle options opens
  const themeBtn = document.getElementById("theme-select-btn");
  const themeDropdown = document.getElementById("theme-dropdown-options");
  themeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    themeDropdown.classList.toggle("show");
  });

  document.addEventListener("click", () => {
    themeDropdown.classList.remove("show");
  });

  themeDropdown.querySelectorAll(".theme-option").forEach(opt => {
    opt.addEventListener("click", () => {
      themeDropdown.querySelectorAll(".theme-option").forEach(o => o.classList.remove("active"));
      opt.classList.add("active");
      
      const themeVal = opt.getAttribute("data-theme-val");
      state.settings.theme = themeVal;
      saveState();
      
      document.documentElement.setAttribute("data-theme", themeVal);
      updateThemeDropdownLabel(themeVal);
    });
  });

  // Modal Cancel and Close click bindings
  document.querySelectorAll(".btn-close-modal, .modal-backdrop, #btn-cancel-task-form, #btn-cancel-category-form").forEach(element => {
    element.addEventListener("click", (e) => {
      // Ensure click is exactly on backdrop, or button, not on modal cards inside
      if (e.target === element || element.classList.contains("btn-close-modal") || element.tagName === "BUTTON") {
        closeAllModals();
      }
    });
  });

  // Modal forms click traps (clicking inside modal card shouldn't close backdrop)
  document.querySelectorAll(".modal-card, .drawer-card").forEach(card => {
    card.addEventListener("click", (e) => {
      e.stopPropagation();
    });
  });

  // Save/Submit Task Form details
  document.getElementById("task-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const taskId = document.getElementById("task-form-id").value;
    const title = document.getElementById("task-form-title").value;
    const desc = document.getElementById("task-form-desc").value;
    const category = document.getElementById("task-form-category").value;
    const priority = document.getElementById("task-form-priority").value;
    const dueDate = document.getElementById("task-form-due").value;

    const subtasks = collectSubtasksFromModal();

    if (taskId) {
      // Edit Mode save updates
      const idx = state.tasks.findIndex(t => t.id === taskId);
      if (idx !== -1) {
        state.tasks[idx].title = title;
        state.tasks[idx].description = desc;
        state.tasks[idx].category = category;
        state.tasks[idx].priority = priority;
        state.tasks[idx].dueDate = dueDate;
        state.tasks[idx].subtasks = subtasks;
      }
    } else {
      // Create mode new task insertion
      const newTask = {
        id: "task-" + Math.random().toString(36).substr(2, 9),
        title: title,
        description: desc,
        category: category,
        priority: priority,
        dueDate: dueDate,
        subtasks: subtasks,
        completed: false,
        createdAt: new Date().toISOString()
      };
      
      state.tasks.unshift(newTask);
    }

    saveState();
    closeAllModals();
    renderCategories();
    renderTasks();
    renderAnalytics();
  });

  // Inline Subtask adder in Task Modal
  document.getElementById("btn-add-subtask").addEventListener("click", () => {
    const input = document.getElementById("new-subtask-input");
    const val = input.value.trim();
    if (!val) return;

    // Fetch existing subtasks modal holds dynamically
    const currentSubtasks = [];
    document.querySelectorAll(".subtask-form-item").forEach(item => {
      currentSubtasks.push({
        text: item.querySelector(".subtask-form-text").textContent,
        completed: item.querySelector(".subtask-modal-check").checked
      });
    });

    currentSubtasks.push({ text: val, completed: false });
    input.value = "";
    renderSubtasksInModal(currentSubtasks);
  });

  // Custom Category trigger buttons click
  document.getElementById("btn-add-category-trigger").addEventListener("click", openCategoryModal);

  // Category Creation form save handlers
  document.getElementById("category-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("category-form-name").value.trim();
    const icon = document.getElementById("category-form-icon").value;
    const color = document.getElementById("category-form-color").value;

    const categoryId = name.toLowerCase().replace(/[^a-z0-9]/g, "-") + "-" + Math.random().toString(36).substr(2, 4);

    state.categories.push({
      id: categoryId,
      name: name,
      icon: icon,
      color: color
    });

    saveState();
    closeAllModals();
    renderCategories();
  });

  // Delete Category Button logic
  document.getElementById("btn-delete-category").addEventListener("click", () => {
    const confirmDelete = confirm("Are you sure you want to delete this category? All tasks associated will be deleted.");
    if (confirmDelete) {
      state.categories = state.categories.filter(c => c.id !== activeCategory);
      state.tasks = state.tasks.filter(t => t.category !== activeCategory);
      activeCategory = "inbox";
      saveState();
      renderCategories();
      renderTasks();
      renderAnalytics();
    }
  });

  // Board Filter switcher tabs
  const tabs = document.getElementById("filter-tabs");
  tabs.querySelectorAll(".filter-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.querySelectorAll(".filter-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      activeFilter = tab.getAttribute("data-filter");
      renderTasks();
    });
  });

  // Backup file buttons
  document.getElementById("btn-export-backup").addEventListener("click", exportWorkspaceData);
  const importInput = document.getElementById("backup-file-input");
  document.getElementById("btn-import-trigger").addEventListener("click", () => importInput.click());
  importInput.addEventListener("change", importWorkspaceData);

  // --- Mobile Drawer Controls Binding ---
  const sidebar = document.getElementById("app-sidebar");
  const mobileCatDrawer = document.getElementById("mobile-categories-drawer");
  const mobileStatsDrawer = document.getElementById("mobile-analytics-drawer");

  // Bottom Navigation menu buttons mapping
  document.getElementById("mobile-nav-btn-tasks").addEventListener("click", () => {
    document.querySelectorAll(".mobile-nav-btn").forEach(n => n.classList.remove("active"));
    document.getElementById("mobile-nav-btn-tasks").classList.add("active");
    closeAllModals();
  });

  document.getElementById("mobile-nav-btn-categories").addEventListener("click", () => {
    document.querySelectorAll(".mobile-nav-btn").forEach(n => n.classList.remove("active"));
    document.getElementById("mobile-nav-btn-categories").classList.add("active");
    closeAllModals();
    mobileCatDrawer.classList.add("show");
  });

  document.getElementById("mobile-nav-btn-stats").addEventListener("click", () => {
    document.querySelectorAll(".mobile-nav-btn").forEach(n => n.classList.remove("active"));
    document.getElementById("mobile-nav-btn-stats").classList.add("active");
    closeAllModals();

    // Populate analytics contents by cloning on mobile
    const cloneSource = document.querySelector(".analytics-panel");
    const dest = document.getElementById("mobile-analytics-content");
    
    // Clear and clone layout directly
    dest.innerHTML = "";
    const cloned = cloneSource.cloneNode(true);
    dest.appendChild(cloned);
    
    // Wire up events in cloned cards (backup triggers, etc.)
    dest.querySelector("#btn-export-backup").addEventListener("click", exportWorkspaceData);
    dest.querySelector("#btn-import-trigger").addEventListener("click", () => {
      importInput.click();
    });

    mobileStatsDrawer.classList.add("show");
  });

  // Sidebar toggle hamburger (acts as opening the Category list drawer drawer directly)
  document.getElementById("btn-sidebar-toggle").addEventListener("click", () => {
    mobileCatDrawer.classList.add("show");
  });

  // Mobile Custom category trigger in drawers
  document.getElementById("btn-mobile-add-category-trigger").addEventListener("click", () => {
    closeAllModals();
    openCategoryModal();
  });

  // Close Drawers on backdrop clicking
  document.querySelectorAll("#mobile-categories-drawer, #mobile-analytics-drawer, #btn-close-categories-drawer, #btn-close-analytics-drawer").forEach(drawer => {
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer || drawer.classList.contains("btn-close-modal") || drawer.tagName === "BUTTON") {
        closeAllModals();
        
        // Return active tab to task list view default
        document.querySelectorAll(".mobile-nav-btn").forEach(n => n.classList.remove("active"));
        document.getElementById("mobile-nav-btn-tasks").classList.add("active");
      }
    });
  });
});
