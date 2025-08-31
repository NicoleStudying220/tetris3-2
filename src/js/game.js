// import CONFIG from './config.js';
// import BootScene from './scenes/BootScene.js';
// import GameScene from './scenes/GameScene.js';



// 游戏配置
const gameConfig = {
    type: Phaser.AUTO,
    ...CONFIG.GAME,
    scene: [BootScene, GameScene],
    scale: {
        mode: Phaser.Scale.FIT,
        parent: 'game-container',
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 1000,
        height: 1000
    },
    backgroundColor: '#2d2d2d'
};

// 创建游戏实例
class Game extends Phaser.Game {
    constructor() {
        super(gameConfig);
    }
}

// 当页面加载完成后启动游戏
window.addEventListener('load', () => {
    const game = new Game();
    
    // 添加响应式支持
    window.addEventListener('resize', () => {
        game.scale.refresh();
    });

    // 添加触摸控制支持
    if ('ontouchstart' in window) {
        setupTouchControls(game);
    }
});

// 设置触摸控制
function setupTouchControls(game) {
    let touchStartX = 0;
    let touchStartY = 0;
    const minSwipeDistance = 30; // 最小滑动距离

    // 触摸开始
    game.canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    });

    // 触摸结束
    game.canvas.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        
        // 判断滑动方向
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // 水平滑动
            if (Math.abs(deltaX) > minSwipeDistance) {
                const key = deltaX > 0 ? 'ArrowRight' : 'ArrowLeft';
                simulateKeyPress(key);
            }
        } else {
            // 垂直滑动
            if (Math.abs(deltaY) > minSwipeDistance) {
                if (deltaY > 0) {
                    simulateKeyPress('ArrowDown');
                } else {
                    // 向上滑动旋转方块
                    simulateKeyPress('ArrowUp');
                }
            }
        }
    });

    // 双击处理（快速下落）
    let lastTap = 0;
    game.canvas.addEventListener('touchend', (e) => {
        const currentTime = new Date().getTime();
        const tapLength = currentTime - lastTap;
        if (tapLength < 500 && tapLength > 0) {
            // 双击触发快速下落
            simulateKeyPress('Space');
            e.preventDefault();
        }
        lastTap = currentTime;
    });
}

// 模拟键盘按键
function simulateKeyPress(keyCode) {
    const event = new KeyboardEvent('keydown', {
        code: keyCode,
        bubbles: true
    });
    document.dispatchEvent(event);
}

// 导出游戏实例
// export default Game;


