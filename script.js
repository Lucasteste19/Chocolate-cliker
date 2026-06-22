const moneyDisplay = document.getElementById('money');
const chocoBtn = document.getElementById('chocoBtn');
const upgradesDPSDiv = document.getElementById('upgradesDPS');
const upgradesClickDiv = document.getElementById('upgradesClick');
const clickSound = document.getElementById('clickSound');
const dpsDisplay = document.getElementById('dps');
const clickPowerDisplay = document.getElementById('clickPowerDisplay');
const keyInput = document.getElementById('keyInput');
const checkKeyBtn = document.getElementById('checkKeyBtn');
const keyStatus = document.getElementById('keyStatus');
const keySection = document.getElementById('keySection');
const achievementsList = document.getElementById('achievementsList');
const resetBtn = document.getElementById('resetBtn');
const floatingTextContainer = document.getElementById('floatingTextContainer');
const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFileInput = document.getElementById('importFileInput');
const achievementSound = document.getElementById('achievementSound');
const specialEventSound = document.getElementById('specialEventSound');

clickSound.volume = 0.4;
achievementSound.volume = 0.4;
specialEventSound.volume = 0.5;

let money = 0;
let totalDPS = 0;
let clickPower = 1;
let clickCount = 0;
let gameUnlocked = false;
let unlockedAchievements = new Set();

const upgradesDPS = [
  "Fazenda de Cacau", "Fábrica de Bombons", "Chocolataria Artesanal",
  "Usina de Chocolate", "Laboratório de Sabores", "Rede de Distribuição",
  "Mega Chocolataria", "Banco do Chocolate", "Tanques de Chocolate"
];

const upgradesDPSDesc = [
  "Produz cacau fresco para suas delícias",
  "Fabrica bombons com eficiência",
  "Chocolataria artesanal de alta qualidade",
  "Grande usina para produção em massa",
  "Inova com novos sabores exclusivos",
  "Distribui chocolate pelo país inteiro",
  "Mega chocolateria com produção industrial",
  "Banco que investe no seu chocolate (rendimento passivo)",
  "Tanques militares para defender seu chocolate"
];

const upgradesClick = [
  "Dedo Mágico", "Luvas de Chef", "Colher de Ouro", "Dedos Velozes",
  "Varinha de Chocolate", "Poder do Chef", "Pestana de Ouro",
  "Mãos Rápidas", "Toque de Mestre"
];

const upgradesClickDesc = [
  "Seu dedo clicador fica mais poderoso",
  "Luvas que aumentam a força do clique",
  "Colher especial que dá mais sabor",
  "Clique mais rápido e eficiente",
  "Varinha para toque doce",
  "Habilidade de chef para cliques",
  "Descanso que aumenta foco",
  "Mãos ágeis para mais cliques",
  "Toque final perfeito do mestre"
];

// Atualizamos a lógica de preços e rendimentos para maior coerência:
const upgradeDataDPS = upgradesDPS.map((name, i) => ({
  name,
  amount: 0,
  basePrice: Math.round(150 * Math.pow(1.3, i)),  // preços sobem mais rápido
  dps: parseFloat((1 * Math.pow(1.4, i)).toFixed(2)),  // produção mais forte
  description: upgradesDPSDesc[i]
}));

const upgradeDataClick = upgradesClick.map((name, i) => ({
  name,
  amount: 0,
  basePrice: Math.round(100 * Math.pow(1.25, i)),  // preços razoáveis
  power: parseFloat((0.3 * Math.pow(1.3, i)).toFixed(2)),  // clique mais forte
  description: upgradesClickDesc[i]
}));

// Clique no chocolate
chocoBtn.addEventListener('click', () => {
  if (!gameUnlocked) return;
  money += clickPower;
  clickCount++;
  showFloatingText(`+R$ ${clickPower.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  try { clickSound.currentTime = 0; clickSound.play(); } catch {}
  updateDisplay();
});

// Animação botão chocolate
chocoBtn.addEventListener('mousedown', () => {
  chocoBtn.style.transform = 'scale(0.9)';
});
chocoBtn.addEventListener('mouseup', () => {
  chocoBtn.style.transform = 'scale(1)';
});

// Produção automática
setInterval(() => {
  if (gameUnlocked) {
    money += totalDPS;
    updateDisplay();
  }
}, 1000);

// Eventos aleatórios especiais
function triggerSpecialEvent() {
  if (!gameUnlocked) return;
  const eventChance = 0.02; // 2% a cada segundo
  if (Math.random() < eventChance) {
    const bonus = (Math.random() * 100 + 50).toFixed(2); // entre R$50 e R$150
    money += parseFloat(bonus);
    showFloatingText(`Evento especial! +R$ ${bonus}`, true);
    try { specialEventSound.currentTime = 0; specialEventSound.play(); } catch {}
    updateDisplay();
  }
}
setInterval(triggerSpecialEvent, 1000);

function updateDisplay() {
  moneyDisplay.textContent = `R$ ${money.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  dpsDisplay.textContent = `(${totalDPS.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} R$/s)`;
  clickPowerDisplay.textContent = `(Clique vale R$ ${clickPower.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`;

  // Upgrades DPS
  upgradesDPSDiv.innerHTML = '';
  upgradeDataDPS.forEach((upgrade, i) => {
    const price = Math.round(upgrade.basePrice * Math.pow(1.3, upgrade.amount));
    const priceFormatted = price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const btn = document.createElement('button');
    btn.className = 'upgrade';
    btn.disabled = money < price || !gameUnlocked;
    btn.textContent = `Comprar ${upgrade.name} (${upgrade.amount}) - R$ ${priceFormatted} (+${upgrade.dps.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} R$/s)`;
    btn.title = upgrade.description;
    btn.addEventListener('click', () => {
      if (money >= price) {
        money -= price;
        upgrade.amount++;
        totalDPS += upgrade.dps;
        updateDisplay();
      }
    });
    upgradesDPSDiv.appendChild(btn);
  });

  // Upgrades Click
  upgradesClickDiv.innerHTML = '';
  upgradeDataClick.forEach((upgrade, i) => {
    const price = Math.round(upgrade.basePrice * Math.pow(1.25, upgrade.amount));
    const priceFormatted = price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const btn = document.createElement('button');
    btn.className = 'upgrade';
    btn.disabled = money < price || !gameUnlocked;
    btn.textContent = `Comprar ${upgrade.name} (${upgrade.amount}) - R$ ${priceFormatted} (+${upgrade.power.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} R$ por clique)`;
    btn.title = upgrade.description;
    btn.addEventListener('click', () => {
      if (money >= price) {
        money -= price;
        upgrade.amount++;
        clickPower += upgrade.power;
        updateDisplay();
      }
    });
    upgradesClickDiv.appendChild(btn);
  });

  checkAchievements();
}

function showFloatingText(text, special = false) {
  const span = document.createElement('span');
  span.textContent = text;
  span.className = 'floating-text';
  span.style.left = `${50 + Math.random() * 20 - 10}%`;
  span.style.top = '60%';
  if (special) {
    span.style.color = '#ffd700'; // dourado para evento especial
    span.style.textShadow = '0 0 10px #ffd700';
  }
  floatingTextContainer.appendChild(span);
  setTimeout(() => {
    span.remove();
  }, 1500);
}

function unlockAchievement(name, description) {
  if (unlockedAchievements.has(name)) return;
  unlockedAchievements.add(name);
  const li = document.createElement('li');
  li.textContent = `🏆 ${name}: ${description}`;
  achievementsList.appendChild(li);
  playAchievementSound();
  showAchievementNotification(name);
}

function playAchievementSound() {
  try {
    achievementSound.currentTime = 0;
    achievementSound.play();
  } catch {}
}

function showAchievementNotification(name) {
  const notif = document.createElement('div');
  notif.textContent = `🏆 Conquista desbloqueada: ${name}`;
  notif.style.position = 'fixed';
  notif.style.top = '10px';
  notif.style.right = '10px';
  notif.style.backgroundColor = '#7d4545';
  notif.style.color = '#fff9f2';
  notif.style.padding = '10px 20px';
  notif.style.borderRadius = '8px';
  notif.style.boxShadow = '0 0 10px rgba(0,0,0,0.5)';
  notif.style.zIndex = '1000';
  notif.style.fontWeight = 'bold';
  document.body.appendChild(notif);
  setTimeout(() => {
    notif.remove();
  }, 3500);
}

function checkAchievements() {
  if (money >= 1) unlockAchievement("🍪 É o Começo", "Venda seu primeiro chocolate");
  if (money >= 100) unlockAchievement("💵 Primeiros Lucros", "Acumule R$ 100");
  if (money >= 1000000) unlockAchievement("💰 Milionário", "Acumule R$ 1.000.000");
  if (clickCount >= 100) unlockAchievement("⏱ Viciado no clique", "Clique 100 vezes");
  if (upgradeDataDPS.some(u => u.amount > 0)) unlockAchievement("🏭 Início da Produção", "Compre o 1º upgrade de produção");
  if (upgradeDataClick.some(u => u.amount > 0)) unlockAchievement("💪 Clique Poderoso", "Compre o 1º upgrade de clique");
}

// Sistema de chave de desbloqueio
function validateKey(key) {
  const validKeys = ["x8&Z!pN7qL", "j4@Mv#L93k", "1049ab90-6b0b-4f39-8254-5e4baed04e67"];
  return validKeys.includes(key.trim());
}

checkKeyBtn.addEventListener('click', () => {
  const key = keyInput.value;
  if (validateKey(key)) {
    keyStatus.textContent = 'Chave válida! Jogo desbloqueado.';
    gameUnlocked = true;
    keySection.style.display = 'none';
    updateDisplay();
    saveGame();
  } else {
    keyStatus.textContent = 'Chave inválida! Tente novamente.';
  }
});

// Salvamento e carregamento do jogo
function saveGame() {
  localStorage.setItem('choco_money', money);
  localStorage.setItem('choco_upgradesDPS', JSON.stringify(upgradeDataDPS.map(u => u.amount)));
  localStorage.setItem('choco_upgradesClick', JSON.stringify(upgradeDataClick.map(u => u.amount)));
  localStorage.setItem('choco_dps', totalDPS);
  localStorage.setItem('choco_clickPower', clickPower);
  localStorage.setItem('choco_clickCount', clickCount);
  localStorage.setItem('choco_gameUnlocked', JSON.stringify(gameUnlocked));
  localStorage.setItem('choco_achievements', JSON.stringify([...unlockedAchievements]));
}

function loadGame() {
  const savedMoney = parseFloat(localStorage.getItem('choco_money'));
  const savedDPSAmounts = JSON.parse(localStorage.getItem('choco_upgradesDPS') || "[]");
  const savedClickAmounts = JSON.parse(localStorage.getItem('choco_upgradesClick') || "[]");
  const savedDPS = parseFloat(localStorage.getItem('choco_dps'));
  const savedClickPower = parseFloat(localStorage.getItem('choco_clickPower'));
  const savedClickCount = parseInt(localStorage.getItem('choco_clickCount'));
  const savedUnlocked = JSON.parse(localStorage.getItem('choco_gameUnlocked'));
  const savedAchievements = JSON.parse(localStorage.getItem('choco_achievements') || "[]");

  if (!isNaN(savedMoney)) money = savedMoney;
  if (!isNaN(savedClickCount)) clickCount = savedClickCount;
  if (Array.isArray(savedDPSAmounts)) savedDPSAmounts.forEach((amt, i) => upgradeDataDPS[i].amount = amt);
  if (Array.isArray(savedClickAmounts)) savedClickAmounts.forEach((amt, i) => upgradeDataClick[i].amount = amt);
  if (!isNaN(savedDPS)) totalDPS = savedDPS;
  if (!isNaN(savedClickPower)) clickPower = savedClickPower;
  if (savedUnlocked === true) {
    gameUnlocked = true;
    keySection.style.display = 'none';
  }

  const achievementDescriptions = {
    "🍪 É o Começo": "Venda seu primeiro chocolate",
    "💵 Primeiros Lucros": "Acumule R$ 100",
    "💰 Milionário": "Acumule R$ 1.000.000",
    "⏱ Viciado no clique": "Clique 100 vezes",
    "🏭 Início da Produção": "Compre o 1º upgrade de produção",
    "💪 Clique Poderoso": "Compre o 1º upgrade de clique"
  };

  savedAchievements.forEach(name => {
    if (!unlockedAchievements.has(name)) {
      unlockedAchievements.add(name);
      const li = document.createElement('li');
      li.textContent = `🏆 ${name}: ${achievementDescriptions[name] || ""}`;
      achievementsList.appendChild(li);
    }
  });

  updateDisplay();
}

// Exportar progresso em JSON
exportBtn.addEventListener('click', () => {
  const saveData = {
    money,
    upgradesDPS: upgradeDataDPS.map(u => u.amount),
    upgradesClick: upgradeDataClick.map(u => u.amount),
    totalDPS,
    clickPower,
    clickCount,
    gameUnlocked,
    unlockedAchievements: [...unlockedAchievements]
  };
  const dataStr = JSON.stringify(saveData, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'chocolate_clicker_save.json';
  a.click();
  URL.revokeObjectURL(url);
});

// Importar progresso a partir de arquivo JSON
importBtn.addEventListener('click', () => {
  importFileInput.click();
});

importFileInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (data.money !== undefined) money = data.money;
      if (Array.isArray(data.upgradesDPS)) data.upgradesDPS.forEach((amt, i) => upgradeDataDPS[i].amount = amt);
      if (Array.isArray(data.upgradesClick)) data.upgradesClick.forEach((amt, i) => upgradeDataClick[i].amount = amt);
      if (data.totalDPS !== undefined) totalDPS = data.totalDPS;
      if (data.clickPower !== undefined) clickPower = data.clickPower;
      if (data.clickCount !== undefined) clickCount = data.clickCount;
      if (data.gameUnlocked !== undefined) {
        gameUnlocked = data.gameUnlocked;
        if (gameUnlocked) keySection.style.display = 'none';
      }
      if (Array.isArray(data.unlockedAchievements)) {
        unlockedAchievements = new Set(data.unlockedAchievements);
        achievementsList.innerHTML = '';
        const achievementDescriptions = {
          "🍪 É o Começo": "Venda seu primeiro chocolate",
          "💵 Primeiros Lucros": "Acumule R$ 100",
          "💰 Milionário": "Acumule R$ 1.000.000",
          "⏱ Viciado no clique": "Clique 100 vezes",
          "🏭 Início da Produção": "Compre o 1º upgrade de produção",
          "💪 Clique Poderoso": "Compre o 1º upgrade de clique"
        };
        unlockedAchievements.forEach(name => {
          const li = document.createElement('li');
          li.textContent = `🏆 ${name}: ${achievementDescriptions[name] || ""}`;
          achievementsList.appendChild(li);
        });
      }
      updateDisplay();
      alert("Progresso importado com sucesso!");
    } catch {
      alert("Arquivo inválido.");
    }
  };
  reader.readAsText(file);
});

// Resetar progresso
resetBtn.addEventListener('click', () => {
  if (confirm("Tem certeza que deseja resetar todo o progresso?")) {
    localStorage.clear();
    location.reload();
  }
});

// Salva o jogo automaticamente a cada 5 segundos
setInterval(saveGame, 5000);

loadGame();
updateDisplay();


// ===== VERSÃO 2.0 =====
let prestigePoints = parseInt(localStorage.getItem('choco_prestige') || '0');

const prestigeInfo = document.getElementById('prestigeInfo');
const prestigeBtn = document.getElementById('prestigeBtn');
const statsPanel = document.getElementById('statsPanel');

function updatePrestigeUI(){
 if(prestigeInfo){
   prestigeInfo.textContent = '🍪 Prestígio: ' + prestigePoints + ' (+ ' + (prestigePoints*5) + '% bônus)';
 }
 if(statsPanel){
   statsPanel.innerHTML =
   '📈 Cliques: '+clickCount+
   ' | 💰 Dinheiro: R$ '+money.toFixed(0)+
   ' | ⚙️ DPS: '+totalDPS.toFixed(2);
 }
}

const oldClick = chocoBtn.onclick;
chocoBtn.addEventListener('click',()=>{
 money += clickPower * (prestigePoints*0.05);
});

function doPrestige(){
 if(money < 1000000){
   alert('Necessário R$ 1.000.000 para Prestígio');
   return;
 }

 prestigePoints += Math.floor(Math.sqrt(money/1000000));

 money = 0;
 totalDPS = 0;
 clickPower = 1;

 upgradeDataDPS.forEach(u=>u.amount=0);
 upgradeDataClick.forEach(u=>u.amount=0);

 localStorage.setItem('choco_prestige', prestigePoints);

 updateDisplay();
 updatePrestigeUI();
 saveGame();

 alert('Prestígio realizado!');
}

if(prestigeBtn){
 prestigeBtn.addEventListener('click', doPrestige);
}

const oldCheckAchievements = checkAchievements;

checkAchievements = function(){

 oldCheckAchievements();

 if(money >= 10000000)
   unlockAchievement('👑 Rei do Chocolate','Acumule R$10 milhões');

 if(clickCount >= 1000)
   unlockAchievement('🖱 Mestre dos Cliques','Clique 1000 vezes');

 if(totalDPS >= 1000)
   unlockAchievement('🏭 Magnata Industrial','Alcance 1000 DPS');

 if(prestigePoints >= 1)
   unlockAchievement('🍪 Renascido','Faça seu primeiro Prestígio');

 updatePrestigeUI();
};

setInterval(updatePrestigeUI,1000);
updatePrestigeUI();
