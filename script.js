document.addEventListener('DOMContentLoaded', () => {
    // 運勢ジャンル定義（カラーコードを付与してグラフと完全同期）
    const FORTUNE_CATEGORIES = [
        { id: 'love', name: '💘 恋愛運', color: '#ff5a79', bgColor: 'rgba(255, 90, 121, 0.15)' },
        { id: 'work', name: '💻 工作・学業', color: '#3b9cff', bgColor: 'rgba(59, 156, 255, 0.15)' },
        { id: 'money', name: '💰 金運', color: '#f1b400', bgColor: 'rgba(241, 180, 0, 0.15)' },
                { id: 'health', name: '🍏 健康運', color: '#2ecc71', bgColor: 'rgba(46, 204, 113, 0.15)' }
    ];

    const TROPHIES_CONFIG = [
        { id: 'perfect_balance', name: '神の黄金比率', icon: '⚖️', desc: 'どれかの成分が完全に25.0%ジャスト' },
        { id: 'extreme_bias', name: '極振りのハバネロ', icon: '🌶️', desc: '単一の運勢成分が45%を超えた超偏り型' },
        { id: 'pure_heart', name: '無欲の聖人', icon: '🕊️', desc: 'グループ全体の運勢総量が極めて低い' },
        { id: 'fortune_monarch', name: '運気財閥集団', icon: '👑', desc: 'グループの運勢総量が大台を突破' }
    ];

    // メンバーカラー定義（最大8人まで対応）
    const MEMBER_COLORS = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6', '#1abc9c', '#e67e22', '#34495e'];

    let players = [];
    let sessionResults = {
        individual: [],
        groupShares: {}, 
        totalRawPoints: 0,
        rank: '',
        earnedTrophies: []
    };
    let currentRevealIndex = 0;
    let inputStepCount = 1;

    // DOM要素
    const screenWelcome = document.getElementById('screen-welcome');
    const screenInput = document.getElementById('screen-input');
    const screenReveal = document.getElementById('screen-reveal');
    const screenTotal = document.getElementById('screen-total');
    const screenBreakdown = document.getElementById('screen-breakdown');
    
    const btnStartApp = document.getElementById('start-app-btn');
    const txtInputStepLabel = document.getElementById('input-step-label');
    const inputPlayerName = document.getElementById('player-name-field');
    const btnAddPlayer = document.getElementById('add-player-btn');
    const btnStartFortune = document.getElementById('start-fortune-btn');
    
    const txtRevealPlayerName = document.getElementById('reveal-player-name');
    const listRevealScores = document.getElementById('reveal-scores');
    const btnNextPlayer = document.getElementById('next-player-btn');
    
    const labelTotalLuckRank = document.getElementById('total-luck-rank');
    const labelTotalLuckText = document.getElementById('total-luck-text');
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

    // ローカルストレージ
    function getUnlockedTrophies() {
        const data = localStorage.getItem('waiwai_composition_trophies');
        return data ? JSON.parse(data) : [];
    }
    function saveUnlockedTrophy(trophyId) {
        let unlocked = getUnlockedTrophies();
        if (!unlocked.includes(trophyId)) {
            unlocked.push(trophyId);
            localStorage.setItem('waiwai_composition_trophies', JSON.stringify(unlocked));
        }
    }

    // 入力画面制御
    btnStartApp.addEventListener('click', () => {
        players = [];
        inputStepCount = 1;
        resetInputField();
        navigateToScreen(screenInput);
    });

    function resetInputField() {
        txtInputStepLabel.textContent = `👤 ${inputStepCount}人目の名前`;
        inputPlayerName.value = `プレイヤー ${inputStepCount}`;
        inputPlayerName.placeholder = `プレイヤー名 ${inputStepCount}`;
        
        if (inputStepCount === 1) {
            btnStartFortune.classList.add('hidden');
        } else {
            btnStartFortune.classList.remove('hidden');
        }
        inputPlayerName.focus();
    }

    btnAddPlayer.addEventListener('click', () => {
        const name = inputPlayerName.value.trim();
        if (!name) return alert('名前を入力してください！');
        players.push(name);
        inputStepCount++;
        resetInputField();
    });

    btnStartFortune.addEventListener('click', () => {
        const name = inputPlayerName.value.trim();
        if (!name) return alert('名前を入力してください！');
        players.push(name);

        runFortuneCompositionLogic();
        currentRevealIndex = 0;
        showPlayerFortuneCard();
        navigateToScreen(screenReveal);
    });

    // 運勢分配ロジック
    function runFortuneCompositionLogic() {
        sessionResults.individual = [];
        sessionResults.earnedTrophies = [];
        sessionResults.totalRawPoints = 0;

        let groupCategorySums = { love: 0, work: 0, money: 0, health: 0 };

        players.forEach(name => {
            let rawScores = {};
            let playerTotalRaw = 0;

            FORTUNE_CATEGORIES.forEach(cat => {
                const rawVal = Math.floor(Math.random() * 9000) + 1000;
                rawScores[cat.id] = rawVal;
                playerTotalRaw += rawVal;
                groupCategorySums[cat.id] += rawVal;
            });

            sessionResults.totalRawPoints += playerTotalRaw;

            let shares = {};
            FORTUNE_CATEGORIES.forEach(cat => {
                const pct = (rawScores[cat.id] / playerTotalRaw) * 100;
                shares[cat.id] = {
                    percentStr: pct.toFixed(1),
                    percentNum: pct
                };
            });

            sessionResults.individual.push({
                name: name,
                rawScores: rawScores,
                playerTotalRaw: playerTotalRaw,
                shares: shares
            });
        });

        FORTUNE_CATEGORIES.forEach(cat => {
            const groupPct = (groupCategorySums[cat.id] / sessionResults.totalRawPoints) * 100;
            sessionResults.groupShares[cat.id] = {
                percentStr: groupPct.toFixed(1),
                percentNum: groupPct
            };
        });

        const averageStrengthPerPlayer = sessionResults.totalRawPoints / players.length;
        if (averageStrengthPerPlayer >= 28000) sessionResults.rank = '🌌 龍神集結';
        else if (averageStrengthPerPlayer >= 24000) sessionResults.rank = '⚔️ 開運武家';
        else if (averageStrengthPerPlayer >= 18000) sessionResults.rank = '🌾 豊作安泰';
        else if (averageStrengthPerPlayer >= 12000) sessionResults.rank = '☁️ 平穏無事';
        else sessionResults.rank = '🍂 厄除祈願';

        sessionResults.individual.forEach(ind => {
            FORTUNE_CATEGORIES.forEach(cat => {
                if (ind.shares[cat.id].percentStr === '25.0') sessionResults.earnedTrophies.push('perfect_balance');
                if (ind.shares[cat.id].percentNum > 45.0) sessionResults.earnedTrophies.push('extreme_bias');
            });
        });
        if (sessionResults.totalRawPoints > players.length * 26000) sessionResults.earnedTrophies.push('fortune_monarch');
        if (sessionResults.totalRawPoints < players.length * 14000) sessionResults.earnedTrophies.push('pure_heart');

        sessionResults.earnedTrophies = [...new Set(sessionResults.earnedTrophies)];
        sessionResults.earnedTrophies.forEach(id => saveUnlockedTrophy(id));
    }

    // 🍩 4ジャンル用の100%ドーナツ型チャート描画（項目名・％の黒文字追加版）
    function drawPieChartCore(canvasId, sharesData, centerLabel) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) * 0.33; // テキスト幅確保のため半径を縮小

        ctx.clearRect(0, 0, width, height);
        let currentAngle = -Math.PI / 2;

        // 1. スライスの描画
        FORTUNE_CATEGORIES.forEach(cat => {
            const shareRatio = sharesData[cat.id].percentNum / 100;
            const sliceAngle = Math.PI * 2 * shareRatio;

            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();

            ctx.fillStyle = cat.color;
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();

            currentAngle += sliceAngle;
        });

        // 2. 項目名と%の黒文字テキストを描画
        currentAngle = -Math.PI / 2;
        FORTUNE_CATEGORIES.forEach(cat => {
            const shareObj = sharesData[cat.id];
            const sliceAngle = Math.PI * 2 * (shareObj.percentNum / 100);
            
            const middleAngle = currentAngle + sliceAngle / 2;
            const textDistance = radius * 0.68; // 扇形内のやや外寄り
            const textX = centerX + Math.cos(middleAngle) * textDistance;
            const textY = centerY + Math.sin(middleAngle) * textDistance;

            if (shareObj.percentNum > 4) {
                ctx.save();
                ctx.fillStyle = '#2b2b2b'; // 読みやすいダークグレー（黒）に変更
                // 下地との境界をハッキリさせるため、白いぼかし影を適用
                ctx.shadowColor = '#ffffff';
                ctx.shadowBlur = 5;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                // 1行目: ジャンル名（絵文字を外した純粋なテキストのみに加工も可能ですが、そのまま表示）
                ctx.font = 'bold 11px sans-serif';
                // 表示名が長いのでアイコン部分のみ・名前のみなど調整可能ですが、そのまま描画
                const shortName = cat.name.replace(/^[^\s]+\s/, ''); // 絵文字を抜いた名前
                ctx.fillText(shortName, textX, textY - 6);
                
                // 2行目: パーセンテージ
                ctx.font = 'bold 10px sans-serif';
                ctx.fillText(`${shareObj.percentNum.toFixed(1)}%`, textX, textY + 7);
                ctx.restore();
            }

            currentAngle += sliceAngle;
        });

        // 3. 中央の白抜き
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#c9a063';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = 'bold 13px serif';
        ctx.fillStyle = '#2b2b2b';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(centerLabel, centerX, centerY);
    }

    // 🍩 各プレイヤーのシェア分配円グラフ（黒文字テキスト版）
    function drawFlexiblePieChart(canvasId, dataset, centerLabel) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) * 0.33;

        ctx.clearRect(0, 0, width, height);
        let currentAngle = -Math.PI / 2;

        // 1. スライスの描画
        dataset.forEach(item => {
            const sliceAngle = Math.PI * 2 * (item.value / 100);

            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();

            ctx.fillStyle = item.color;
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();

            currentAngle += sliceAngle;
        });

        // 2. メンバー名と％の黒文字テキストを描画
        currentAngle = -Math.PI / 2;
        dataset.forEach(item => {
            const sliceAngle = Math.PI * 2 * (item.value / 100);
            const middleAngle = currentAngle + sliceAngle / 2;
            const textDistance = radius * 0.68;
            const textX = centerX + Math.cos(middleAngle) * textDistance;
            const textY = centerY + Math.sin(middleAngle) * textDistance;

            if (item.value > 4) {
                ctx.save();
                ctx.fillStyle = '#2b2b2b'; // 黒に変更！
                ctx.shadowColor = '#ffffff'; // 白のふちぼかし影
                ctx.shadowBlur = 5;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                // 1行目: プレイヤー名
                ctx.font = 'bold 11px sans-serif';
                ctx.fillText(item.label, textX, textY - 6);
                
                // 2行目: パーセンテージ
                ctx.font = 'bold 10px sans-serif';
                ctx.fillText(`${item.value.toFixed(1)}%`, textX, textY + 7);
                ctx.restore();
            }

            currentAngle += sliceAngle;
        });

        // 3. 真ん中の白抜きドーナツホール
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#c9a063';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.font = 'bold 12px serif';
        ctx.fillStyle = '#2b2b2b';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(centerLabel, centerX, centerY);
    }

    // 個人結果表示
    function showPlayerFortuneCard() {
        const currentData = sessionResults.individual[currentRevealIndex];
        txtRevealPlayerName.textContent = currentData.name;
        
        listRevealScores.innerHTML = '';
        FORTUNE_CATEGORIES.forEach(cat => {
            const shareObj = currentData.shares[cat.id];
            const pctStr = shareObj.percentStr; 

            const div = document.createElement('div');
            div.className = `fortune-score-item border-${cat.id}`;
            div.style.background = `linear-gradient(to right, ${cat.bgColor} 0%, ${cat.bgColor} ${pctStr}%, #ffffff ${pctStr}%, #ffffff 100%)`;

            div.innerHTML = `
                <span class="fortune-label">${cat.name}</span>
                <span class="fortune-value" style="color: ${cat.color}">
                    ${pctStr}%
                </span>
            `;
            listRevealScores.appendChild(div);
        });

        drawPieChartCore('individual-pie-chart', currentData.shares, '運勢比率');

        if (currentRevealIndex === sessionResults.individual.length - 1) {
            btnNextPlayer.textContent = 'グループ全体の総合配分を見る ➔';
        } else {
            btnNextPlayer.textContent = '次の人の運勢を見る ➔';
        }
    }

    btnNextPlayer.addEventListener('click', () => {
        currentRevealIndex++;
        if (currentRevealIndex < sessionResults.individual.length) {
            showPlayerFortuneCard();
        } else {
            renderTotalScreen();
            navigateToScreen(screenTotal);
        }
    });

    // グループ総合画面展開
    function renderTotalScreen() {
        labelTotalLuckRank.textContent = sessionResults.rank;
        const pureRankName = sessionResults.rank.split(' ')[1] || sessionResults.rank;
        labelTotalLuckText.textContent = `このグループの集合バランスは【${pureRankName}】です！`;

        listGroupFortuneBreakdown.innerHTML = '';
        FORTUNE_CATEGORIES.forEach(cat => {
            const row = document.createElement('div');
            row.className = 'group-fortune-row';
            row.innerHTML = `
                <span>みんなの ${cat.name} 比率</span>
                <span style="color: ${cat.color}">${sessionResults.groupShares[cat.id].percentStr}%</span>
            `;
            listGroupFortuneBreakdown.appendChild(row);
        });

        drawPieChartCore('group-total-pie-chart', sessionResults.groupShares, '全員の総和');
    }

    btnGoToBreakdown.addEventListener('click', () => {
        renderBreakdownScreen();
        navigateToScreen(screenBreakdown);
    });

    // 答え合わせ：データマッピング
    function renderBreakdownScreen() {
        labelGroupAverageDisplay.textContent = sessionResults.totalRawPoints.toLocaleString();
        containerContribution.innerHTML = '';

        const flatBaseline = 100 / players.length;
        let contributionData = [];
        let pieDataset = [];

        sessionResults.individual.forEach((ind, index) => {
            const personalShare = (ind.playerTotalRaw / sessionResults.totalRawPoints) * 100;
            const deviation = personalShare - flatBaseline;
            const color = MEMBER_COLORS[index % MEMBER_COLORS.length];

            contributionData.push({
                name: ind.name,
                shareStr: personalShare.toFixed(1),
                shareNum: personalShare,
                deviation: deviation,
                absDeviation: Math.abs(deviation),
                color: color
            });

            pieDataset.push({
                label: ind.name,
                value: personalShare,
                color: color
            });
        });

        drawFlexiblePieChart('member-share-pie-chart', pieDataset, '総量シェア');

        contributionData.sort((a, b) => b.absDeviation - a.absDeviation);

        contributionData.forEach(item => {
            const isPositive = item.deviation >= 0;
            const diffText = Math.abs(item.deviation).toFixed(1);
            
            const card = document.createElement('div');
            card.className = 'contribution-card';
            card.innerHTML = `
                <span><span style="display:inline-block; width:12px; height:12px; background:${item.color}; margin-right:6px; border-radius:2px;"></span><strong>${item.name}</strong> (${item.shareStr}%)</span>
                <span class="${isPositive ? 'impact-up' : 'impact-down'}">
                    ${isPositive ? `📈 貢献 (+${diffText}%)` : `📉 凹み (-${diffText}%)`}
                </span>
            `;
            containerContribution.appendChild(card);
        });

        if (sessionResults.earnedTrophies.length > 0) {
            areaNewTrophies.classList.remove('hidden');
            listNewTrophies.innerHTML = '';
            sessionResults.earnedTrophies.forEach(id => {
                const conf = TROPHIES_CONFIG.find(t => t.id === id);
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

    btnRetry.addEventListener('click', () => {
        navigateToScreen(screenWelcome);
    });

    btnViewTrophy.addEventListener('click', () => {
        const unlocked = getUnlockedTrophies();
        gridTrophyDictionary.innerHTML = '';
        TROPHIES_CONFIG.forEach(t => {
            const isUnlocked = unlocked.includes(t.id);
            const card = document.createElement('div');
            card.className = `trophy-item-card ${isUnlocked ? '' : 'locked'}`;
            card.innerHTML = `
                <div class="trophy-icon">${isUnlocked ? t.icon : '🔒'}</div>
                <div class="trophy-name">${isUnlocked ? t.name : '？？？？'}</div>
                <div class="trophy-condition">${t.desc}</div>
            `;
            gridTrophyDictionary.appendChild(card);
        });
        modalTrophy.classList.add('active');
    });

    btnCloseModal.addEventListener('click', () => modalTrophy.classList.remove('active'));
    modalTrophy.addEventListener('click', (e) => { if (e.target === modalTrophy) modalTrophy.classList.remove('active'); });

    function navigateToScreen(targetScreen) {
        document.querySelectorAll('.screen').forEach(scr => scr.classList.remove('active'));
        targetScreen.classList.add('active');
    }
});