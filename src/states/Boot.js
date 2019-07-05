import Phaser from 'phaser'
import WebFont from 'webfontloader'
import config from '../config'
import { centerGameObjects } from '../utils'

export default class extends Phaser.State {
  init () {
    this.scale.setScreenSize = true
    this.scale.pageAlignHorizontally = true
    this.scale.pageAlignVertically = true
    //this.scale.scaleMode = Phaser.ScaleManager.SHOW_ALL

    this.stage.backgroundColor = '#000'
    this.fontsReady = false
    this.fontsLoaded = this.fontsLoaded.bind(this)
  }

  preload () {
    if (config.webfonts.length) {
      WebFont.load({
        google: {
          families: config.webfonts
        },
        active: this.fontsLoaded
      })
    }

    let text = this.add.text(this.world.centerX, this.world.centerY, 'loading fonts', { font: '16px Arial', fill: '#dddddd', align: 'center' })
    text.anchor.setTo(0.5, 0.5)

    this.load.image('loaderBg', './assets/images/loader-bg.png')
    this.load.image('loaderBar', './assets/images/loader-bar.png')

    this.load.spritesheet('dpad', './assets/gamepad/dpad_spritesheet.png', 54, 41)
    this.load.spritesheet('gamepad', './assets/gamepad/gamepad_spritesheet.png', 100, 100)

    this.load.tilemap('mapa', './assets/mapa.json', null, Phaser.Tilemap.TILED_JSON) // Json do mapeamento da fase
    this.load.image('tiles', './assets/tiles.png') // tileset do mapa
    this.load.spritesheet('hero', './assets/hero2.png', 50, 37) // sprite do playerSpeed
    this.load.spritesheet('hero2', './assets/hero.png', 50, 37) // sprite do inimigo
  }

  create () {
    this.loaderBg = this.add.sprite(this.world.centerX, this.world.centerY, 'loaderBg')
    this.loaderBar = this.add.sprite(this.world.centerX, this.world.centerY, 'loaderBar')
    centerGameObjects([this.loaderBg, this.loaderBar])

    this.load.setPreloadSprite(this.loaderBar)
  }

  render () {
    if (config.webfonts.length && this.fontsReady) {
      this.state.start('TitleMenu')
    }
    if (!config.webfonts.length) {
      this.state.start('TitleMenu')
    }
  }

  fontsLoaded () {
    this.fontsReady = true
  }
}
