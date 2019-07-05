import Phaser from 'phaser'

export default class extends Phaser.Sprite {
  constructor ({ game, x, y, asset }) {
    super(game, x, y, asset)

    this.game = game

    this.game.physics.arcade.enable(this); //ativando a fisica no inimigo
    this.body.collideWorldBounds = true; //inimigo pode colidir com as bordas do mundo
    this.game.add.existing(this)
    
    this.pathCounter = 0
  }
  update(){
    this.pathCounter += 1; //incrementa o contador de passos dos inimigos, se for igual ou maior a 100, o contador zera
    if (this.pathCounter >= 100) {
        this.pathCounter = 0;
    }
    if (this.pathCounter < 50) { //se ele for menor que 50 o inimigo se moverá para a esquerda
        this.body.velocity.x = -200;
    } else { //se for maior o inimigo se moverá para a direita
        this.body.velocity.x = 200;
    }
  }

  enemyKill(player, enemy){
    enemy.kill();
  }
}

