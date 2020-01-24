/* globals __DEV__ */
import Phaser from 'phaser'
import Player from '../sprites/Player'
import Enemy from '../sprites/Enemy'

export default class extends Phaser.State {
  init () {
  }

  preload () {
  }

  create () {

    this.game.physics.arcade.gravity.y = 1000

    this.map = this.game.add.tilemap('mapa')
    this.map.addTilesetImage('tiles')

    this.bgLayer = this.map.createLayer('bg') // setando as layers do mapa
    this.groundLayer = this.map.createLayer('ground')
    this.jumpLayer = this.map.createLayer('jump') // layer especifica para saltar a parede

    this.map.setCollisionByExclusion([9, 10, 11, 12, 17, 18, 19, 20], true, this.groundLayer) // retirando a colição dos tiles especificos
    this.map.setCollisionByExclusion([9, 10, 11, 12, 17, 18, 19, 20], true, this.jumpLayer)

    // game.physics.arcade.checkCollision.down = false;

    this.bgLayer.resizeWorld()
    this.game.world.setBounds(0, 0, this.groundLayer.width.valueOf(), this.groundLayer.height.valueOf())

    this.bgLayer.setScale(2)
    this.groundLayer.setScale(2)
    this.jumpLayer.setScale(2)

    this.player = new Player({
      game: this.game,
      x: 130,
      y: 125,
      asset: 'hero'
    })

    this.enemy = new Enemy({
      game: this.game,
      x: 400,
      y: 125,
      asset: 'hero2'
    })

    this.player.scale.set(2, 2)
    this.enemy.scale.set(2, 2)

    this.game.camera.setSize(300, 300)

    this.game.camera.follow(this.player)

    this.reset = this.game.input.keyboard.addKey(Phaser.Keyboard.R)
  }

  update () {
    this.game.physics.arcade.collide([this.player, this.enemy], this.groundLayer) // setando a colisão do player e do enemy com a layer groundLayer
    this.onWall = this.game.physics.arcade.collide(this.player, this.jumpLayer) // setando a colisão do player com a layer jumpLayer

    this.game.physics.arcade.collide(this.player, this.enemy, this.player.death, null, this) // se o jogador colidir com o inimigo a função 'death' é executada
    this.game.physics.arcade.collide(this.player.atackHb, this.enemy, this.enemy.enemyKill, null, this) // se o inimigo colidir com a hitbox do atack a função 'enemyKill' é executada

    if (this.onWall) {
      this.player.onWall = true
    } else {
      this.player.onWall = false
    }

    if (this.reset.isDown) {
      this.game.state.restart()
    }
  }

  render () {
    if (__DEV__) {
      this.game.debug.body(this.enemy)
      // this.game.debug.spriteInfo(this.player, 32, 32)
      this.game.debug.body(this.player) // hitbox do player

      if (this.player.atackHb.body.enable) {
        this.game.debug.body(this.player.atackHb)
      } // hitbox do atack
    }
  }
}
