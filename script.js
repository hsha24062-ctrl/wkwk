document.addEventListener('DOMContentLoaded', () => {
    // 運勢ジャンル定義
    const FORTUNE_CATEGORIES = [
        { id: 'love', name: '💘 恋愛運', color: '#ff5a79', bgColor: 'rgba(255, 90, 121, 0.15)' },
        { id: 'work', name: '💻 工作・学業', color: '#3b9cff', bgColor: 'rgba(59, 156, 255, 0.15)' },
        { id: 'money', name: '💰 金運', color: '#f1b400', bgColor: 'rgba(241, 180, 0, 0.15)' },
        { id: 'health', name: '🍏 健康運', color: '#2ecc71', bgColor: 'rgba(46, 204, 113, 0.15)' }
    ];

    // 🏆 称号設定マスタ（全13種類）
    const TROPHIES_CONFIG = [
        { id: 'perfect_balance', name: '神の黄金比率', icon: '⚖️', desc: 'どれかの成分が完全に25.0%ジャスト' },
        { id: 'extreme_bias', name: '極振りのハバネロ', icon: '🌶️', desc: '単一の運勢成分が45%を超えた超偏り型' },
        { id: 'pure_heart', name: '無欲の聖人', icon: '🕊️', desc: 'グループ全体の運勢総量が極めて低い' },
        { id: 'fortune_monarch', name: '運気財閥集団', icon: '👑', desc: 'グループの運勢総量が大台を突破' },
        { id: 'double_romance', name: '相思相愛の二人', icon: '💞', desc: '恋愛運が40%を超えるメンバーが2人以上いる' },
        { id: 'unhealthy_domino', name: '不健康のドミノ', icon: '☠️', desc: '参加者全員の健康運が20%未満の危機的状況' },
        { id: 'millionaire_club', name: '大富豪の集い', icon: '💵', desc: 'グループ全体の総合成分で金運が35%以上を占める' },
        { id: 'lone_genius', name: '孤高の天才', icon: '🦅', desc: '運勢のシェア1位と2位の差が20%以上離れた圧倒的単独勝利' },
        { id: 'wealth_gap', name: '富の二極化', icon: '🃏', desc: '金運80%超えの超大富豪と、20%未満の大貧民が同時に存在' },
        { id: 'bitter_cacao', name: 'カカオ100%', icon: '🍫', desc: '恋愛運が5%未満のビターすぎるメンバーがいる' },
        { id: 'all_in_love', name: '愛に生きる者', icon: '🔥', desc: '誰か1人の運勢の中で、恋愛運が70%以上を占める' },
        { id: 'perfect_duo', name: '阿吽の呼吸', icon: '☯️', desc: '2人プレイ限定、互いの運勢総量のシェア差が5%以内のシンクロ' },
        { id: 'equal_poverty', name: '等しく貧しく', icon: '🤝', desc: '全員の金運が20%未満、かつ金運パーセンテージの「一の位」が全員一致' }
    ];

    // メンバー固有カラー定義（最大8人想定）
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

    // DOM要素一式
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
    const labelUnlockedCount = document.getElementById('unlocked-count');

    // ローカルストレージ連携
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

    // 最初期化
    function updateHeaderTrophyCount() {
        const count = getUnlockedTrophies().length;
        btnViewTrophy.textContent = `🏆 獲得称号図鑑 (${count}/13)`;
    }
    updateHeaderTrophyCount();

    // 入力画面ナビゲーション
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

    // プレイヤーの追加
    btnAddPlayer.addEventListener('click', () => {
        const name = inputPlayerName.value.trim();
        if (!name) return alert('名前を入力してください！');
        players.push(name);
        inputStepCount++;
        resetInputField();
    });

    // 確定・占い開始ボタン
    btnStartFortune.addEventListener('click', () => {
        const name = inputPlayerName.value.trim();
        if (!name) return alert('名前を入力してください！');
        players.push(name);

        runFortuneCompositionLogic();
        currentRevealIndex = 0;
        showPlayerFortuneCard();
        navigateToScreen(screenReveal);
    });

    // 🧠 運勢分配・詳細な称号判定アルゴリズムコア
    function runFortuneCompositionLogic() {
        sessionResults.individual = [];
        sessionResults.earnedTrophies = [];
        sessionResults.totalRawPoints = 0;

        let groupCategorySums = { love: 0, work: 0, money: 0, health: 0 };

        // 各個人の配分値を乱数生成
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

        // グループ全体のカテゴリ総合比率
        FORTUNE_CATEGORIES.forEach(cat => {
            const groupPct = (groupCategorySums[cat.id] / sessionResults.totalRawPoints) * 100;
            sessionResults.groupShares[cat.id] = {
                percentStr: groupPct.toFixed(1),
                percentNum: groupPct
            };
        });

        // 集合体総合運勢ランク
        const averageStrengthPerPlayer = sessionResults.totalRawPoints / players.length;
        if (averageStrengthPerPlayer >= 28000) sessionResults.rank = '🌌 龍神集結';
        else if (averageStrengthPerPlayer >= 24000) sessionResults.rank = '⚔️ 開運武家';
        else if (averageStrengthPerPlayer >= 18000) sessionResults.rank = '🌾 豊作安泰';
        else if (averageStrengthPerPlayer >= 12000) sessionResults.rank = '☁️ 平穏無事';
        else sessionResults.rank = '🍂 厄除祈願';

        // 🔍 各種フラグチェック
        let highLoveCount = 0;
        let allLowHealth = true;
        let hasMoneyOver80 = false;
        let hasMoneyUnder20 = false;
        let playerSharesList = [];

        let isEqualPoverty = true;
        let commonMoneyOnesDigit = null;

        sessionResults.individual.forEach((ind, idx) => {
            const moneyPct = ind.shares['money'].percentNum;
            const onesDigit = Math.floor(moneyPct) % 10; 

            // 「等しく貧しく」の判定
            if (moneyPct >= 20.0) {
                isEqualPoverty = false; 
            } else {
                if (idx === 0) {
                    commonMoneyOnesDigit = onesDigit; 
                } else if (onesDigit !== commonMoneyOnesDigit) {
                    isEqualPoverty = false; 
                }
            }

            FORTUNE_CATEGORIES.forEach(cat => {
                // 1. 神の黄金比率
                if (ind.shares[cat.id].percentStr === '25.0') sessionResults.earnedTrophies.push('perfect_balance');
                // 2. 極振りのハバネロ
                if (ind.shares[cat.id].percentNum > 45.0) sessionResults.earnedTrophies.push('extreme_bias');
                // 3. カカオ100%
                if (cat.id === 'love' && ind.shares[cat.id].percentNum < 5.0) sessionResults.earnedTrophies.push('bitter_cacao');
                // 4. 愛に生きる者
                if (cat.id === 'love' && ind.shares[cat.id].percentNum >= 70.0) sessionResults.earnedTrophies.push('all_in_love');

                if (cat.id === 'money') {
                    if (ind.shares[cat.id].percentNum > 80.0) hasMoneyOver80 = true;
                    if (ind.shares[cat.id].percentNum < 20.0) hasMoneyUnder20 = true;
                }

                if (cat.id === 'love' && ind.shares[cat.id].percentNum >= 40.0) highLoveCount++;
                if (cat.id === 'health' && ind.shares[cat.id].percentNum >= 20.0) allLowHealth = false;
            });

            const personalShare = (ind.playerTotalRaw / sessionResults.totalRawPoints) * 100;
            playerSharesList.push(personalShare);
        });

        // 5. 運気財閥集団 / 6. 無欲の聖人
        if (sessionResults.totalRawPoints > players.length * 26000) sessionResults.earnedTrophies.push('fortune_monarch');
        if (sessionResults.totalRawPoints < players.length * 14000) sessionResults.earnedTrophies.push('pure_heart');

        // 7. 相思相愛の二人
        if (highLoveCount >= 2) sessionResults.earnedTrophies.push('double_romance');

        // 8. 不健康のドミノ
        if (allLowHealth && players.length >= 2) sessionResults.earnedTrophies.push('unhealthy_domino');

        // 9. 大富豪の集い
        if (sessionResults.groupShares['money'].percentNum >= 35.0) sessionResults.earnedTrophies.push('millionaire_club');

        // 10. 富の二極化
        if (hasMoneyOver80 && hasMoneyUnder20) sessionResults.earnedTrophies.push('wealth_gap');

        // 11. 等しく貧しく
        if (players.length >= 2 && isEqualPoverty) sessionResults.earnedTrophies.push('equal_poverty');

        // 12. 孤高の天才 / 13. 阿吽の呼吸
        if (playerSharesList.length >= 2) {
            playerSharesList.sort((a, b) => b - a);
            if (playerSharesList[0] - playerSharesList[1] >= 20.0) {
                sessionResults.earnedTrophies.push('lone_genius');
            }
            if (players.length === 2 && (playerSharesList[0] - playerSharesList[1] <= 5.0)) {
                sessionResults.earnedTrophies.push('perfect_duo');
            }
        }

        // 重複を除去して永続化保存
        sessionResults.earnedTrophies = [...new Set(sessionResults.earnedTrophies)];
        sessionResults.earnedTrophies.forEach(id => saveUnlockedTrophy(id));
        updateHeaderTrophyCount();
    }

    // 🍩 円グラフ共通描画システム（4固定項目用：黒文字＋白シャドウ仕様）
    function drawPieChartCore(canvasId, sharesData, centerLabel) {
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

        // 円弧スライス描画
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

        // テキスト表示（黒フォント＆白のフチぼかし効果）
        currentAngle = -Math.PI / 2;
        FORTUNE_CATEGORIES.forEach(cat => {
            const shareObj = sharesData[cat.id];
            const sliceAngle = Math.PI * 2 * (shareObj.percentNum / 100);
            
            const middleAngle = currentAngle + sliceAngle / 2;
            const textDistance = radius * 0.68;
            const textX = centerX + Math.cos(middleAngle) * textDistance;
            const textY = centerY + Math.sin(middleAngle) * textDistance;

            if (shareObj.percentNum > 4) {
                ctx.save();
                ctx.fillStyle = '#2b2b2b'; 
                ctx.shadowColor = '#ffffff';
                ctx.shadowBlur = 5;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                const shortName = cat.name.replace(/^[^\s]+\s/, ''); 
                ctx.font = 'bold 11px sans-serif';
                ctx.fillText(shortName, textX, textY - 6);
                
                ctx.font = 'bold 10px sans-serif';
                ctx.fillText(`${shareObj.percentNum.toFixed(1)}%`, textX, textY + 7);
                ctx.restore();
            }
            currentAngle += sliceAngle;
        });

        // ドーナツ中央の白抜き円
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

    // 🍩 可変円グラフ（メンバー数依存：黒文字＋白シャドウ仕様）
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

        currentAngle = -Math.PI / 2;
        dataset.forEach(item => {
            const sliceAngle = Math.PI * 2 * (item.value / 100);
            const middleAngle = currentAngle + sliceAngle / 2;
            const textDistance = radius * 0.68;
            const textX = centerX + Math.cos(middleAngle) * textDistance;
            const textY = centerY + Math.sin(middleAngle) * textDistance;

            if (item.value > 4) {
                ctx.save();
                ctx.fillStyle = '#2b2b2b'; 
                ctx.shadowColor = '#ffffff';
                ctx.shadowBlur = 5;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                ctx.font = 'bold 11px sans-serif';
                ctx.fillText(item.label, textX, textY - 6);
                
                ctx.font = 'bold 10px sans-serif';
                ctx.fillText(`${item.value.toFixed(1)}%`, textX, textY + 7);
                ctx.restore();
            }
            currentAngle += sliceAngle;
        });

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

    // グループ総合運勢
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

    // 詳細スコア・答え合わせ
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

    // 獲得称号図鑑モーダル制御
    btnViewTrophy.addEventListener('click', () => {
        const unlocked = getUnlockedTrophies();
        labelUnlockedCount.textContent = unlocked.length;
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