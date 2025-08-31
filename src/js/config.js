const CONFIG = {
    // 游戏基础配置
    GAME: {
        width: 800,
        height: 600,
        backgroundColor: '#f0f0f0',
        parent: 'game-container',
        physics: {
            default: 'arcade',
            arcade: {
                gravity: { y: 0 },
                debug: false
            }
        }
    },

    // 游戏区域配置
    BOARD: {
        rows: 20,          // 游戏区域行数
        cols: 10,          // 游戏区域列数
        cellSize: 30,      // 每个格子的大小（像素）
        offsetX: 250,      // 游戏区域X偏移
        offsetY: 50        // 游戏区域Y偏移
    },

    // 方块类型枚举
    BLOCK_TYPES: {
        EMPTY: 0,          // 空格子
        STONE: 1,          // 石头喵
        WATER: 2,          // 水喵
        LAVA: 3,          // 岩浆喵
        SOIL: 4,          // 土地喵
        TREE: 5,          // 树喵
        LEAF: 6,          // 叶子喵
        GLASS: 7,         // 玻璃喵
        SAND: 8           // 沙子喵
    },

    // 方块属性配置
    BLOCK_PROPERTIES: {
        // 石头喵配置
        1: {
            name: 'stone',
            color: 0x808080,
            hasSupport: true,    // 是否有支撑力
            isFluid: false,      // 是否可流动
            specialClear: false  // 是否有特殊消除条件
        },
        // 水喵配置
        2: {
            name: 'water',
            color: 0x0000FF,
            hasSupport: true,
            isFluid: true,
            flowInterval: 3000,  // 流动检查间隔（毫秒）
            maxConnected: 4      // 最大连接数限制
        },
        // 岩浆喵配置
        3: {
            name: 'lava',
            color: 0xFF4500,
            hasSupport: true,
            isFluid: true,
            flowInterval: 3000,
            maxConnected: 4
        },
        // 土地喵配置
        4: {
            name: 'soil',
            color: 0x8B4513,
            hasSupport: true,
            isFluid: false
        },
        // 树喵配置
        5: {
            name: 'tree',
            color: 0x006400,
            hasSupport: true,
            needsSoil: true,     // 需要土地喵支撑
            leafRange: 3         // 叶子生成范围
        },
        // 叶子喵配置
        6: {
            name: 'leaf',
            color: 0x90EE90,
            hasSupport: true,
            isFluid: false
        },
        // 玻璃喵配置
        7: {
            name: 'glass',
            color: 0xADD8E6,
            hasSupport: false,   // 无支撑力
            isFragile: true      // 可被压碎
        },
        // 沙子喵配置
        8: {
            name: 'sand',
            color: 0xF4A460,
            hasSupport: false,
            fallSpeed: 2         // 下落速度倍率
        }
    },

    // 游戏速度配置
    SPEED: {
        initial: 1000,          // 初始下落速度（毫秒/格）
        speedUpRate: 0.95,      // 每关加速比率
        maxSpeed: 200           // 最快下落速度（毫秒/格）
    },

    // 关卡配置
    LEVELS: {
        clearInterval: 500,     // 消除动画间隔
        scoreBase: 100,         // 基础分数
        comboBonus: 50         // 连击加分
    },

    // 道具配置
    ITEMS: {
        bombPrice: 100,         // 横排炸弹价格
        patchPrice: 200         // 补充砖块价格
    }
};

// // 导出配置
// export default CONFIG;

// 替换原来的 export default CONFIG;
window.CONFIG = CONFIG; // 暴露到全局，其他文件可直接使用