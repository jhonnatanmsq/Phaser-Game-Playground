/* globals __DEV__ */
import Phaser from 'phaser'
import Player from '../sprites/Player'
import Enemy from '../sprites/Enemy'
import Joystick from '../plugins/Joystick';

export default class extends Phaser.State {
  init () { }
  preload () { }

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

    this.player = new Player({
      game: this.game,
      x: 50,
      y: 50,
      asset: 'hero'
    })

    this.enemy = new Enemy({
      game: this.game,
      x: 300,
      y: 50,
      asset: 'hero2'
    })

    if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
      this.joystick = new Joystick(this.game)
    }

    this.game.camera.follow(this.player)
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
    if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {   
      if (this.joystick.btnJump) {
        this.player.jump()
      }
      if (this.joystick.btnDash) {
        this.player.dash()
      }
      if (this.joystick.btnAtk) {
        this.player.attack()
      }
      if (this.joystick.btnLeft) {
        this.player.moveLeft()
      }
      if (this.joystick.btnRight) {
        this.player.moveRight()
      }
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
