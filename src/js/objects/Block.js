import CONFIG from '../config.js';

class Block {
    constructor(scene, type) {
        this.scene = scene;
        this.type = type;
        this.properties = CONFIG.BLOCK_PROPERTIES[type];
    }

    // 获取方块的颜色
    getColor() {
        return this.properties.color;
    }

    // 检查方块是否可以提供支撑
    hasSupport() {
        return this.properties.hasSupport;
    }

    // 检查方块是否是流体
    isFluid() {
        return this.properties.isFluid;
    }

    // 获取方块的名称
    getName() {
        return this.properties.name;
    }

    // 检查方块是否可以被破坏
    isBreakable() {
        return this.properties.isFragile || false;
    }

    // 获取方块的特殊属性
    getSpecialProperties() {
        return this.properties;
    }
}

export default Block;