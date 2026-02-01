document.addEventListener('DOMContentLoaded', () => {
    // Fix for mobile viewport height issues
    const setVH = () => {
        let vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    };
    setVH();
    window.addEventListener('resize', setVH);

    // Game State
    let balance = parseInt(localStorage.getItem('hamster_balance')) || 0;
    let energy = parseInt(localStorage.getItem('hamster_energy')) || 1000;
    const maxEnergy = 1000;

    // Elements
    const balanceDisplay = document.getElementById('balance-display');
    const energyText = document.getElementById('energy-text');
    const energyBarFill = document.getElementById('energy-bar-fill');
    const tapButton = document.getElementById('tap-button');
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.view');
    const splashScreen = document.getElementById('splash-screen');

    // Splash Screen Timeout
    setTimeout(() => {
        splashScreen.style.opacity = '0';
        setTimeout(() => {
            splashScreen.style.visibility = 'hidden';
        }, 500);
    }, 2500); // 2.5 seconds splash

    // Initialize UI
    const updateUI = () => {
        balanceDisplay.textContent = balance.toLocaleString();
        energyText.textContent = `${energy} / ${maxEnergy}`;
        const energyPercent = (energy / maxEnergy) * 100;
        energyBarFill.style.width = `${energyPercent}%`;
    };

    updateUI();

    // Tap Handling
    const handleTap = (e) => {
        if (energy <= 0) return;

        // Update State
        balance += 1;
        energy -= 1;

        // Save State
        localStorage.setItem('hamster_balance', balance);
        localStorage.setItem('hamster_energy', energy);

        updateUI();

        // 3D Tilt Effect
        const rect = tapButton.getBoundingClientRect();
        const x = (e.clientX || e.touches[0].clientX) - rect.left;
        const y = (e.clientY || e.touches[0].clientY) - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;

        tapButton.style.transform = `scale(0.95) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

        setTimeout(() => {
            tapButton.style.transform = 'scale(1) rotateX(0) rotateY(0)';
        }, 100);

        // Visual Feedback (Floating +1)
        createFloatingText(e);

        // Haptic feedback simulation
        if (window.navigator.vibrate) {
            window.navigator.vibrate(10);
        }
    };

    const createFloatingText = (e) => {
        const plusOne = document.createElement('div');
        plusOne.className = 'floating-plus';
        plusOne.textContent = '+1';

        // Position relative to click/touch
        let x, y;
        if (e.touches) {
            x = e.touches[0].clientX;
            y = e.touches[0].clientY;
        } else {
            x = e.clientX;
            y = e.clientY;
        }

        plusOne.style.left = `${x - 20}px`;
        plusOne.style.top = `${y - 40}px`;

        document.body.appendChild(plusOne);

        // Remove after animation
        setTimeout(() => {
            plusOne.remove();
        }, 800);
    };

    // Navigation Logic
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const viewId = item.getAttribute('data-view');

            if (item.classList.contains('active')) return;

            // Update Navigation UI
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Update View Visibility
            views.forEach(view => {
                view.classList.remove('active');
                if (view.id === `${viewId}-view`) {
                    view.classList.add('active');
                }
            });

            // Haptic feedback
            if (window.navigator.vibrate) {
                window.navigator.vibrate(5);
            }
        });
    });

    const dailyRewardBtn = document.getElementById('daily-reward-btn');
    const rewardModal = document.getElementById('reward-modal');
    const closeModal = document.querySelector('.close-modal');
    const dayCards = document.querySelectorAll('.day-card');

    // Reward claiming state (simplified for demo)
    let currentDayIndex = 3; // Index 3 is Day 4

    const updateDayCardsUI = () => {
        dayCards.forEach((card, index) => {
            card.classList.remove('claimed', 'current', 'locked');

            // Remove checkmarks and locks first
            const existingIcon = card.querySelector('.check-mark, .lock-icon');
            if (existingIcon && !card.classList.contains('big-reward')) {
                existingIcon.remove();
            }

            if (index < currentDayIndex) {
                card.classList.add('claimed');
                if (!card.querySelector('.check-mark')) {
                    const check = document.createElement('div');
                    check.className = 'check-mark';
                    check.textContent = '✔';
                    card.appendChild(check);
                }
            } else if (index === currentDayIndex) {
                card.classList.add('current');
            } else {
                card.classList.add('locked');
                if (!card.querySelector('.lock-icon')) {
                    const lock = document.createElement('div');
                    lock.className = 'lock-icon';
                    lock.textContent = '🔒';
                    card.appendChild(lock);
                }
            }
        });
    };

    if (dailyRewardBtn && rewardModal && closeModal) {
        dailyRewardBtn.addEventListener('click', () => {
            updateDayCardsUI();
            rewardModal.classList.add('active');
            if (window.navigator.vibrate) window.navigator.vibrate(15);
        });

        closeModal.addEventListener('click', () => {
            rewardModal.classList.remove('active');
        });

        // Claim logic
        dayCards.forEach((card, index) => {
            card.addEventListener('click', () => {
                if (index === currentDayIndex) {
                    // Claim animation
                    card.classList.add('claimed');
                    card.classList.remove('current');

                    const reward = card.querySelector('.reward-amount')?.textContent || "Bonus";
                    alert(`Claimed ${reward}!`);

                    // In a real app, you'd add this to the balance
                    if (reward.includes('x')) {
                        const amount = parseInt(reward.replace('x', '').replace(',', ''));
                        balance += amount;
                        localStorage.setItem('hamster_balance', balance);
                        updateUI();
                    }

                    currentDayIndex++;
                    updateDayCardsUI();

                    if (window.navigator.vibrate) window.navigator.vibrate([20, 10, 20]);
                } else if (index < currentDayIndex) {
                    alert("Already claimed!");
                } else {
                    alert("Come back tomorrow!");
                }
            });
        });

        // Close on outside click
        window.addEventListener('click', (e) => {
            if (e.target === rewardModal) {
                rewardModal.classList.remove('active');
            }
        });
    }

    // Prevent zoom/scrolling on mobile taps
    tapButton.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleTap(e);
    });

    // Energy Regeneration logic
    setInterval(() => {
        if (energy < maxEnergy) {
            energy = Math.min(maxEnergy, energy + 1);
            localStorage.setItem('hamster_energy', energy);
            updateUI();
        }
    }, 1000); // Regenerate 1 energy per second
});
