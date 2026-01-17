
// --- Data & State Management ---

// Hardcoded Curriculum Data
const SUBJECT_DATA = {
    "Data Structures": [
        { id: "ds1", name: "Arrays & Strings", priority: "high", weightage: "High", completed: false },
        { id: "ds2", name: "Linked Lists", priority: "high", weightage: "High", completed: false },
        { id: "ds3", name: "Stacks & Queues", priority: "medium", weightage: "Medium", completed: false },
        { id: "ds4", name: "Trees & Graphs", priority: "high", weightage: "Very High", completed: false },
        { id: "ds5", name: "Hashing", priority: "medium", weightage: "Medium", completed: false },
        { id: "ds6", name: "Heaps", priority: "low", weightage: "Low", completed: false },
    ],
    "Algorithms": [
        { id: "algo1", name: "Sorting & Searching", priority: "medium", weightage: "Medium", completed: false },
        { id: "algo2", name: "Dynamic Programming", priority: "high", weightage: "Very High", completed: false },
        { id: "algo3", name: "Greedy Algorithms", priority: "medium", weightage: "Medium", completed: false },
        { id: "algo4", name: "Backtracking", priority: "high", weightage: "High", completed: false },
        { id: "algo5", name: "Graph Algorithms", priority: "high", weightage: "Very High", completed: false },
    ],
    "Web Dev": [
        { id: "web1", name: "HTML5/CSS3 Semantics", priority: "medium", weightage: "High", completed: false },
        { id: "web2", name: "JavaScript ES6+", priority: "high", weightage: "Very High", completed: false },
        { id: "web3", name: "DOM Manipulation", priority: "high", weightage: "High", completed: false },
        { id: "web4", name: "React Basics", priority: "medium", weightage: "Medium", completed: false },
        { id: "web5", name: "API Integration", priority: "high", weightage: "High", completed: false },
    ],
    "Database": [
        { id: "db1", name: "SQL Basics", priority: "high", weightage: "High", completed: false },
        { id: "db2", name: "Normalization", priority: "medium", weightage: "Medium", completed: false },
        { id: "db3", name: "Indexing", priority: "low", weightage: "Low", completed: false },
        { id: "db4", name: "NoSQL (MongoDB)", priority: "medium", weightage: "Medium", completed: false },
    ],
    "OS": [
        { id: "os1", name: "Process Management", priority: "high", weightage: "High", completed: false },
        { id: "os2", name: "Memory Management", priority: "high", weightage: "High", completed: false },
        { id: "os3", name: "Concurrency", priority: "medium", weightage: "Medium", completed: false },
    ],
    "Networks": [
        { id: "net1", name: "OSI Model", priority: "high", weightage: "High", completed: false },
        { id: "net2", name: "TCP/IP", priority: "high", weightage: "High", completed: false },
        { id: "net3", name: "HTTP/HTTPS", priority: "medium", weightage: "Medium", completed: false },
    ],
    "Mathematics": [
        { id: "math1", name: "Linear Algebra", priority: "medium", weightage: "Medium", completed: false },
        { id: "math2", name: "Calculus", priority: "high", weightage: "High", completed: false },
        { id: "math3", name: "Probability", priority: "high", weightage: "High", completed: false },
    ]
};

// Application State
let appState = {
    user: null, // { name, course, year, goal, subjects }
    progress: {}, // { topicId: boolean }
    planner: {}, // { dayName: [topicId, topicId] }
};

// --- Initialization ---

document.addEventListener("DOMContentLoaded", () => {
    loadState();
    setupEventListeners();
    
    if (!appState.user) {
        showModal('onboarding-modal');
    } else {
        initApp();
    }
});

function loadState() {
    const savedUser = localStorage.getItem("studyGPS_user");
    const savedProgress = localStorage.getItem("studyGPS_progress");
    const savedPlanner = localStorage.getItem("studyGPS_planner");

    if (savedUser) appState.user = JSON.parse(savedUser);
    if (savedProgress) appState.progress = JSON.parse(savedProgress);
    if (savedPlanner) appState.planner = JSON.parse(savedPlanner);
}

function saveState() {
    localStorage.setItem("studyGPS_user", JSON.stringify(appState.user));
    localStorage.setItem("studyGPS_progress", JSON.stringify(appState.progress));
    localStorage.setItem("studyGPS_planner", JSON.stringify(appState.planner));
}

function initApp() {
    updateProfileUI();
    renderDashboard();
    renderRoadmap(); // Pre-load
    renderPlanner(); // Pre-load
}

// --- Event Listeners ---

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class
            document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
            
            // Add active
            const target = btn.dataset.target;
            btn.classList.add('active');
            document.getElementById(target).classList.add('active');
            
            // Update Header Title
            const titleMap = {
                'dashboard': 'Dashboard',
                'roadmap': 'Study Roadmap',
                'planner': 'Study Planner',
                'profile': 'My Profile'
            };
            document.getElementById('page-title').textContent = titleMap[target];

            // Re-render specific views if needed
            if (target === 'dashboard') renderDashboard();
            if (target === 'roadmap') renderRoadmap();
            if (target === 'planner') renderPlanner();
        });
    });

    // Modal Form
    document.getElementById('setup-form').addEventListener('submit', handleProfileSetup);

    // Profile Actions
    document.getElementById('edit-profile-btn').addEventListener('click', () => {
        // Simple edit: reset and show modal again (MVP shortcut)
        if(confirm("Edit Profile? This will just verify your details.")) {
             showModal('onboarding-modal');
        }
    });

    document.getElementById('clear-data-btn').addEventListener('click', () => {
        if(confirm("Are you sure? This deletes all progress.")) {
            localStorage.clear();
            location.reload();
        }
    });

    // Roadmap Filter
    document.getElementById('roadmap-subject-filter').addEventListener('change', renderRoadmap);
}

// --- Logic Modules ---

function handleProfileSetup(e) {
    e.preventDefault();
    
    // Collect Data
    const name = document.getElementById('setup-name').value;
    const course = document.getElementById('setup-course').value;
    const year = document.getElementById('setup-year').value;
    const goal = document.getElementById('setup-goal').value;
    
    const checkboxes = document.querySelectorAll('input[name="subjects"]:checked');
    const subjects = Array.from(checkboxes).map(cb => cb.value);

    if (subjects.length === 0) {
        alert("Please select at least one subject.");
        return;
    }

    // Save
    appState.user = { name, course, year, goal, subjects };
    saveState();

    // Hide Modal
    hideModal('onboarding-modal');
    
    // Init View
    initApp();
}

function updateProfileUI() {
    if(!appState.user) return;
    
    document.getElementById('nav-student-name').textContent = appState.user.name;
    document.getElementById('nav-course-name').textContent = appState.user.course;
    
    document.getElementById('profile-display-name').textContent = appState.user.name;
    document.getElementById('profile-display-course').textContent = appState.user.course;
    document.getElementById('profile-display-year').textContent = `${appState.user.year} (Year/Sem)`;
    
    const goalMap = { 'topper': 'Semester Topper 🏆', 'pass': 'Just Pass 😅', 'skill': 'Skill Mastery 🧠', 'placement': 'Placement Ready 💼' };
    document.getElementById('profile-display-goal').textContent = goalMap[appState.user.goal] || appState.user.goal;

    const subjectsContainer = document.getElementById('profile-display-subjects');
    subjectsContainer.innerHTML = appState.user.subjects.map(s => `<span class="badge" style="background:#e0e7ff; color:#3730a3; padding:0.5rem;">${s}</span>`).join(' ');

    // Update filter dropdown in roadmap
    const filter = document.getElementById('roadmap-subject-filter');
    filter.innerHTML = '<option value="all">All Subjects</option>';
    appState.user.subjects.forEach(sub => {
        const opt = document.createElement('option');
        opt.value = sub;
        opt.textContent = sub;
        filter.appendChild(opt);
    });
}

function renderRoadmap() {
    const listContainer = document.getElementById('roadmap-list');
    listContainer.innerHTML = '';
    
    const filterSub = document.getElementById('roadmap-subject-filter').value;
    
    // Aggregate topics
    let topicsToShow = [];
    appState.user.subjects.forEach(subName => {
        if (filterSub !== 'all' && filterSub !== subName) return;
        
        let subTopics = SUBJECT_DATA[subName];
        if (subTopics) {
            // Add Subject Name to object for display
            subTopics = subTopics.map(t => ({...t, subjectName: subName}));
            topicsToShow = [...topicsToShow, ...subTopics];
        }
    });

    if (topicsToShow.length === 0) {
        listContainer.innerHTML = '<p style="text-align:center; color: #aaa;">No topics found for this selection.</p>';
        return;
    }

    topicsToShow.forEach(topic => {
        const isCompleted = appState.progress[topic.id] || false;
        
        const el = document.createElement('div');
        el.className = `topic-item priority-${topic.priority} ${isCompleted ? 'completed' : ''}`;
        
        el.innerHTML = `
            <div class="topic-info">
                <h4>${topic.name} <span class="badge badge-weightage">${topic.weightage} Weight</span></h4>
                <div class="topic-meta">
                    <span>${topic.subjectName}</span> • 
                    <span style="text-transform: capitalize; color: ${minPriorityColor(topic.priority)}">${topic.priority} Priority</span>
                </div>
            </div>
            <div class="topic-action">
                <input type="checkbox" class="topic-check" data-id="${topic.id}" ${isCompleted ? 'checked' : ''} style="transform: scale(1.5); cursor: pointer;">
            </div>
        `;
        
        // Checkbox Event
        el.querySelector('.topic-check').addEventListener('change', (e) => {
            appState.progress[topic.id] = e.target.checked;
            saveState();
            
            // Visual Update toggle class
            if(e.target.checked) el.classList.add('completed');
            else el.classList.remove('completed');
            
            // Re-render dashboard stats if we leave page
        });
        
        listContainer.appendChild(el);
    });
}

function minPriorityColor(p) {
    if(p === 'high') return 'var(--danger)';
    if(p === 'medium') return 'var(--warning)';
    return 'var(--info)';
}

function renderDashboard() {
    // Calc stats
    let totalTopics = 0;
    let completedTopics = 0;
    let highPriorityTotal = 0;
    let highPriorityCompleted = 0;

    appState.user.subjects.forEach(sub => {
        const topics = SUBJECT_DATA[sub] || [];
        topics.forEach(t => {
            totalTopics++;
            if (t.priority === 'high') highPriorityTotal++;
            
            if (appState.progress[t.id]) {
                completedTopics++;
                if (t.priority === 'high') highPriorityCompleted++;
            }
        });
    });

    const percent = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);

    // Update Text
    document.getElementById('stat-total-topics').textContent = totalTopics;
    document.getElementById('stat-completed').textContent = `${percent}%`;
    document.getElementById('overall-progress-text').textContent = `${percent}%`;
    document.getElementById('completed-count').textContent = highPriorityCompleted;
    document.getElementById('total-count').textContent = highPriorityTotal;

    // Update Circle CSS
    const circle = document.getElementById('overall-progress-circle');
    circle.style.background = `conic-gradient(var(--primary-color) ${percent * 3.6}deg, #e5e7eb 0deg)`;

    // Update Date
    const now = new Date();
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function renderPlanner() {
    const bank = document.getElementById('planner-topics-source');
    const weekGrid = document.getElementById('planner-week-grid');
    
    bank.innerHTML = '';
    weekGrid.innerHTML = '';
    
    // 1. Populate Bank (only uncompleted or important ones?) -> Let's show all
    appState.user.subjects.forEach(sub => {
        const topics = SUBJECT_DATA[sub] || [];
        topics.forEach(t => {
            const el = document.createElement('div');
            el.className = 'message-box';
            el.textContent = `${t.name} (${sub})`;
            el.title = "Click to add to schedule";
            el.style.borderLeft = `3px solid ${minPriorityColor(t.priority)}`;
            
            // Interaction: Click to add
            el.addEventListener('click', () => {
                const day = prompt("Enter day to add (e.g., Monday, Tuesday...):");
                if(day) {
                    addToPlanner(day, t.name);
                }
            });
            
            bank.appendChild(el);
        });
    });

    // 2. Render Week Grid
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    days.forEach(day => {
        const dayCard = document.createElement('div');
        dayCard.className = 'day-card';
        
        let tasksHtml = '';
        const dayTasks = appState.planner[day] || [];
        
        dayCard.innerHTML = `
            <div class="day-header">${day}</div>
            <div class="day-tasks" id="tasks-${day}"></div>
        `;
        
        weekGrid.appendChild(dayCard);
        
        const tasksContainer = dayCard.querySelector('.day-tasks');
        dayTasks.forEach((taskName, idx) => {
             const taskEl = document.createElement('div');
             taskEl.className = 'planned-task';
             taskEl.innerHTML = `<span>${taskName}</span> <i class="fa-solid fa-trash delete-task-btn"></i>`;
             
             // Delete event
             taskEl.querySelector('.delete-task-btn').addEventListener('click', () => {
                 appState.planner[day].splice(idx, 1);
                 saveState();
                 renderPlanner();
             });
             
             tasksContainer.appendChild(taskEl);
        });
    });
}

function addToPlanner(day, taskName) {
    // Normalize day input a bit
    const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const pDay = validDays.find(d => d.toLowerCase() === day.toLowerCase());
    
    if(!pDay) {
        alert("Invalid day name. Please try Monday, Tuesday, etc.");
        return;
    }

    if(!appState.planner[pDay]) appState.planner[pDay] = [];
    appState.planner[pDay].push(taskName);
    saveState();
    renderPlanner();
}

// --- Utils ---

function showModal(id) {
    const el = document.getElementById(id);
    el.style.display = 'flex';
    // small timeout for transition
    setTimeout(() => el.classList.add('active'), 10);
}

function hideModal(id) {
    const el = document.getElementById(id);
    el.classList.remove('active');
    setTimeout(() => el.style.display = 'none', 300);
}
