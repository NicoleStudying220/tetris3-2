// import CONFIG from '../config.js';

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.board = [];
        this.currentBlock = null;
        this.nextBlock = null;
        this.blockPool = new Map();
        this.nextBlockSprites = [];
        // 道具相关属性
        this.bombCount = 10;         // 消除炸弹数量
        this.fillBlockCount = 10;    // 填补方块数量
        this.selectingRow = false;   // 是否正在选择要消除的行
        this.selectingFillPos = false;// 是否正在选择要填补的位置
        // 新添加的状态属性
        this.gameStarted = false;    // 游戏是否已开始
        this.menuUI = null;          // 菜单UI容器
    }

    init(data) {
        this.score = 0;
        this.level = data?.startLevel || 1;
        this.gameSpeed = CONFIG.SPEED?.initial || 1000 * Math.pow(CONFIG.SPEED?.speedUpRate || 0.9, this.level - 1);
        this.lastMoveTime = 0;
        this.isPaused = false;
        this.fluidSpeed = 1000;
        
        // 初始化游戏板
        this.board = Array.from({ length: CONFIG.BOARD?.rows || 20 }, () => 
            Array(CONFIG.BOARD?.cols || 10).fill(CONFIG.BLOCK_TYPES?.EMPTY || 0)
        );
        
        // 初始化道具数量（每关重置为10个）
        this.bombCount = 10;
        this.fillBlockCount = 10;
        this.gameStarted = false;
    }

    create() {
        // 初始化贴图配置 - 方便后期替换
        // 获取纹理 key 映射，不要覆盖 this.textures
        this.textureKeys = this.registry.get('textures');
        this.initTextureConfig();

        // 先创建开始菜单UI
        this.createMenuUI();
        
        // 预加载所有可能用到的纹理
        this.preloadAllTextures();
    }

    // 初始化贴图配置，方便后期替换
    // 只展示需要修改的部分，其他代码保持不变

// ...existing code...
initTextureKeys() {
  // 使用纹理 key 字符串而不是 this.textures.stone
  this.textureKeys = {
    shapes: {
      I: { default: 'stone' },
      O: { default: 'wood' },
      T: { default: 'gold' },
      L: { default: 'ice' },
      J: { default: 'ice' },
      S: { default: 'water' },
      Z: { default: 'lava' }
    },
    elements: {
      stone: { texture: 'stone', flow: false },
      water: { texture: 'water', flow: true, flowTexture: 'water_flow' },
      lava: { texture: 'lava', flow: true, flowTexture: 'lava_flow' },
      ice: { texture: 'ice', flow: false },
      wood: { texture: 'wood', flow: false },
      gold: { texture: 'gold', flow: false }
    }
  };
}


createBlock(x, y, type = 'stone', shape = null) {
  // 使用图片纹理创建方块
  const block = this.physics.add.sprite(x, y, this.textureConfig.elements[type].texture);
  
  // 设置方块大小
  block.displayWidth = BLOCK_SIZE;
  block.displayHeight = BLOCK_SIZE;
  
  // 存储方块类型信息
  block.type = type;
  block.shape = shape;
  
  // 如果是流动类型的方块，设置动画
  if (this.textureConfig.elements[type].flow) {
    block.flowing = true;
    this.setupFlowAnimation(block);
  }
  
  return block;
}

setupFlowAnimation(block) {
  // 设置流动动画
  const flowTexture = this.textureConfig.elements[block.type].flowTexture;
  
  // 创建简单的流动动画（切换纹理）
  block.anims.create({
    key: `${block.type}_flow`,
    frames: [
      { key: this.textureConfig.elements[block.type].texture },
      { key: flowTexture }
    ],
    frameRate: 5,
    repeat: -1,
    yoyo: true
  });
  
  block.play(`${block.type}_flow`);
}

// 在create()方法中添加：
create() {
  // 获取从BootScene传递的纹理配置
  this.textures = this.registry.get('textures');
  
  // 其他初始化代码...
  this.initTextureConfig();
  // ...
}


    // 预加载所有纹理（如果不存在则创建默认纹理）
    preloadAllTextures() {
        // 检查并创建方块形状纹理
        Object.values(this.shapeTextures).forEach(shape => {
            Object.values(shape).forEach(textureKey => {
                this.createDefaultTextureIfMissing(textureKey);
            });
        });
        
        // 检查并创建静态方块纹理
        Object.values(this.staticTextures).forEach(textureKey => {
            this.createDefaultTextureIfMissing(textureKey);
        });
        
        // 检查并创建国家旗帜纹理
        Object.values(this.countryFlags).forEach(textureKey => {
            this.createDefaultTextureIfMissing(textureKey, 30, 20);
        });
        
        // 检查并创建按钮纹理
        this.createDefaultTextureIfMissing('start_button', 200, 80);
    }

    // 如果纹理不存在则创建默认纹理
    createDefaultTextureIfMissing(textureKey, width = 32, height = 32) {
        if (!this.textures.exists(textureKey)) {
            const canvas = this.textures.createCanvas(textureKey, width, height);
            const ctx = canvas.getContext('2d');
            
            // 根据纹理类型设置不同的默认颜色
            let color = 0xAAAAAA; // 默认灰色
            if (textureKey.includes('stone')) color = 0x888888;
            else if (textureKey.includes('water')) color = 0x3498db;
            else if (textureKey.includes('lava')) color = 0xe74c3c;
            else if (textureKey.includes('soil')) color = 0x8b4513;
            else if (textureKey.includes('tree')) color = 0x27ae60;
            else if (textureKey.includes('leaf')) color = 0x2ecc71;
            else if (textureKey.includes('glass')) color = 0xadd8e6;
            else if (textureKey.includes('sand')) color = 0xf1c40f;
            else if (textureKey.includes('flag')) color = 0xffffff;
            else if (textureKey.includes('button')) color = 0x3498db;
            
            // 转换为RGB
            const r = (color >> 16) & 0xFF;
            const g = (color >> 8) & 0xFF;
            const b = color & 0xFF;
            
            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            ctx.fillRect(0, 0, width, height);
            
            // 为旗帜添加简单标记
            if (textureKey.includes('flag')) {
                ctx.fillStyle = '#333';
                ctx.fillRect(width * 0.3, 0, width * 0.4, height);
            }
            
            // 为按钮添加文字
            if (textureKey.includes('button')) {
                ctx.fillStyle = '#fff';
                ctx.font = '16px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('开始', width / 2, height / 2);
            }
        }
    }

    // 创建菜单UI
    createMenuUI() {
        // 创建容器存放所有菜单元素
        this.menuUI = this.add.container(
            this.sys.game.config.width / 2,
            this.sys.game.config.height / 2
        );
        
        // 背景半透明遮罩
        const bgMask = this.add.rectangle(
            0, 0, 
            this.sys.game.config.width, 
            this.sys.game.config.height, 
            0x000000, 0.7
        ).setOrigin(0.5, 0.5);
        this.menuUI.add(bgMask);
        
        // 标题 - 第一行
        const title1 = this.add.text(
            0, -200, 
            '元素喵俄罗斯方块', 
            { 
                fontSize: '48px', 
                fill: '#fff',
                fontWeight: 'bold',
                stroke: '#000',
                strokeThickness: 2
            }
        ).setOrigin(0.5, 0.5);
        this.menuUI.add(title1);
        
        // 副标题 - 第二行
        const title2 = this.add.text(
            0, -140, 
            '你能坚持到第几关', 
            { 
                fontSize: '24px', 
                fill: '#eee',
                stroke: '#000',
                strokeThickness: 1
            }
        ).setOrigin(0.5, 0.5);
        this.menuUI.add(title2);
        
        // 开始游戏按钮
        const startButton = this.add.image(0, 0, 'start_button')
            .setInteractive()
            .setScale(1.2)
            .setOrigin(0.5, 0.5)
            .on('pointerover', () => startButton.setScale(1.3))
            .on('pointerout', () => startButton.setScale(1.2))
            .on('pointerdown', () => this.startGame());
        this.menuUI.add(startButton);
        
        // 排行榜标题
        const rankingTitle = this.add.text(
            0, 100, 
            '全球排行榜', 
            { 
                fontSize: '28px', 
                fill: '#ffd700',
                fontWeight: 'bold',
                stroke: '#000',
                strokeThickness: 2
            }
        ).setOrigin(0.5, 0.5);
        this.menuUI.add(rankingTitle);
        
        // 创建排行榜
        this.createRankingList();
    }

    // 创建排行榜
    createRankingList() {
        // 示例排行榜数据（后期可替换为真实数据）
        const rankingData = [
            { rank: 1, name: '喵大师', score: 98500, country: 'China' },
            { rank: 2, name: 'Tetris King', score: 92300, country: 'USA' },
            { rank: 3, name: '方块达人', score: 87600, country: 'Japan' },
            { rank: 4, name: 'Stein Meister', score: 81200, country: 'Germany' },
            { rank: 5, name: 'Игрок', score: 75800, country: 'Russia' }
        ];
        
        // 排行榜容器
        const rankingContainer = this.add.container(0, 150);
        
        // 每行高度
        const rowHeight = 40;
        
        // 创建列表项
        rankingData.forEach((item, index) => {
            const row = this.createRankingRow(item, index * rowHeight);
            rankingContainer.add(row);
        });
        
        this.menuUI.add(rankingContainer);
    }

    // 创建排行榜单行
    createRankingRow(data, yPos) {
        const rowContainer = this.add.container(0, yPos);
        
        // 排名
        const rankText = this.add.text(
            -200, 0, 
            data.rank.toString(), 
            { 
                fontSize: '20px', 
                fill: data.rank <= 3 ? '#ffd700' : '#fff',
                fontWeight: data.rank <= 3 ? 'bold' : 'normal'
            }
        ).setOrigin(0, 0.5);
        
        // 国家旗帜
        const flagKey = this.countryFlags[data.country] || 'flag_default';
        const flag = this.add.image(-150, 0, flagKey)
            .setDisplaySize(30, 20)
            .setOrigin(0, 0.5);
        
        // 玩家名称
        const nameText = this.add.text(
            -100, 0, 
            data.name, 
            { fontSize: '20px', fill: '#fff' }
        ).setOrigin(0, 0.5);
        
        // 分数
        const scoreText = this.add.text(
            150, 0, 
            data.score.toLocaleString(), 
            { fontSize: '20px', fill: '#fff' }
        ).setOrigin(1, 0.5);
        
        rowContainer.add([rankText, flag, nameText, scoreText]);
        return rowContainer;
    }

    // 开始游戏
    startGame() {
        if (this.gameStarted) return;
        
        // 隐藏菜单UI
        if (this.menuUI) {
            this.tweens.add({
                targets: this.menuUI,
                alpha: 0,
                duration: 500,
                onComplete: () => this.menuUI.destroy()
            });
        }
        
        // 初始化游戏
        this.gameStarted = true;
        this.initBlockPool();
        this.drawGameArea();
        this.createUI();
        this.createPowerupUI();
        this.setupControls();
        this.preloadAnimations();
        
        try {
            this.createNewBlock();
        } catch (e) {
            console.error("创建方块失败:", e);
            this.showError("创建方块时出错");
            return;
        }
        
        this.startGameLoop();
    }

    // 获取方块形状类型（I, O, T, S, Z, J, L）
    getShapeType(shape) {
        const rowCount = shape.length;
        const colCount = shape[0].length;
        
        if (rowCount === 1 && colCount === 4) return 'I';
        if (rowCount === 2 && colCount === 2) return 'O';
        if (rowCount === 2 && colCount === 3) {
            if (shape[0][1] === 1 && shape[1][0] === 1 && shape[1][1] === 1 && shape[1][2] === 1) return 'T';
            if (shape[0][1] === 1 && shape[0][2] === 1 && shape[1][0] === 1 && shape[1][1] === 1) return 'S';
            if (shape[0][0] === 1 && shape[0][1] === 1 && shape[1][1] === 1 && shape[1][2] === 1) return 'Z';
            if (shape[0][0] === 1 && shape[1][0] === 1 && shape[1][1] === 1 && shape[1][2] === 1) return 'J';
            if (shape[0][2] === 1 && shape[1][0] === 1 && shape[1][1] === 1 && shape[1][2] === 1) return 'L';
        }
        
        return 'I'; // 默认形状
    }

    // 获取活动方块的纹理
    getActiveBlockTexture(type, shape) {
        const shapeType = this.getShapeType(shape);
        return this.shapeTextures[shapeType][type] || 'default_active_block';
    }

    // 获取静态方块的纹理
    getStaticBlockTexture(type) {
        return this.staticTextures[type] || 'default_static_block';
    }

    // 重写获取方块纹理的方法，区分活动和静态状态
    getBlockTexture(type, shape = null) {
        // 如果提供了形状，使用活动方块纹理
        if (shape) {
            return this.getActiveBlockTexture(type, shape);
        }
        // 否则使用静态方块纹理
        return this.getStaticBlockTexture(type);
    }

    // 重写从对象池获取方块的方法，支持形状参数
    getBlockFromPool(type, x, y, shape = null) {
        if (!this.blockPool.has(type)) {
            console.error(`对象池不存在类型: ${type}`);
            type = CONFIG.BLOCK_TYPES.STONE;
        }

        const pool = this.blockPool.get(type);
        let sprite;
        const texture = this.getBlockTexture(type, shape);
        
        if (pool && pool.length > 0) {
            sprite = pool.pop();
            sprite.setTexture(texture);
            sprite.setVisible(true);
        } else {
            sprite = this.add.sprite(x, y, texture)
                .setOrigin(0, 0)
                .setDisplaySize(CONFIG.BOARD.cellSize, CONFIG.BOARD.cellSize);
        }
        
        sprite.setPosition(x, y);
        
        if (type === CONFIG.BLOCK_TYPES.WATER && this.anims.get('water_flow')) {
            sprite.play('water_flow', true);
        } else if (type === CONFIG.BLOCK_TYPES.LAVA && this.anims.get('lava_flow')) {
            sprite.play('lava_flow', true);
        } else {
            sprite.stop();
        }
        
        return sprite;
    }

    // 重写渲染当前方块的方法，传递形状参数
    renderCurrentBlock() {
        if (!this.currentBlock) return;

        const shape = this.currentBlock.shape;
        const shapeType = this.getShapeType(shape);
        
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    this.renderBlock(
                        this.currentBlock.x + col,
                        this.currentBlock.y + row,
                        this.currentBlock.type,
                        shape
                    );
                }
            }
        }
    }

    // 重写渲染方块的方法，支持形状参数
    renderBlock(x, y, type, shape = null) {
        const screenX = CONFIG.BOARD.offsetX + x * CONFIG.BOARD.cellSize;
        const screenY = CONFIG.BOARD.offsetY + y * CONFIG.BOARD.cellSize;
        this.getBlockFromPool(type, screenX, screenY, shape);
    }

    // 其他原有方法保持不变...
    validateConfig() {
        const required = {
            BOARD: ['rows', 'cols', 'cellSize', 'offsetX', 'offsetY'],
            BLOCK_TYPES: ['EMPTY', 'STONE', 'WATER', 'LAVA', 'SOIL', 'TREE', 'LEAF', 'GLASS', 'SAND'],
            SPEED: ['initial', 'speedUpRate'],
            LEVELS: ['scoreBase', 'comboBonus']
        };

        for (const [key, props] of Object.entries(required)) {
            if (!CONFIG[key]) {
                console.error(`配置缺失: ${key}`);
                return false;
            }
            for (const prop of props) {
                if (CONFIG[key][prop] === undefined) {
                    console.error(`配置${key}缺失属性: ${prop}`);
                    return false;
                }
            }
        }
        return true;
    }

    showError(message) {
        const errorText = this.add.text(
            CONFIG.BOARD.offsetX + (CONFIG.BOARD.cols * CONFIG.BOARD.cellSize) / 2,
            CONFIG.BOARD.offsetY + (CONFIG.BOARD.rows * CONFIG.BOARD.cellSize) / 2,
            message,
            { fontSize: '20px', fill: '#ff0000', backgroundColor: 'rgba(0,0,0,0.8)', padding: 10 }
        ).setOrigin(0.5, 0.5);
    }

    drawGameArea() {
        this.add.rectangle(
            CONFIG.BOARD.offsetX,
            CONFIG.BOARD.offsetY,
            CONFIG.BOARD.cols * CONFIG.BOARD.cellSize,
            CONFIG.BOARD.rows * CONFIG.BOARD.cellSize,
            0x000000,
            0.3
        ).setOrigin(0, 0);

        this.createGrid();
    }

    createGrid() {
        const graphics = this.add.graphics();
        graphics.lineStyle(1, 0x333333, 0.8);

        // 垂直线
        for (let col = 0; col <= CONFIG.BOARD.cols; col++) {
            graphics.moveTo(
                CONFIG.BOARD.offsetX + col * CONFIG.BOARD.cellSize,
                CONFIG.BOARD.offsetY
            );
            graphics.lineTo(
                CONFIG.BOARD.offsetX + col * CONFIG.BOARD.cellSize,
                CONFIG.BOARD.offsetY + CONFIG.BOARD.rows * CONFIG.BOARD.cellSize
            );
        }

        // 水平线
        for (let row = 0; row <= CONFIG.BOARD.rows; row++) {
            graphics.moveTo(
                CONFIG.BOARD.offsetX,
                CONFIG.BOARD.offsetY + row * CONFIG.BOARD.cellSize
            );
            graphics.lineTo(
                CONFIG.BOARD.offsetX + CONFIG.BOARD.cols * CONFIG.BOARD.cellSize,
                CONFIG.BOARD.offsetY + row * CONFIG.BOARD.cellSize
            );
        }

        graphics.strokePath();
    }

    initBlockPool() {
        this.blockPool.clear();
        const blockTypes = [
            CONFIG.BLOCK_TYPES.STONE, CONFIG.BLOCK_TYPES.WATER,
            CONFIG.BLOCK_TYPES.LAVA, CONFIG.BLOCK_TYPES.SOIL,
            CONFIG.BLOCK_TYPES.TREE, CONFIG.BLOCK_TYPES.LEAF,
            CONFIG.BLOCK_TYPES.GLASS, CONFIG.BLOCK_TYPES.SAND
        ];
        
        blockTypes.forEach(type => {
            this.blockPool.set(type, []);
            for (let i = 0; i < 10; i++) {
                // 使用默认纹理初始化，实际使用时会根据形状动态更改
                const sprite = this.add.sprite(0, 0, 'default_block')
                    .setOrigin(0, 0)
                    .setDisplaySize(CONFIG.BOARD.cellSize, CONFIG.BOARD.cellSize)
                    .setVisible(false);
                this.blockPool.get(type).push(sprite);
            }
        });
    }

    preloadAnimations() {
        if (!this.anims.get('water_flow')) {
            this.anims.create({
                key: 'water_flow',
                frames: this.anims.generateFrameNumbers('water', { start: 0, end: 3 }),
                frameRate: 10,
                repeat: -1
            });
        }
        
        if (!this.anims.get('lava_flow')) {
            this.anims.create({
                key: 'lava_flow',
                frames: this.anims.generateFrameNumbers('lava', { start: 0, end: 3 }),
                frameRate: 10,
                repeat: -1
            });
        }
    }

    returnBlockToPool(type, sprite) {
        if (!sprite) return;
        sprite.setVisible(false);
        const pool = this.blockPool.get(type);
        if (pool) pool.push(sprite);
    }

    createUI() {
        // 分数显示
        this.scoreText = this.add.text(
            CONFIG.BOARD.offsetX + CONFIG.BOARD.cols * CONFIG.BOARD.cellSize + 50,
            50, 
            '分数: 0', 
            { fontSize: '24px', fill: '#fff' }
        ).setOrigin(0.5, 0.5);

        // 关卡显示
        this.levelText = this.add.text(
            CONFIG.BOARD.offsetX + CONFIG.BOARD.cols * CONFIG.BOARD.cellSize + 50,
            100, 
            `关卡: ${this.level}`, 
            { fontSize: '24px', fill: '#fff' }
        ).setOrigin(0.5, 0.5);

        // 下一个方块预览区
        this.add.rectangle(
            CONFIG.BOARD.offsetX + CONFIG.BOARD.cols * CONFIG.BOARD.cellSize + 50,
            200, 
            120, 
            120, 
            0x000000, 
            0.3
        ).setOrigin(0.5, 0.5);
        
        this.add.text(
            CONFIG.BOARD.offsetX + CONFIG.BOARD.cols * CONFIG.BOARD.cellSize + 50,
            160, 
            '下一个:', 
            { fontSize: '20px', fill: '#fff' }
        ).setOrigin(0.5, 0.5);

        // 暂停按钮
        const pauseTexture = this.textures.exists('pause_button') ? 'pause_button' : 'stone_static';
        const pauseButton = this.add.image(
            CONFIG.BOARD.offsetX + CONFIG.BOARD.cols * CONFIG.BOARD.cellSize + 120,
            50, 
            pauseTexture
        ).setInteractive()
         .setScale(0.5)
         .setOrigin(0.5, 0.5);
        
        pauseButton.on('pointerdown', () => this.togglePause());
    }

    createPowerupUI() {
        const uiX = CONFIG.BOARD.offsetX + CONFIG.BOARD.cols * CONFIG.BOARD.cellSize + 50;
        
        // 消除炸弹道具
        this.bombButton = this.add.text(uiX, 350, `消除炸弹: ${this.bombCount}`, {
            fontSize: '18px',
            fill: '#fff',
            backgroundColor: 'rgba(255,0,0,0.3)',
            padding: { x: 10, y: 5 }
        }).setOrigin(0.5, 0.5)
          .setInteractive()
          .on('pointerdown', () => this.useBomb());
        
        // 填补方块道具
        this.fillBlockButton = this.add.text(uiX, 400, `填补方块: ${this.fillBlockCount}`, {
            fontSize: '18px',
            fill: '#fff',
            backgroundColor: 'rgba(0,255,0,0.3)',
            padding: { x: 10, y: 5 }
        }).setOrigin(0.5, 0.5)
          .setInteractive()
          .on('pointerdown', () => this.useFillBlock());
          
        // 道具使用提示
        this.add.text(uiX, 450, '快捷键: B(炸弹) F(填补)', {
            fontSize: '16px',
            fill: '#ccc'
        }).setOrigin(0.5, 0.5);
        
        // 道具选择指示器（用于选择行或位置）
        this.selectionIndicator = this.add.graphics();
    }

    updatePowerupUI() {
        if (this.bombButton) {
            this.bombButton.setText(`消除炸弹: ${this.bombCount}`);
        }
        if (this.fillBlockButton) {
            this.fillBlockButton.setText(`填补方块: ${this.fillBlockCount}`);
        }
    }

    setupControls() {
        this.input.keyboard.off('keydown');
        
        this.input.keyboard.on('keydown', (event) => {
            if (this.isPaused || !this.currentBlock || !this.gameStarted) return;
            if (event.repeat) return;

            switch (event.code) {
                case 'ArrowLeft':
                    this.moveBlock(-1, 0);
                    break;
                case 'ArrowRight':
                    this.moveBlock(1, 0);
                    break;
                case 'ArrowDown':
                    this.moveBlock(0, 1);
                    break;
                case 'ArrowUp':
                    this.rotateBlock();
                    break;
                case 'Space':
                    this.dropBlock();
                    break;
                case 'KeyP':
                    this.togglePause();
                    break;
                case 'KeyB':  // 炸弹道具快捷键
                    this.useBomb();
                    break;
                case 'KeyF':  // 填补方块快捷键
                    this.useFillBlock();
                    break;
                case 'Key1': case 'Digit1':  // 数字1-9选择行
                    if (this.selectingRow) {
                        const row = parseInt(event.key) - 1;
                        this.confirmBombRow(row);
                    }
                    break;
                case 'Key2': case 'Digit2':
                    if (this.selectingRow) {
                        const row = parseInt(event.key) - 1;
                        this.confirmBombRow(row);
                    }
                    break;
                case 'Key3': case 'Digit3':
                    if (this.selectingRow) {
                        const row = parseInt(event.key) - 1;
                        this.confirmBombRow(row);
                    }
                    break;
            }
        });
        
        // 鼠标点击游戏区域处理（用于选择填补位置）
        this.input.on('pointerdown', (pointer) => {
            if (this.selectingFillPos && !this.isPaused && this.gameStarted) {
                const col = Math.floor((pointer.x - CONFIG.BOARD.offsetX) / CONFIG.BOARD.cellSize);
                const row = Math.floor((pointer.y - CONFIG.BOARD.offsetY) / CONFIG.BOARD.cellSize);
                this.confirmFillPosition(col, row);
            }
        });
    }

    useBomb() {
        if (this.isPaused || this.selectingRow || this.selectingFillPos || !this.gameStarted) return;
        
        if (this.bombCount <= 0) {
            this.showTemporaryMessage("没有炸弹了！");
            return;
        }
        
        this.selectingRow = true;
        this.showTemporaryMessage("按1-9选择要消除的行 (0-8)", 3000);
        this.drawRowSelectionIndicator();
    }

    drawRowSelectionIndicator() {
        this.selectionIndicator.clear();
        this.selectionIndicator.lineStyle(3, 0xff0000, 1);
        
        for (let row = 0; row < Math.min(9, CONFIG.BOARD.rows); row++) {
            this.selectionIndicator.strokeRect(
                CONFIG.BOARD.offsetX,
                CONFIG.BOARD.offsetY + row * CONFIG.BOARD.cellSize,
                CONFIG.BOARD.cols * CONFIG.BOARD.cellSize,
                CONFIG.BOARD.cellSize
            );
            
            // 显示行号
            this.add.text(
                CONFIG.BOARD.offsetX + 5,
                CONFIG.BOARD.offsetY + row * CONFIG.BOARD.cellSize + 5,
                (row + 1).toString(),
                { fontSize: '16px', fill: '#ff0000', backgroundColor: 'rgba(0,0,0,0.5)' }
            ).setOrigin(0, 0).setDepth(100).setData('temp', true);
        }
    }

    confirmBombRow(row) {
        if (!this.selectingRow || row < 0 || row >= CONFIG.BOARD.rows) return;
        
        // 清除临时行号文本
        this.children.each(child => {
            if (child.getData && child.getData('temp')) {
                child.destroy();
            }
        });
        
        this.selectionIndicator.clear();
        this.selectingRow = false;
        
        // 减少炸弹数量并更新UI
        this.bombCount--;
        this.updatePowerupUI();
        
        // 执行消除行操作
        this.clearSpecificLine(row);
        this.showLineClearEffect(row);
        
        // 奖励分数
        this.updateScore(0.5);
        this.renderGame();
    }

    clearSpecificLine(row) {
        // 添加消除效果
        this.addLineClearEffect(row);
        
        // 从消除行向上移动所有行
        for (let y = row; y > 0; y--) {
            for (let x = 0; x < CONFIG.BOARD.cols; x++) {
                this.board[y][x] = this.board[y - 1][x];
            }
        }
        
        // 顶部填充空行
        for (let x = 0; x < CONFIG.BOARD.cols; x++) {
            this.board[0][x] = CONFIG.BLOCK_TYPES.EMPTY;
        }
    }

    useFillBlock() {
        if (this.isPaused || this.selectingRow || this.selectingFillPos || !this.gameStarted) return;
        
        if (this.fillBlockCount <= 0) {
            this.showTemporaryMessage("没有填补方块了！");
            return;
        }
        
        this.selectingFillPos = true;
        this.showTemporaryMessage("点击游戏区域选择要填补的位置", 3000);
        this.drawFillSelectionIndicator();
    }

    drawFillSelectionIndicator() {
        this.selectionIndicator.clear();
        this.selectionIndicator.lineStyle(2, 0x00ff00, 1);
        
        // 绘制网格高亮
        for (let row = 0; row < CONFIG.BOARD.rows; row++) {
            for (let col = 0; col < CONFIG.BOARD.cols; col++) {
                // 只高亮空位置
                if (this.board[row][col] === CONFIG.BLOCK_TYPES.EMPTY) {
                    this.selectionIndicator.strokeRect(
                        CONFIG.BOARD.offsetX + col * CONFIG.BOARD.cellSize,
                        CONFIG.BOARD.offsetY + row * CONFIG.BOARD.cellSize,
                        CONFIG.BOARD.cellSize,
                        CONFIG.BOARD.cellSize
                    );
                }
            }
        }
    }

    confirmFillPosition(col, row) {
        if (!this.selectingFillPos) return;
        
        // 验证位置是否有效且为空
        if (col >= 0 && col < CONFIG.BOARD.cols && 
            row >= 0 && row < CONFIG.BOARD.rows &&
            this.board[row][col] === CONFIG.BLOCK_TYPES.EMPTY) {
            
            // 减少填补方块数量并更新UI
            this.fillBlockCount--;
            this.updatePowerupUI();
            
            // 在指定位置添加一个随机方块（非特殊类型）
            const fillTypes = [
                CONFIG.BLOCK_TYPES.STONE, 
                CONFIG.BLOCK_TYPES.SOIL,
                CONFIG.BLOCK_TYPES.SAND
            ];
            const randomType = Phaser.Math.RND.pick(fillTypes);
            this.board[row][col] = randomType;
            
            // 添加填补效果
            this.addFillEffect(col, row);
            
            // 检查是否形成满行
            this.checkLines();
        } else {
            this.showTemporaryMessage("不能在那里填补！", 1000);
        }
        
        this.selectionIndicator.clear();
        this.selectingFillPos = false;
        this.renderGame();
    }

    addFillEffect(x, y) {
        const screenX = CONFIG.BOARD.offsetX + x * CONFIG.BOARD.cellSize;
        const screenY = CONFIG.BOARD.offsetY + y * CONFIG.BOARD.cellSize;
        
        const effect = this.add.graphics();
        effect.fillStyle(0x00ff00, 0.5);
        effect.fillRect(screenX, screenY, CONFIG.BOARD.cellSize, CONFIG.BOARD.cellSize);
        
        this.tweens.add({
            targets: effect,
            alpha: 0,
            duration: 500,
            onComplete: () => effect.destroy()
        });
    }

    showTemporaryMessage(text, duration = 2000) {
        const message = this.add.text(
            CONFIG.BOARD.offsetX + (CONFIG.BOARD.cols * CONFIG.BOARD.cellSize) / 2,
            CONFIG.BOARD.offsetY - 40,
            text,
            { fontSize: '18px', fill: '#fff', backgroundColor: 'rgba(0,0,0,0.7)', padding: 5 }
        ).setOrigin(0.5, 0.5).setDepth(100);
        
        this.time.delayedCall(duration, () => {
            if (message) message.destroy();
        });
    }

    createNewBlock() {
        if (!this.nextBlock) {
            this.nextBlock = this.generateRandomBlock();
        }

        this.currentBlock = this.nextBlock;
        this.nextBlock = this.generateRandomBlock();
        this.updateNextBlockPreview();

        if (this.checkGameOver()) {
            this.endGame();
        }
    }

    updateNextBlockPreview() {
        this.nextBlockSprites.forEach(sprite => {
            if (this.nextBlock && sprite) {
                this.returnBlockToPool(this.nextBlock.type, sprite);
            }
        });
        this.nextBlockSprites = [];
        
        if (!this.nextBlock) return;
        
        const shape = this.nextBlock.shape;
        const type = this.nextBlock.type;
        const previewX = CONFIG.BOARD.offsetX + CONFIG.BOARD.cols * CONFIG.BOARD.cellSize + 50;
        const previewY = 200;
        const shapeWidth = shape[0].length * CONFIG.BOARD.cellSize;
        const shapeHeight = shape.length * CONFIG.BOARD.cellSize;
        const offsetX = previewX - shapeWidth / 2;
        const offsetY = previewY - shapeHeight / 2;
        
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const x = offsetX + col * CONFIG.BOARD.cellSize;
                    const y = offsetY + row * CONFIG.BOARD.cellSize;
                    const sprite = this.getBlockFromPool(type, x, y, shape);
                    this.nextBlockSprites.push(sprite);
                }
            }
        }
    }

    generateRandomBlock() {
        const availableTypes = this.getAvailableBlockTypes();
        const type = Phaser.Math.RND.pick(availableTypes);
        
        return {
            type: type,
            shape: this.getBlockShape(type),
            x: Math.floor(CONFIG.BOARD.cols / 2) - 1,
            y: 0
        };
    }

    getAvailableBlockTypes() {
        const types = [CONFIG.BLOCK_TYPES.STONE];
        
        if (this.level >= 2) types.push(CONFIG.BLOCK_TYPES.WATER);
        if (this.level >= 3) types.push(CONFIG.BLOCK_TYPES.LAVA);
        if (this.level >= 10) types.push(CONFIG.BLOCK_TYPES.SOIL);
        if (this.level >= 11) types.push(CONFIG.BLOCK_TYPES.TREE);
        if (this.level >= 20) types.push(CONFIG.BLOCK_TYPES.GLASS);
        if (this.level >= 21) types.push(CONFIG.BLOCK_TYPES.SAND);

        return types;
    }

    getBlockShape(type) {
        const shapes = {
            I: [[1, 1, 1, 1]],
            O: [[1, 1], [1, 1]],
            T: [[0, 1, 0], [1, 1, 1]],
            S: [[0, 1, 1], [1, 1, 0]],
            Z: [[1, 1, 0], [0, 1, 1]],
            J: [[1, 0, 0], [1, 1, 1]],
            L: [[0, 0, 1], [1, 1, 1]]
        };

        if (type === CONFIG.BLOCK_TYPES.TREE) {
            return shapes.I;
        }

        const shapeKeys = Object.keys(shapes);
        return shapes[Phaser.Math.RND.pick(shapeKeys)];
    }

    moveBlock(dx, dy) {
        if (!this.currentBlock) return false;
        
        const newX = this.currentBlock.x + dx;
        const newY = this.currentBlock.y + dy;

        if (this.isValidMove(newX, newY, this.currentBlock.shape)) {
            this.currentBlock.x = newX;
            this.currentBlock.y = newY;
            this.renderGame();
            return true;
        }
        
        if (dy > 0) {
            this.lockBlock();
            this.checkLines();
            this.createNewBlock();
        }
        
        return false;
    }

    rotateBlock() {
        if (!this.currentBlock) return;
        
        const rotated = this.getRotatedShape(this.currentBlock.shape);
        
        if (this.isValidMove(this.currentBlock.x, this.currentBlock.y, rotated)) {
            this.currentBlock.shape = rotated;
            this.renderGame();
        }
    }

    getRotatedShape(shape) {
        const rows = shape.length;
        const cols = shape[0].length;
        const rotated = Array(cols).fill().map(() => Array(rows).fill(0));

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                rotated[c][rows - 1 - r] = shape[r][c];
            }
        }

        return rotated;
    }

    isValidMove(x, y, shape) {
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const newX = x + col;
                    const newY = y + row;

                    if (newX < 0 || newX >= CONFIG.BOARD.cols) return false;
                    if (newY >= CONFIG.BOARD.rows) return false;
                    
                    if (newY >= 0 && this.board[newY][newX] !== CONFIG.BLOCK_TYPES.EMPTY) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    lockBlock() {
        if (!this.currentBlock) return;
        
        const shape = this.currentBlock.shape;
        const type = this.currentBlock.type;

        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const boardRow = this.currentBlock.y + row;
                    const boardCol = this.currentBlock.x + col;
                    if (boardRow >= 0 && boardRow < CONFIG.BOARD.rows &&
                        boardCol >= 0 && boardCol < CONFIG.BOARD.cols) {
                        this.board[boardRow][boardCol] = type;
                    }
                }
            }
        }

        this.handleSpecialBlockEffects(type);
    }

    handleSpecialBlockEffects(type) {
        switch (type) {
            case CONFIG.BLOCK_TYPES.TREE:
                this.handleTreeEffect();
                break;
            case CONFIG.BLOCK_TYPES.WATER:
            case CONFIG.BLOCK_TYPES.LAVA:
                this.checkElementInteractions();
                break;
        }
    }

    handleTreeEffect() {
        const treePositions = this.findBlockPositions(CONFIG.BLOCK_TYPES.TREE);
        
        treePositions.forEach(pos => {
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    if (dx === 0 && dy === 0) continue;
                    
                    const newY = pos.y + dy;
                    const newX = pos.x + dx;
                    
                    if (this.isValidPosition(newX, newY) && 
                        this.board[newY][newX] === CONFIG.BLOCK_TYPES.EMPTY) {
                        this.board[newY][newX] = CONFIG.BLOCK_TYPES.LEAF;
                    }
                }
            }
        });
    }

    checkElementInteractions() {
        const waterPositions = this.findBlockPositions(CONFIG.BLOCK_TYPES.WATER);
        const lavaPositions = this.findBlockPositions(CONFIG.BLOCK_TYPES.LAVA);
        
        waterPositions.forEach(water => {
            lavaPositions.forEach(lava => {
                if (this.isAdjacent(water, lava)) {
                    this.board[water.y][water.x] = CONFIG.BLOCK_TYPES.STONE;
                    this.board[lava.y][lava.x] = CONFIG.BLOCK_TYPES.STONE;
                    this.addTemporaryEffect(water.x, water.y);
                    this.addTemporaryEffect(lava.x, lava.y);
                }
            });
        });
    }

    addTemporaryEffect(x, y) {
        const screenX = CONFIG.BOARD.offsetX + x * CONFIG.BOARD.cellSize;
        const screenY = CONFIG.BOARD.offsetY + y * CONFIG.BOARD.cellSize;
        
        const effect = this.add.graphics();
        effect.fillStyle(0xFFFFFF, 0.7);
        effect.fillRect(screenX, screenY, CONFIG.BOARD.cellSize, CONFIG.BOARD.cellSize);
        
        this.tweens.add({
            targets: effect,
            alpha: 0,
            duration: 300,
            onComplete: () => effect.destroy()
        });
    }

    findBlockPositions(type) {
        const positions = [];
        for (let row = 0; row < CONFIG.BOARD.rows; row++) {
            for (let col = 0; col < CONFIG.BOARD.cols; col++) {
                if (this.board[row][col] === type) {
                    positions.push({ x: col, y: row });
                }
            }
        }
        return positions;
    }

    isAdjacent(pos1, pos2) {
        const dx = Math.abs(pos1.x - pos2.x);
        const dy = Math.abs(pos1.y - pos2.y);
        return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
    }

    checkLines() {
        let linesCleared = 0;
        const rowsToClear = [];
        
        for (let row = 0; row < CONFIG.BOARD.rows; row++) {
            if (this.isLineFull(row)) {
                rowsToClear.push(row);
            }
        }
        
        rowsToClear.sort((a, b) => b - a).forEach(row => {
            this.clearLine(row);
            linesCleared++;
        });

        if (linesCleared > 0) {
            this.updateScore(linesCleared);
            this.renderGame();
        }
    }

    isLineFull(row) {
        return this.board[row].every(cell => cell !== CONFIG.BLOCK_TYPES.EMPTY);
    }

    clearLine(row) {
        this.addLineClearEffect(row);
        
        for (let y = row; y > 0; y--) {
            for (let x = 0; x < CONFIG.BOARD.cols; x++) {
                this.board[y][x] = this.board[y - 1][x];
            }
        }
        
        for (let x = 0; x < CONFIG.BOARD.cols; x++) {
            this.board[0][x] = CONFIG.BLOCK_TYPES.EMPTY;
        }
    }

    addLineClearEffect(row) {
        const graphics = this.add.graphics();
        graphics.fillStyle(0xFFFF00, 0.5);
        graphics.fillRect(
            CONFIG.BOARD.offsetX,
            CONFIG.BOARD.offsetY + row * CONFIG.BOARD.cellSize,
            CONFIG.BOARD.cols * CONFIG.BOARD.cellSize,
            CONFIG.BOARD.cellSize
        );
        
        this.tweens.add({
            targets: graphics,
            alpha: 0,
            duration: 500,
            onComplete: () => {
                if (graphics && !graphics.destroyed) {
                    graphics.destroy();
                }
            }
        });
    }

    updateScore(linesCleared) {
        const baseScore = CONFIG.LEVELS.scoreBase * linesCleared;
        const comboBonus = Math.floor(linesCleared / 2) * CONFIG.LEVELS.comboBonus;
        
        this.score += baseScore + comboBonus;
        if (this.scoreText) {
            this.scoreText.setText(`分数: ${this.score}`);
        }
        this.checkLevelUp();
    }

    checkLevelUp() {
        const newLevel = Math.floor(this.score / 1000) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            if (this.levelText) {
                this.levelText.setText(`关卡: ${this.level}`);
            }
            this.gameSpeed *= CONFIG.SPEED.speedUpRate;
            
            if (this.level % 3 === 0 && this.fluidSpeed > 500) {
                this.fluidSpeed *= 0.8;
            }
        }
    }

    startGameLoop() {
        this.time.addEvent({
            delay: 16,
            callback: this.gameLoop,
            callbackScope: this,
            loop: true
        });
    }

    gameLoop() {
        if (this.isPaused || !this.currentBlock || !this.gameStarted) return;

        const currentTime = this.time.now;
        
        if (currentTime - this.lastMoveTime >= this.gameSpeed) {
            this.moveBlock(0, 1);
            this.lastMoveTime = currentTime;
        }

        if (currentTime % 200 < 16) {
            this.updateSpecialBlocks();
        }

        this.renderGame();
    }

    updateSpecialBlocks() {
        if (this.time.now % this.fluidSpeed < 16) {
            this.handleFluidBlocks();
        }

        this.handleSandBlocks();
        this.handleGlassBlocks();
        this.checkLines();
    }

    handleFluidBlocks() {
        for (let row = CONFIG.BOARD.rows - 2; row >= 0; row--) {
            for (let col = 0; col < CONFIG.BOARD.cols; col++) {
                const blockType = this.board[row][col];
                
                if (blockType === CONFIG.BLOCK_TYPES.WATER || 
                    blockType === CONFIG.BLOCK_TYPES.LAVA) {
                    this.tryFluidFlow(row, col);
                }
            }
        }
    }

    tryFluidFlow(row, col) {
        const directions = [
            { dx: 0, dy: 1 },
            { dx: -1, dy: 1 },
            { dx: 1, dy: 1 }
        ];

        for (const dir of directions) {
            const newRow = row + dir.dy;
            const newCol = col + dir.dx;

            if (this.isValidPosition(newCol, newRow) && 
                this.board[newRow][newCol] === CONFIG.BLOCK_TYPES.EMPTY) {
                const temp = this.board[row][col];
                this.board[row][col] = CONFIG.BLOCK_TYPES.EMPTY;
                this.board[newRow][newCol] = temp;
                return;
            }
        }
    }

    handleSandBlocks() {
        for (let row = CONFIG.BOARD.rows - 2; row >= 0; row--) {
            for (let col = 0; col < CONFIG.BOARD.cols; col++) {
                if (this.board[row][col] === CONFIG.BLOCK_TYPES.SAND) {
                    const below = this.board[row + 1][col];
                    if (below === CONFIG.BLOCK_TYPES.EMPTY) {
                        this.board[row + 1][col] = CONFIG.BLOCK_TYPES.SAND;
                        this.board[row][col] = CONFIG.BLOCK_TYPES.EMPTY;
                    }
                }
            }
        }
    }

    handleGlassBlocks() {
        for (let row = CONFIG.BOARD.rows - 1; row >= 0; row--) {
            for (let col = 0; col < CONFIG.BOARD.cols; col++) {
                if (this.board[row][col] === CONFIG.BLOCK_TYPES.GLASS) {
                    if (row > 0 && 
                        this.board[row - 1][col] !== CONFIG.BLOCK_TYPES.EMPTY &&
                        this.board[row - 1][col] !== CONFIG.BLOCK_TYPES.LEAF) {
                        this.addGlassBreakEffect(col, row);
                        this.board[row][col] = CONFIG.BLOCK_TYPES.EMPTY;
                    }
                }
            }
        }
    }

    addGlassBreakEffect(x, y) {
        const screenX = CONFIG.BOARD.offsetX + x * CONFIG.BOARD.cellSize;
        const screenY = CONFIG.BOARD.offsetY + y * CONFIG.BOARD.cellSize;
        
        for (let i = 0; i < 4; i++) {
            const fragment = this.add.graphics();
            fragment.fillStyle(0xADD8E6, 0.6);
            fragment.fillRect(
                screenX + Phaser.Math.Between(0, CONFIG.BOARD.cellSize/2),
                screenY + Phaser.Math.Between(0, CONFIG.BOARD.cellSize/2),
                CONFIG.BOARD.cellSize/4,
                CONFIG.BOARD.cellSize/4
            );
            
            this.tweens.add({
                targets: fragment,
                x: screenX + Phaser.Math.Between(-50, 50),
                y: screenY + Phaser.Math.Between(-50, 50),
                alpha: 0,
                duration: 500,
                onComplete: () => fragment.destroy()
            });
        }
    }

    renderGame() {
        if (this.isPaused || !this.gameStarted) return;
        
        try {
            this.recycleAllBlocks();
            this.renderBoard();
            this.renderCurrentBlock();
        } catch (e) {
            console.error('渲染出错:', e);
        }
    }

    recycleAllBlocks() {
        if (!this.blockPool) return;
        
        this.blockPool.forEach((pool, type) => {
            // 回收时不检查纹理，因为纹理会动态变化
            const usedSprites = this.children.list.filter(sprite => 
                sprite && 
                sprite.visible &&
                !this.nextBlockSprites.includes(sprite)
            );
        
            usedSprites.forEach(sprite => {
                this.returnBlockToPool(type, sprite);
            });
        });
    }

    renderBoard() {
        for (let row = 0; row < CONFIG.BOARD.rows; row++) {
            for (let col = 0; col < CONFIG.BOARD.cols; col++) {
                const blockType = this.board[row][col];
                if (blockType !== CONFIG.BLOCK_TYPES.EMPTY) {
                    this.renderBlock(col, row, blockType);
                }
            }
        }
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.showPauseMenu();
        } else {
            this.hidePauseMenu();
        }
    }

    showPauseMenu() {
        this.pauseMenu = this.add.container(
            CONFIG.BOARD.offsetX + (CONFIG.BOARD.cols * CONFIG.BOARD.cellSize) / 2,
            CONFIG.BOARD.offsetY + (CONFIG.BOARD.rows * CONFIG.BOARD.cellSize) / 2
        );
        
        const bg = this.add.rectangle(0, 0, 300, 250, 0x000000, 0.8).setOrigin(0.5, 0.5);
        const resumeButton = this.add.text(0, -80, '继续游戏', {
            fontSize: '24px',
            fill: '#fff'
        }).setInteractive().setOrigin(0.5, 0.5);
        const restartButton = this.add.text(0, -20, '重新开始', {
            fontSize: '24px',
            fill: '#fff'
        }).setInteractive().setOrigin(0.5, 0.5);
        const recordsButton = this.add.text(0, 40, '历史记录', {
            fontSize: '24px',
            fill: '#fff'
        }).setInteractive().setOrigin(0.5, 0.5);

        resumeButton.on('pointerdown', () => this.togglePause());
        restartButton.on('pointerdown', () => this.restartGame());
        recordsButton.on('pointerdown', () => this.showRecordsMenu());

        this.pauseMenu.add([bg, resumeButton, restartButton, recordsButton]);
    }

    hidePauseMenu() {
        if (this.pauseMenu) {
            this.pauseMenu.destroy();
            this.pauseMenu = null;
        }
    }

    checkGameOver() {
        return this.board[0].some(cell => cell !== CONFIG.BLOCK_TYPES.EMPTY);
    }

    endGame() {
        this.isPaused = true;
        this.saveGameRecord();
        
        const gameOverMenu = this.add.container(
            CONFIG.BOARD.offsetX + (CONFIG.BOARD.cols * CONFIG.BOARD.cellSize) / 2,
            CONFIG.BOARD.offsetY + (CONFIG.BOARD.rows * CONFIG.BOARD.cellSize) / 2
        );
        
        const bg = this.add.rectangle(0, 0, 300, 300, 0x000000, 0.8).setOrigin(0.5, 0.5);
        const gameOverText = this.add.text(0, -100, '游戏结束', {
            fontSize: '32px',
            fill: '#fff'
        }).setOrigin(0.5, 0.5);
        const scoreText = this.add.text(0, -40, `最终分数: ${this.score}`, {
            fontSize: '24px',
            fill: '#fff'
        }).setOrigin(0.5, 0.5);
        const levelText = this.add.text(0, 0, `当前关卡: ${this.level}`, {
            fontSize: '24px',
            fill: '#fff'
        }).setOrigin(0.5, 0.5);
        
        const restartButton = this.add.text(0, 60, '重新开始', {
            fontSize: '24px',
            fill: '#fff'
        }).setInteractive().setOrigin(0.5, 0.5);
        
        const hasNextLevel = this.level < 10;
        const nextLevelButton = this.add.text(0, 120, '下一关', {
            fontSize: '24px',
            fill: hasNextLevel ? '#fff' : '#666'
        }).setInteractive(hasNextLevel).setOrigin(0.5, 0.5);

        restartButton.on('pointerdown', () => {
            gameOverMenu.destroy();
            this.restartGame(false);
        });

        nextLevelButton.on('pointerdown', () => {
            if (hasNextLevel) {
                gameOverMenu.destroy();
                this.restartGame(true);
            }
        });

        gameOverMenu.add([bg, gameOverText, scoreText, levelText, restartButton, nextLevelButton]);
    }

    restartGame(goToNextLevel = false) {
        const currentLevel = goToNextLevel ? this.level + 1 : 1;
        this.scene.restart({ startLevel: currentLevel });
    }

    saveGameRecord() {
        const record = {
            id: Date.now(),
            score: this.score,
            level: this.level,
            time: new Date().toLocaleString()
        };
        
        try {
            const history = JSON.parse(localStorage.getItem('gameRecords') || '[]');
            if (history.length >= 10) {
                history.pop();
            }
            history.unshift(record);
            localStorage.setItem('gameRecords', JSON.stringify(history));
        } catch (e) {
            console.error('保存记录失败:', e);
        }
    }

    showRecordsMenu() {
        this.hidePauseMenu();
        
        const recordsMenu = this.add.container(
            CONFIG.BOARD.offsetX + (CONFIG.BOARD.cols * CONFIG.BOARD.cellSize) / 2,
            CONFIG.BOARD.offsetY + (CONFIG.BOARD.rows * CONFIG.BOARD.cellSize) / 2
        );
        
        const bg = this.add.rectangle(0, 0, 500, 400, 0x000000, 0.9).setOrigin(0.5, 0.5);
        const title = this.add.text(0, -170, '历史记录', {
            fontSize: '32px',
            fill: '#fff'
        }).setOrigin(0.5, 0.5);
        
        try {
            const history = JSON.parse(localStorage.getItem('gameRecords') || '[]');
            
            if (history.length === 0) {
                this.add.text(0, 0, '暂无记录', {
                    fontSize: '24px',
                    fill: '#fff'
                }).setOrigin(0.5, 0.5);
            } else {
                history.forEach((record, index) => {
                    if (index >= 5) return;
                    const yPos = -120 + index * 60;
                    this.add.text(
                        -200, yPos, 
                        `时间: ${record.time}`, 
                        { fontSize: '16px', fill: '#fff' }
                    ).setOrigin(0, 0.5);
                    this.add.text(
                        50, yPos, 
                        `分数: ${record.score} | 关卡: ${record.level}`, 
                        { fontSize: '16px', fill: '#fff' }
                    ).setOrigin(0, 0.5);
                });
            }
        } catch (e) {
            this.add.text(0, 0, '加载记录失败', {
                fontSize: '24px',
                fill: '#ff0000'
            }).setOrigin(0.5, 0.5);
            console.error('加载记录失败:', e);
        }
        
        const backButton = this.add.text(0, 170, '返回', {
            fontSize: '24px',
            fill: '#fff'
        }).setInteractive().setOrigin(0.5, 0.5);
        
        backButton.on('pointerdown', () => {
            recordsMenu.destroy();
            this.showPauseMenu();
        });
        
        recordsMenu.add([bg, title, backButton]);
    }

    isValidPosition(x, y) {
        return x >= 0 && x < CONFIG.BOARD.cols && y >= 0 && y < CONFIG.BOARD.rows;
    }

    dropBlock() {
        if (!this.currentBlock || this.isPaused || !this.gameStarted) return;
        
        let dropped = false;
        while (this.moveBlock(0, 1)) {
            dropped = true;
        }
        if (dropped) {
            this.updateScore(0.5);
        }
    }
}

// export default GameScene;

// 最后添加：暴露到全局
window.GameScene = GameScene;
    