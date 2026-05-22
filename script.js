document.addEventListener('DOMContentLoaded', () => {
    // 一律の基準値 (50.0%)
    const BASE_THRESHOLD = 5000; 
    const FORTUNE_CATEGORIES = [
        { id: 'love', name: '💘 恋愛運' },
        { id: 'work', name: '💻 仕事・学業運' },
        { id: 'money', name: '💰 金運・商売運' },
        { id: 'health', name: '🍏 健康運' }
    ];

    // システムに定義された称号一覧
    const TROPHIES_CONFIG = [
        { id: 'miracle_group', name: '奇跡の神霊集団', icon: '🌌', desc: 'グループ平均が90%以上達成' },
        { id: 'lucky_fleet', name: '最強の幸運艦隊', icon: '🚀', desc: 'グループ平均が75%以上達成' },
        { id: 'synchronicity', name: 'シンクロニシティ', icon: '🔮', desc: '同じ数値(整数部)の人がペア成立' },
        { id: 'lucky_seven', name: 'ラッキーセブン', icon: '7️⃣', desc: '誰かの個別運勢に77.7%が出現' },
        { id: 'absolute_god', name: '無の境地 / 絶対神', icon: '👑', desc: '誰かの個別数値が99%超えまたは1%未満' }
    ];

    let players = [];
    let sessionResults = {
        individual: [],
        groupAverages: {},
        overallAverage: 0,
        rank: '',
        earnedTrophies: []
    };
    let currentRevealIndex = 0;

    // DOM要素の取得
    const screenInput = document.getElementById('screen-input');
    const screenReveal = document.getElementById('screen-reveal');
    const screenTotal = document.getElementById('screen-total');
    const screenBreakdown = document.getElementById('screen-breakdown');
    
    const containerInputs = document.getElementById('player-inputs-container');
    const btnAddPlayer = document.getElementById('add-player-btn');
    const btnStartFortune = document.getElementById('start-fortune-btn');
    
    const revealCardContainer = document.querySelector('.reveal-card-container');
    const txtRevealPlayerName = document.getElementById('reveal-player-name');
    const listRevealScores = document.getElementById('reveal-scores');
    
    const labelTotalLuckRank = document.getElementById('total-luck-rank');
    const listGroupFortuneBreakdown = document.getElementById('group-fortune-breakdown');
    const btnGoToBreakdown = document.getElementById('go-to-breakdown-btn');
    
    const labelGroupAverageDisplay = document.getElementById('group-average-display');
    const containerContribution = document.getElementById('contribution-container');
    const areaNewTrophies = document.getElementById('new-trophies-area');
    const listNewTrophies = document.getElementById('new-trophies-list');
    const btnRetry = document.getElementById('retry-btn');
    
    const btnViewTrophy = document.getElementById('view-trophy-btn');
    const modalTrophy = document.getElementById('trophy-modal');
    const btnCloseModal = document.getElementById('close-modal-btn');
    const gridTrophyDictionary = document.getElementById('trophy-dictionary-grid');

    // 称号データの読み書き
    function getUnlockedTrophies() {
        const data = localStorage.getItem('waiwai_unlocked_trophies');
        return data ? JSON.parse(data) : [];
    }

    function saveUnlockedTrophy(trophyId) {
        let unlocked = getUnlockedTrophies();
        if (!unlocked.includes(trophyId)) {
            unlocked.push(trophyId);
            localStorage.setItem('waiwai_unlocked_trophies', JSON.stringify(unlocked));
        }
    }

    // ★【修正ポイント】プレイヤー入力欄を正しくグリッド内に追加する処理
    btnAddPlayer.addEventListener('click', () => {
        const currentCount = containerInputs.querySelectorAll('.player-input-row').length;
        
        // 新しい入力用行ブロックを作成
        const newRow = document.createElement('div');
        newRow.className = 'player-input-row';
        
        // インプット要素を組み立て
        const newInput = document.createElement('input');
        newInput.type = 'text';
        newInput.className = 'player-name-input';
        newInput.placeholder = `プレイヤー名 ${currentCount + 1}`;
        newInput.required = true;
        
        // 親要素に結合してスクロール
        newRow.appendChild(newInput);
        containerInputs.appendChild(newRow);
        containerInputs.scrollTop = containerInputs.scrollHeight;
    });

    // 占いロジックの実行
    btnStartFortune.addEventListener('click', () => {
        const inputElements = containerInputs.querySelectorAll('.player-name-input');
        players = [];
        
        inputElements.forEach(input => {
            const name = input.value.trim();
            if (name) players.push(name);
        });

        if (players.length < 1) {
            alert('少なくとも1人以上の名前を入力してください！');
            return;
        }

        calculateFortunes();
        navigateToScreen(screenReveal);
        initiateRevealSequence();
    });

    function calculateFortunes() {
        sessionResults.individual = [];
        sessionResults.earnedTrophies = [];

        // 1. 各人・各運勢ごとに独立した乱数を生成 (0〜10000)
        players.forEach(name => {
            let scores = {};
            let sumScores = 0;

            FORTUNE_CATEGORIES.forEach(cat => {
                const rawValue = Math.floor(Math.random() * 10001); 
                const percent = rawValue / 100; 
                
                scores[cat.id] = {
                    raw: rawValue,
                    display: percent.toFixed(1),
                    isAbove: rawValue >= BASE_THRESHOLD
                };
                sumScores += rawValue;
            });

            const individualAverageRaw = sumScores / FORTUNE_CATEGORIES.length;

            sessionResults.individual.push({
                name: name,
                scores: scores,
                averageRaw: individualAverageRaw,
                displayAverage: (individualAverageRaw / 100).toFixed(1),
                impactFactor: individualAverageRaw - BASE_THRESHOLD 
            });
        });

        // 2. グループ全体の統計値を計算
        let groupTotalRaw = 0;
        let categoryTotals = {};
        FORTUNE_CATEGORIES.forEach(cat => categoryTotals[cat.id] = 0);

        sessionResults.individual.forEach(ind => {
            groupTotalRaw += ind.averageRaw;
            FORTUNE_CATEGORIES.forEach(cat => {
                categoryTotals[cat.id] += ind.scores[cat.id].raw;
            });
        });

        const overallAverageRaw = groupTotalRaw / players.length;
        sessionResults.overallAverage = (overallAverageRaw / 100).toFixed(1);

        FORTUNE_CATEGORIES.forEach(cat => {
            const catAvgRaw = categoryTotals[cat.id] / players.length;
            sessionResults.groupAverages[cat.id] = (catAvgRaw / 100).toFixed(1);
        });

        // 3. 総合運勢ランクの決定
        const overallPct = overallAverageRaw / 100;
        if (overallPct >= 85) sessionResults.rank = '🔥 超大吉';
        else if (overallPct >= 70) sessionResults.rank = '🔮 大吉';
        else if (overallPct >= 50) sessionResults.rank = '✨ 中吉';
        else if (overallPct >= 35) sessionResults.rank = '🍃 小吉';
        else if (overallPct >= 15) sessionResults.rank = '☁️ 末吉';
        else sessionResults.rank = '💀 凶';

        // 4. 称号（アチーブメント）の判定
        evaluateTrophies(overallPct);
    }

    function evaluateTrophies(overallPct) {
        if (overallPct >= 90) sessionResults.earnedTrophies.push('miracle_group');
        else if (overallPct >= 75) sessionResults.earnedTrophies.push('lucky_fleet');

        let seenIntegers = new Set();
        let pairMatch = false;

        sessionResults.individual.forEach(ind => {
            const integerPart = Math.floor(ind.averageRaw / 100);
            if (seenIntegers.has(integerPart)) {
                pairMatch = true;
            }
            seenIntegers.add(integerPart);

            FORTUNE_CATEGORIES.forEach(cat => {
                if (ind.scores[cat.id].display === '77.7') {
                    sessionResults.earnedTrophies.push('lucky_seven');
                }
                const val = parseFloat(ind.scores[cat.id].display);
                if (val >= 99.0 || val <= 1.0) {
                    sessionResults.earnedTrophies.push('absolute_god');
                }
            });
        });

        if (pairMatch) {
            sessionResults.earnedTrophies.push('synchronicity');
        }

        sessionResults.earnedTrophies = [...new Set(sessionResults.earnedTrophies)];
        sessionResults.earnedTrophies.forEach(tId => saveUnlockedTrophy(tId));
    }

    // 個人開示アニメーションのハンドリング
    function initiateRevealSequence() {
        currentRevealIndex = 0;
        renderCurrentPlayerReveal();
    }

    function renderCurrentPlayerReveal() {
        const currentData = sessionResults.individual[currentRevealIndex];
        txtRevealPlayerName.textContent = currentData.name;
        
        listRevealScores.innerHTML = '';
        FORTUNE_CATEGORIES.forEach(cat => {
            const scoreObj = currentData.scores[cat.id];
            const div = document.createElement('div');
            div.className = 'fortune-score-item';
            div.innerHTML = `
                <span class="fortune-label">${cat.name}</span>
                <span class="fortune-value" style="color: ${scoreObj.isAbove ? '#00875a' : '#b78103'}">
                    ${scoreObj.display}%
                </span>
            `;
            listRevealScores.appendChild(div);
        });
    }

    revealCardContainer.addEventListener('click', () => {
        currentRevealIndex++;
        if (currentRevealIndex < sessionResults.individual.length) {
            renderCurrentPlayerReveal();
        } else {
            renderGrandTotalScreen();
            navigateToScreen(screenTotal);
        }
    });

    // 総合結果画面の描写
    function renderGrandTotalScreen() {
        labelTotalLuckRank.textContent = sessionResults.rank;
        document.getElementById('total-luck-text').textContent = `あなた達の総合的な結果は【${sessionResults.rank.split(' ')[1] || sessionResults.rank}】です。`;

        listGroupFortuneBreakdown.innerHTML = '';
        FORTUNE_CATEGORIES.forEach(cat => {
            const row = document.createElement('div');
            row.className = 'group-fortune-row';
            row.innerHTML = `
                <span>みんなの ${cat.name}</span>
                <span style="font-family:monospace; font-size:1.3rem;">
                    ${sessionResults.groupAverages[cat.id]}%
                </span>
            `;
            listGroupFortuneBreakdown.appendChild(row);
        });
    }

    btnGoToBreakdown.addEventListener('click', () => {
        renderBreakdownScreen();
        navigateToScreen(screenBreakdown);
    });

    // 答え合わせ画面の描写
    function renderBreakdownScreen() {
        labelGroupAverageDisplay.textContent = `${sessionResults.overallAverage}%`;
        containerContribution.innerHTML = '';

        const sortedData = [...sessionResults.individual].sort((a, b) => b.impactFactor - a.impactFactor);

        sortedData.forEach(ind => {
            const isPositive = ind.impactFactor >= 0;
            const diffPct = (Math.abs(ind.impactFactor) / 100).toFixed(1);
            
            const card = document.createElement('div');
            card.className = 'contribution-card';
            card.innerHTML = `
                <span class="contrib-name">${ind.name}</span>
                <span class="contrib-impact ${isPositive ? 'impact-up' : 'impact-down'}">
                    ${isPositive ? '📈 基準値を引き上げ (+' + diffPct + '%)' : '📉 基準値を下回り (-' + diffPct + '%)'}
                </span>
            `;
            containerContribution.appendChild(card);
        });

        if (sessionResults.earnedTrophies.length > 0) {
            areaNewTrophies.classList.remove('hidden');
            listNewTrophies.innerHTML = '';
            sessionResults.earnedTrophies.forEach(tId => {
                const conf = TROPHIES_CONFIG.find(t => t.id === tId);
                if (conf) {
                    const span = document.createElement('span');
                    span.className = 'badge-earned';
                    span.textContent = `${conf.icon} ${conf.name}`;
                    listNewTrophies.appendChild(span);
                }
            });
        } else {
            areaNewTrophies.classList.add('hidden');
        }
    }

    // リトライ処理（入力欄をデフォルトの2名分に戻す初期化処理を追加）
    btnRetry.addEventListener('click', () => {
        containerInputs.innerHTML = `
            <div class="player-input-row">
                <input type="text" class="player-name-input" placeholder="プレイヤー名 1" required>
            </div>
            <div class="player-input-row">
                <input type="text" class="player-name-input" placeholder="プレイヤー名 2" required>
            </div>
        `;
        navigateToScreen(screenInput);
    });

    // 図鑑モーダル開閉
    btnViewTrophy.addEventListener('click', () => {
        renderTrophyDictionary();
        modalTrophy.classList.add('active');
    });

    btnCloseModal.addEventListener('click', () => {
        modalTrophy.classList.remove('active');
    });

    modalTrophy.addEventListener('click', (e) => {
        if (e.target === modalTrophy) modalTrophy.classList.remove('active');
    });

    function renderTrophyDictionary() {
        const unlocked = getUnlockedTrophies();
        gridTrophyDictionary.innerHTML = '';

        TROPHIES_CONFIG.forEach(t => {
            const isUnlocked = unlocked.includes(t.id);
            const card = document.createElement('div');
            card.className = `trophy-item-card ${isUnlocked ? '' : 'locked'}`;
            card.innerHTML = `
                <div class="trophy-icon">${isUnlocked ? t.icon : '🔒'}</div>
                <div class="trophy-name">${isUnlocked ? t.name : '未獲得の称号'}</div>
                <div class="trophy-condition">${t.desc}</div>
            `;
            gridTrophyDictionary.appendChild(card);
        });
    }

    function navigateToScreen(targetScreen) {
        document.querySelectorAll('.screen').forEach(scr => scr.classList.remove('active'));
        targetScreen.classList.add('active');
    }
});