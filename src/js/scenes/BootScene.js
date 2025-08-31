class BootScene extends Phaser.Scene {
  // ...existing code...

constructor() {
  super('BootScene');
  this.loadingElements = {
    progressBar: null,
    progressBox: null,
    loadingText: null,
    percentText: null,
    startText: null // 新增
  };
  this.canStartGame = false; // 新增
}

// ...existing code...

createLoadingUI() {
  // ...existing code...
  // 解决音频上下文需要用户交互的问题
  this.loadingElements.startText = this.add.text(
    centerX,
    centerY + 100,
    '点击屏幕开始游戏',
    { font: '18px monospace', fill: '#ffffff' }
  ).setOrigin(0.5, 0.5);

  // 等待用户点击后再继续
  this.input.once('pointerdown', () => {
    if (!this.canStartGame) return; // 只有资源加载完才能进入
    if (this.sound.context.state === 'suspended') {
      this.sound.context.resume();
    }
    this.scene.start('GameScene');
  }, this);
}

// ...existing code...

onLoadComplete() {
  console.log('所有资源加载完成');
  this.canStartGame = true; // 允许点击进入
  // ...existing code...
  // 不再直接切换场景，等用户点击


// ...existing code...
    
    // 销毁加载UI
    Object.values(this.loadingElements).forEach(element => {
      if (element) element.destroy();
    });
    
    // 初始化方块纹理映射（使用安全的变量名）
    const blockTextures = {
      stone: 'stone',
      water: 'water',
      lava: 'lava',
      ice: 'ice',
      wood: 'wood',
      gold: 'gold',
      water_flow: 'water_flow',
      lava_flow: 'lava_flow'
    };
    
    // 将纹理信息存储在全局注册表
    this.registry.set('textures', blockTextures);
    
    // 切换到游戏场景
    this.scene.start('GameScene');
  }

  // 资源加载错误处理
  onFileError(file) {
    console.error(`资源加载失败: ${file.key}，路径: ${file.url}`);
    // 显示错误信息给用户
    const errorText = this.make.text({
      x: this.cameras.main.width / 2,
      y: this.cameras.main.height / 2 + 50,
      text: `加载资源失败: ${file.key}`,
      style: {
        font: '16px monospace',
        fill: '#ff0000'
      }
    }).setOrigin(0.5, 0.5);
  }

  create() {
    console.log('BootScene 初始化完成');
    // 这里可以放其他不需要等待资源加载的初始化逻辑
  }
}

// 暴露到全局
window.BootScene = BootScene;
    