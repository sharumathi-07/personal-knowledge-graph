let network;
let allNodes = [];
let completed = [];

window.onload = async () => {
    await loadDashboard();
};

async function fetchWithAuth(url, options = {}) {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return null;
    }

    const headers = {
        ...options.headers,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };

    const response = await fetch(url, { ...options, headers });
    if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
        return null;
    }
    return response;
}

// LOAD EVERYTHING
async function loadDashboard() {
    const userId = JSON.parse(localStorage.getItem('user'))?._id || localStorage.getItem('userId');
    
    // LOAD GRAPH
    const graphRes = await fetchWithAuth('/api/graph');
    if (!graphRes) return;
    const data = await graphRes.json();

    if (!data.nodes || data.nodes.length === 0) {
        // No data yet
        document.getElementById("learningPath").innerHTML = "<p>Upload documents to build your graph!</p>";
        return;
    }

    allNodes = data.nodes;

    // LOAD PROGRESS
    if (userId) {
        try {
            const progRes = await fetchWithAuth(`/api/progress/${userId}`);
            if (progRes && progRes.ok) {
                const prog = await progRes.json();
                completed = prog.completed || [];
            }
        } catch (e) {
            console.warn("Failed to load progress", e);
        }
    }

    drawGraph(data);
    if (data.learningPath) {
        renderLearningPath(data.learningPath);
    }
    updateProgress(data);
}

// GRAPH
function drawGraph(data) {
    const container = document.getElementById("graph-container");
    if (!container) return;

    // Fix: vis.DataSet requires array of objects
    const nodesArray = data.nodes.map(n => ({
        id: n.id,
        label: n.label,
        title: n.title,
        color: completed.includes(n.label)
            ? "#00ff88"
            : (n.group === "main" ? "#ff4d4d" :
               n.group === "sub" ? "#4da6ff" :
               "#33cc66")
    }));

    const nodes = new vis.DataSet(nodesArray);

    const edges = new vis.DataSet(
        data.edges.map(e => ({
            from: e.from,
            to: e.to,
            label: e.label,
            arrows: "to"
        }))
    );

    const options = {
        nodes: {
            shape: "dot",
            size: 20,
            font: { color: "#ffffff", size: 14 }
        },
        edges: {
            color: "#6b7280",
            font: { color: "#9ca3af", size: 10, align: 'horizontal' }
        },
        physics: {
            stabilization: true,
            barnesHut: { gravitationalConstant: -3000 }
        }
    };

    network = new vis.Network(container, { nodes, edges }, options);

    network.on("click", function (params) {
        if (params.nodes.length > 0) {
            const clickedNodeId = params.nodes[0];
            const nodeData = nodesArray.find(n => n.id === clickedNodeId);
            if (nodeData) {
                showNodeInfo(nodeData.label);
            }
        }
    });
}

// LEARNING PATH CLICKABLE
function renderLearningPath(path) {
    const div = document.getElementById("learningPath");
    div.innerHTML = "";

    path.forEach((step, i) => {
        const concept = step.replace(/Start with |Then learn |Finally explore /, "");
        const isDone = completed.includes(concept);
        
        const p = document.createElement("p");
        p.className = 'path-step';
        p.innerHTML = `
          <h4 style="color: ${isDone ? '#00ff88' : '#fff'}">${i + 1}. ${step}</h4>
          ${!isDone ? `<button onclick="markDone('${concept}')" class="glass-btn" style="padding: 4px 8px; font-size: 10px; margin-top: 5px;">Mark Complete ✔</button>` : `<span style="color: #00ff88; font-size: 12px;">Completed</span>`}
        `;

        div.appendChild(p);
    });
}

// MARK COMPLETE
async function markDone(concept) {
    const userId = JSON.parse(localStorage.getItem('user'))?._id || localStorage.getItem('userId');

    await fetchWithAuth("/api/progress", {
        method: "POST",
        body: JSON.stringify({ userId, concept })
    });

    completed.push(concept);
    loadDashboard(); // Refresh graph and progress
}

// UPDATE %
function updateProgress(data) {
    const total = data.nodes.length;
    if (total === 0) return;
    
    // Only count unique completed items that exist in current graph
    const validCompleted = completed.filter(c => data.nodes.some(n => n.label === c));
    const done = validCompleted.length;

    const percent = Math.floor((done / total) * 100);

    const progressText = document.getElementById("progressText");
    const progressFill = document.getElementById("progressFill");
    if (progressText) progressText.innerText = percent + "%";
    if (progressFill) progressFill.style.width = percent + "%";
}

// NODE INFO
function showNodeInfo(label) {
    const nodeInfo = document.getElementById("nodeInfo");
    if (nodeInfo) {
        nodeInfo.innerHTML = `<b>${label}</b><br>Click ✔ in learning path after learning this.`;
    }
}

// SEARCH
function searchNode() {
    const searchBox = document.getElementById("searchBox");
    if (!searchBox) return;
    
    const value = searchBox.value.toLowerCase();
    const found = allNodes.find(n => n.label.toLowerCase().includes(value));

    if (!found) return alert("Not found");

    network.focus(found.id, { scale: 1.5, animation: { duration: 1000, easingFunction: 'easeInOutQuad' } });
    network.selectNodes([found.id]);
}

// REAL AI CALL
async function askAI() {
    const qInput = document.getElementById("question");
    const q = qInput.value;
    if (!q) return;

    const chat = document.getElementById("chatBox");
    chat.scrollTop = chat.scrollHeight;
    qInput.value = '';

    // Smooth scroll to bottom
    setTimeout(() => {
        chat.parentElement.scrollTop = chat.parentElement.scrollHeight;
    }, 50);

    const res = await fetchWithAuth("/api/ai", {
        method: "POST",
        body: JSON.stringify({ message: q })
    });

    if (res && res.ok) {
        const data = await res.json();
        chat.innerHTML += `<div class="message ai"><b>AI:</b> ${data.reply}</div>`;
    } else {
        chat.innerHTML += `<div class="message ai" style="color: #ff4d4d;"><b>AI:</b> Connection failed.</div>`;
    }

    // Smooth scroll to bottom
    setTimeout(() => {
        chat.parentElement.scrollTop = chat.parentElement.scrollHeight;
    }, 50);
}