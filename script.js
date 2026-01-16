/* 
   In a real-world scenario, this script would fetch data from a server 
   or parse files dynamically. Since this is a client-side demo, 
   we simulate the "read" process of the folder contents (rabbit.ttl).
*/

const documents = [
    {
        id: 'doc_001',
        filename: 'rabbit.ttl',
        path: '/rdf/rabbit.ttl',
        type: '우화 (Fable)',
        title: '토끼와 거북이',
        author: '이솝',
        description: '숲속의 달리기 경주에 관한 이야기. 토끼가 중간에 잠을 자는 동안 거북이가 결승선에 먼저 도착함.',
        moral: '천천히 꾸준히 노력하는 것이 중요하다',
        characters: [
            { name: '토끼', trait: '빠름, 자만심', role: '패자', reason: '경주 중 낮잠을 잤음' },
            { name: '거북이', trait: '느림, 성실함', role: '승자' }
        ],
        icon: 'paw-outline'
    },
    // Adding a placeholder to show layout capabilities
    {
        id: 'doc_placeholder',
        filename: 'guide.txt',
        path: '/rdf/guide.txt',
        type: '안내문',
        title: '사용자 가이드',
        author: '시스템',
        description: '이 디지털 도서관을 사용하는 방법에 대한 안내입니다. 폴더에 .ttl 파일을 추가하면 이곳에 표시됩니다 (서버 연동 시).',
        moral: '즐겁게 독서하세요!',
        characters: [],
        icon: 'information-circle-outline'
    }
];

// DOM Elements
const grid = document.getElementById('library-grid');
const docCount = document.getElementById('doc-count');
const modalOverlay = document.getElementById('modal-overlay');
const closeModalBtn = document.getElementById('close-modal');

// Modal Elements
const mTitle = document.getElementById('modal-title');
const mAuthor = document.getElementById('modal-author');
const mType = document.getElementById('modal-type');
const mDesc = document.getElementById('modal-desc');
const mMoral = document.getElementById('modal-moral');
const mChars = document.getElementById('modal-chars');
const mFilename = document.getElementById('modal-filename');
const mPath = document.getElementById('modal-path');
const charSection = document.getElementById('char-section');

// Chat Elements
const chatToggle = document.getElementById('chat-toggle');
const chatWindow = document.getElementById('chat-window');
const chatClose = document.getElementById('chat-close');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const badge = document.querySelector('.notification-badge');

let network = null; // Graph instance

// Initialize
function init() {
    // Render Hero Graph (Rabbit and Tortoise)
    const heroDoc = documents.find(d => d.title === '토끼와 거북이');
    if (heroDoc) {
        drawGraph(heroDoc, 'hero-network');
    }

    // Simulate loading delay for list
    setTimeout(() => {
        renderDocuments();
        updateStatus();
    }, 500);
}

function updateStatus() {
    docCount.textContent = `총 ${documents.length}개의 문서`;
}

function renderDocuments() {
    grid.innerHTML = '';

    documents.forEach(doc => {
        const card = document.createElement('div');
        card.className = 'doc-card';
        card.onclick = () => openModal(doc);

        card.innerHTML = `
            <div class="doc-icon">
                <ion-icon name="${doc.icon}"></ion-icon>
            </div>
            <div class="doc-meta">${doc.author}</div>
            <div class="doc-title">${doc.title}</div>
            <div class="doc-desc">${doc.description}</div>
            <div class="doc-footer">
                <span class="file-name">${doc.filename}</span>
                <span class="tag">${doc.type}</span>
            </div>
        `;

        grid.appendChild(card);
    });
}

function openModal(doc) {
    mTitle.textContent = doc.title;
    mAuthor.textContent = doc.author ? `Author: ${doc.author}` : '';
    mType.textContent = doc.type;
    mDesc.textContent = doc.description;

    // Moral handling
    if (doc.moral) {
        mMoral.textContent = `"${doc.moral}"`;
        mMoral.style.display = 'block';
    } else {
        mMoral.style.display = 'none';
    }

    // Character handling
    mChars.innerHTML = '';
    if (doc.characters && doc.characters.length > 0) {
        charSection.style.display = 'block';
        doc.characters.forEach(char => {
            const chip = document.createElement('div');
            chip.className = 'character-chip';
            chip.innerHTML = `
                <span class="char-name">${char.name}</span>
                <span class="char-trait">${char.trait}</span>
            `;
            mChars.appendChild(chip);
        });
    } else {
        charSection.style.display = 'none';
    }

    mFilename.textContent = doc.filename;
    mPath.textContent = doc.path;

    modalOverlay.classList.add('active');
}

// Graph Visualization Logic
function drawGraph(doc, containerId) {
    const nodes = [];
    const edges = [];
    let idCounter = 1;

    // Central Node (Story)
    nodes.push({ id: 0, label: doc.title, color: '#e94560', shape: 'box', font: { color: 'white' } });

    // Moral Node
    if (doc.moral) {
        nodes.push({ id: 100, label: '교훈', color: '#ffd700', shape: 'ellipse' });
        edges.push({ from: 0, to: 100, label: 'hasMoral', font: { align: 'middle' } });
        nodes.push({ id: 101, label: doc.moral, color: '#2a2a40', shape: 'box', font: { color: 'white' } });
        edges.push({ from: 100, to: 101 });
    }

    // Character Nodes
    if (doc.characters) {
        doc.characters.forEach((char, index) => {
            const charId = idCounter++;
            nodes.push({ id: charId, label: char.name, color: '#4b7bec', shape: 'circle', font: { color: 'white' } });
            edges.push({ from: 0, to: charId, label: '참가자' });

            // Trait
            if (char.trait) {
                const traitId = idCounter++;
                nodes.push({ id: traitId, label: char.trait, color: '#a55eea', shape: 'box', font: { color: 'white' } });
                edges.push({ from: charId, to: traitId, label: '특징' });
            }

            // Role (Winner/Loser)
            if (char.role) {
                const roleId = idCounter++;
                const color = char.role === '승자' ? '#26de81' : '#eb3b5a';
                nodes.push({ id: roleId, label: char.role, color: color, shape: 'star', font: { color: 'white' } });
                edges.push({ from: charId, to: roleId, label: '결과' });

                // Reason for loser
                if (char.role === '패자' && char.reason) {
                    const reasonId = idCounter++;
                    nodes.push({ id: reasonId, label: char.reason, color: '#eb3b5a', shape: 'box', font: { color: 'white' } });
                    edges.push({ from: roleId, to: reasonId, label: '이유' });
                }
            }
        });
    }

    const container = document.getElementById(containerId);
    if (!container) return;

    const data = { nodes: new vis.DataSet(nodes), edges: new vis.DataSet(edges) };
    const options = {
        nodes: { borderWidth: 2, shadow: true },
        edges: { color: '#cccccc', arrows: 'to' },
        physics: { stabilization: false },
        interaction: { hover: true }
    };

    if (network) network.destroy();
    network = new vis.Network(container, data, options);
}

// Chatbot Logic
function toggleChat() {
    chatWindow.classList.toggle('active');
    badge.style.display = 'none'; // Hide badge when opened
}

function addMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `message ${sender}`;
    div.innerHTML = `<div class="message-content">${text}</div>`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleChat() {
    const text = chatInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    chatInput.value = '';

    // Simulate thinking delay
    setTimeout(() => {
        const response = getBotResponse(text);
        addMessage(response, 'bot');
    }, 600);
}

function getBotResponse(input) {
    input = input.toLowerCase();

    // Rabbit/Loser Questions
    if (input.includes('토끼') || input.includes('졌어') || input.includes('패배') || input.includes('이유')) {
        if (input.includes('왜') || input.includes('이유')) {
            return "그래프를 보면 알 수 있듯이, 토끼는 '자만심'을 가지고 있었고 경주 중에 '낮잠'을 잤기 때문에 졌어! 🐇💤";
        }
        if (input.includes('누구')) {
            return "경주에서 진 동물은 토끼야.";
        }
    }

    // Winner Questions
    if (input.includes('이겼어') || input.includes('승자') || input.includes('거북이')) {
        return "거북이가 성실하게 끝까지 달려서 이겼어! 🐢🏆";
    }

    // Moral Questions
    if (input.includes('교훈') || input.includes('배울') || input.includes('중요')) {
        return "이 이야기의 교훈은 '천천히 꾸준히 노력하는 것이 중요하다'는 거야.";
    }

    // General Greetings/Default
    if (input.includes('안녕')) {
        return "안녕! 나는 이솝우화 척척박사야. 무엇이든 물어봐!";
    }

    return "미안해, 아직 배우는 중이라 잘 모르겠어. '토끼가 왜 졌어?' 또는 '누가 이겼어?' 같은 질문을 해줄래?";
}

// Event Listeners for Chat
chatToggle.onclick = toggleChat;
chatClose.onclick = toggleChat;
chatSend.onclick = handleChat;
chatInput.onkeypress = (e) => {
    if (e.key === 'Enter') handleChat();
};

closeModalBtn.onclick = () => {
    modalOverlay.classList.remove('active');
};


// Close on click outside
modalOverlay.onclick = (e) => {
    if (e.target === modalOverlay) {
        modalOverlay.classList.remove('active');
    }
};

// Run
init();
