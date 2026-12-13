
/*----------------------------------------
   MOBILE NAVIGATION
----------------------------------------*/

const menuToggle = document.getElementById("menu-toggle");
const mainNavigation = document.getElementById("main-navigation");


if (menuToggle && mainNavigation) {

    // Open and close mobile navigation
    menuToggle.addEventListener("click", () => {

        const isOpen = mainNavigation.classList.toggle("is-open");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

    });


    // Close navigation after selecting a link
    const navigationLinks = mainNavigation.querySelectorAll("a");

    navigationLinks.forEach(link => {

        link.addEventListener("click", () => {

            mainNavigation.classList.remove("is-open");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.setAttribute(
                "aria-label",
                "Open navigation menu"
            );

        });

    });


    // Close navigation using Escape key
    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            mainNavigation.classList.remove("is-open");

            menuToggle.setAttribute("aria-expanded", "false");

            menuToggle.setAttribute(
                "aria-label",
                "Open navigation menu"
            );

        }

    });

}

/* ------------------------------------
   THE VAULT — DAILY REWARD LIMIT & GAMES
---------------------------------------*/

document.addEventListener("DOMContentLoaded", () => {
    const playArea = document.getElementById("vaultPlayArea");
    const gameContent = document.getElementById("vaultGameContent");
    const closeVaultBtn = document.getElementById("closeVaultBtn");

    const STORAGE_KEY = "dedes_vault_daily_reward";
    const todayKey = () => new Date().toISOString().split("T")[0];

    // Check if the guest already claimed a reward today
    function getTodaysReward() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (saved && saved.date === todayKey()) {
                return saved;
            }
        } catch (e) {
            return null;
        }
        return null;
    }

    // Save today's reward and return HTML voucher
    function claimReward(label, code) {
        const existing = getTodaysReward();
        const reward = existing || { date: todayKey(), label, code };

        if (!existing) {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(reward));
            } catch (e) {}
        }

        return `
            <div class="vault-voucher">
                <p>${existing ? "You already unlocked today's Vault perk:" : "Congratulations! You unlocked:"} <strong>${reward.label}</strong></p>
                <span class="reward-code">CODE: ${reward.code}</span>
                <small>Valid today on dine-in or direct orders • 1 per table • Come back tomorrow to play again</small>
            </div>
        `;
    }

    function openGame(type) {
        if (!playArea || !gameContent) return;
        playArea.hidden = false;
        playArea.scrollIntoView({ behavior: "smooth", block: "center" });

        // If already claimed today, show active voucher right away
        const claimed = getTodaysReward();
        if (claimed) {
            gameContent.innerHTML = `
                <div class="game-box">
                    <h3>Today's Vault Reward Active</h3>
                    <p>You've already claimed your daily Vault reward. Show this code to your server or apply it at checkout!</p>
                    ${claimReward(claimed.label, claimed.code)}
                </div>
            `;
            return;
        }

        if (type === "spin") renderSpinGame();
        if (type === "trivia") renderTriviaGame();
        if (type === "scratch") renderScratchGame();
        if (type === "memory") renderMemoryGame();
    }

    document.querySelectorAll("[data-game]").forEach(btn => {
        btn.addEventListener("click", () => openGame(btn.dataset.game));
    });

    if (closeVaultBtn) {
        closeVaultBtn.addEventListener("click", () => {
            playArea.hidden = true;
            gameContent.innerHTML = "";
        });
    }

    // Game 1: Spin & Win
    function renderSpinGame() {
        const prizes = [
            { label: "10% Off Your Order", code: "DEDE10" },
            { label: "Complimentary Urban Mocktail", code: "SIPDEDE" },
            { label: "Free Dessert With Any Main", code: "SWEETDEDE" },
            { label: "15% Off Group Table (4+)", code: "TABLE15" }
        ];

        gameContent.innerHTML = `
            <div class="game-box">
                <h3>Spin & Win</h3>
                <p>Tap below to spin Dede's prize wheel and claim your daily table perk.</p>
                <div style="margin: 24px 0;">
                    <button class="btn btn-primary" id="spinTrigger">Spin the Wheel</button>
                </div>
                <div id="spinResult"></div>
            </div>
        `;

        document.getElementById("spinTrigger").addEventListener("click", (e) => {
            e.target.disabled = true;
            e.target.textContent = "Spinning...";
            setTimeout(() => {
                const win = prizes[Math.floor(Math.random() * prizes.length)];
                document.getElementById("spinResult").innerHTML = claimReward(win.label, win.code);
                e.target.textContent = "Daily Reward Claimed";
            }, 900);
        });
    }

    // Game 2: Foodie Trivia
    function renderTriviaGame() {
        gameContent.innerHTML = `
            <div class="game-box">
                <h3>Foodie Trivia</h3>
                <p>Which spice is known as "red gold" and prized for its aroma and vibrant hue?</p>
                <div class="trivia-options">
                    <button class="trivia-btn" data-correct="false">Smoked Paprika</button>
                    <button class="trivia-btn" data-correct="true">Saffron</button>
                    <button class="trivia-btn" data-correct="false">Turmeric</button>
                </div>
                <div id="triviaResult" style="margin-top: 18px;"></div>
            </div>
        `;

        gameContent.querySelectorAll(".trivia-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const res = document.getElementById("triviaResult");
                if (btn.dataset.correct === "true") {
                    res.innerHTML = claimReward("10% Off Chef's Specials", "CHEFIQ10");
                } else {
                    res.innerHTML = `<p>Close! The answer is <strong>Saffron</strong>. Give it another shot!</p>`;
                }
            });
        });
    }

    // Game 3: Scratch & Win
    function renderScratchGame() {
        gameContent.innerHTML = `
            <div class="game-box">
                <h3>Scratch & Win</h3>
                <p>Tap the gold foil card below to reveal your hidden bistro perk.</p>
                <div class="scratch-pad" id="scratchCard">TAP TO REVEAL YOUR PERK</div>
            </div>
        `;

        const card = document.getElementById("scratchCard");
        card.addEventListener("click", () => {
            card.classList.add("revealed");
            card.innerHTML = claimReward("Free Starter With Any Two Mains", "VAULTSTARTER");
        }, { once: true });
    }

    // Game 4: Match the Meal
    function renderMemoryGame() {
        const items = ["Steak", "Pasta", "Grill", "Spice", "Steak", "Pasta", "Grill", "Spice"]
            .sort(() => Math.random() - 0.5);

        let flipped = [];
        let matched = 0;

        gameContent.innerHTML = `
            <div class="game-box">
                <h3>Match the Meal</h3>
                <p>Match all 4 signature pairs to unlock your daily reward.</p>
                <div class="memory-grid" id="memoryGrid">
                    ${items.map((item, idx) => `<button class="memory-tile" data-val="${item}" data-idx="${idx}">?</button>`).join("")}
                </div>
                <div id="memoryResult" style="margin-top: 18px;"></div>
            </div>
        `;

        gameContent.querySelectorAll(".memory-tile").forEach(tile => {
            tile.addEventListener("click", () => {
                if (flipped.length === 2 || tile.classList.contains("flipped") || tile.classList.contains("matched")) return;

                tile.classList.add("flipped");
                tile.textContent = tile.dataset.val;
                flipped.push(tile);

                if (flipped.length === 2) {
                    const [a, b] = flipped;
                    if (a.dataset.val === b.dataset.val) {
                        a.classList.add("matched");
                        b.classList.add("matched");
                        flipped = [];
                        matched += 2;
                        if (matched === items.length) {
                            document.getElementById("memoryResult").innerHTML = claimReward("15% Off Your Table Bill", "MEMORY15");
                        }
                    } else {
                        setTimeout(() => {
                            a.classList.remove("flipped");
                            b.classList.remove("flipped");
                            a.textContent = "?";
                            b.textContent = "?";
                            flipped = [];
                        }, 650);
                    }
                }
            });
        });
    }
});

    // Dynamic Copyright Year
    const yearEl = document.getElementById("copyright-year");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

