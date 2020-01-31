import Phaser from 'phaser'

export default class extends Phaser.Sprite {
  constructor ({game, x, y, asset}) {
    super(game, x, y, asset)
    this.anchor.setTo(0.5)

    this.game = game

    this.makeAnim()

    this.game.physics.arcade.enable(this)

    this.game.add.existing(this)

    this.jumpTimer = 0
    this.dashTimer = 0
    this.atkTimer = 0
    this.player_sword_attack = false
    this.canJump = true
    this.onWall = false

    // configs da jogabilidade
    this.facing = 'right' // direção que o player vai começar olhando no game
    this.dashVel = 1500 // definindo a velocidade do Dash
    this.playerSpeed = 350 // definindo a velocidade do player
    this.dashDist = 500 // definindo a distancia que o dash vai percorrer
    this.playerDalay = 500 // Dalay para o player executaras ações de pular, atacar e Dash
    this.jumpPlayer = 450 // definindo o tamanho do pulo do player

    this.attackHb = game.add.sprite(150, 250, null) // hit box do attack
    this.game.physics.arcade.enable(this.attackHb)
    this.attackHb.body.setSize(15, 25, 84, 84)
    this.attackHb.body.allowGravity = false // A hitbox não é afetada pela gravidade e não se move (ela se movimenta com base o eixo X do player)
    this.attackHb.body.immovable = true
    this.attackHb.body.enable = false

    this.cursors = game.input.keyboard.createCursorKeys() // variavel responsavel por capturar os comandos do teclado
    this.jumpButton = game.input.keyboard.addKey(Phaser.Keyboard.Z) // setando o pulo para o botão 'Z'
    this.dashButton = game.input.keyboard.addKey(Phaser.Keyboard.X) // setando o dash para o botão 'X'
    this.atkButton = game.input.keyboard.addKey(Phaser.Keyboard.C) // setando o ataque para o botão 'c'
  }

  update () {
    this.body.velocity.x = 0 // deixa o jogador parado

    if (this.cursors.right.isDown) { // se a seta direita for precionada, o player se moverá para a direita
      this.moveRight()
    } else if (this.cursors.left.isDown) { // mesma coisa que a condição de cima, so que essa é para a esquerda :D
      this.moveLeft()
    } else if (!this.cursors.left.isDown && !this.cursors.right.isDown && this.body.blocked.down && !this.player_sword_attack) {
      this.animations.play('idle') // se o player estiver colidindo com o chão, não estiver realizando um ataque e não estiver precionando os botões para esquerda e direita, a animação de IDLE será executada
    }

    if (this.body.blocked.down) { // se o player estiver colidindo com o chão, ele pode pular
      this.canJump = true
    }

    if (this.jumpButton.isDown) {
      this.jump()
    }

    if (this.dashButton.isDown) {
      this.dash()
    }

    if (this.onWall) {
      this.animations.play('onWall')
      this.scale.x *= 1
    }

    if (this.dashingLeft && (this.oldPos - this.x < 100)) { // Dash para a esquerda. A condição entre parenses é para deixar o dash mais suave
      this.animations.play('dash')

      this.body.velocity.x = -this.dashDist // movimenta o player para a direção e distancia do dash
      this.body.setSize(10, 16, 20, 20) // muda a hitbox do player
    } else {
      this.dashingLeft = false // Ao termino do dash, ele o 'cancela'
    }
    if (this.dashingRight && (this.oldPos - this.x > -100)) { // mesma coisa que o de cima, so que para a direita
      this.animations.play('dash')
      this.body.velocity.x = this.dashDist
      this.body.setSize(10, 16, 20, 20)
    } else {
      this.dashingRight = false
    }

    if (this.body.blocked.left || this.body.blocked.right || this.onWall) { // impede que o player faça um dash na parede
      this.dashingLeft = false
      this.dashingRight = false
    }

    if (!this.dashingLeft && !this.dashingRight) {
      this.body.setSize(10, 30, 20, 5) // reseta o hitbox do player após realizar o dash
    }

    if (this.atkButton.isDown) { // ativa o ataque, e a sua hitbox
      if (!this.player_sword_attack && this.game.time.now > this.atkTimer && !this.dashingRight && !this.dashingLeft && !this.onWall) {
        this.player_sword_attack = true
        this.attackHb.body.enable = true
      }
    }

    if (this.player_sword_attack) { // executa o attack durante 400ms, depois o para
      this.atkTimer = this.game.time.now + this.playerDalay // impõe um dalay para executar o ataque novamente
      this.atack()
      this.game.time.events.add(Phaser.Timer.SECOND * 0.4, this.attackStop, this)
    }
  }

  makeAnim () {
    this.animations.add('right', [8, 9, 10, 11, 12, 13], 8, false) // setando as animações do jogador
    this.animations.add('left', [8, 9, 10, 11, 12, 13], 8, false)
    this.animations.add('jump', [14, 15, 16, 17, 18, 19, 20, 21, 22, 23], 15, false)
    this.animations.add('idle', [0, 1, 2, 3], 6, true)
    this.animations.add('dash', [24, 25, 26, 27], 6, true)
    this.animations.add( 'onWall', [79,80], 6, true)

    this.animations.add('attack', [49, 50, 51, 52], 6, false)
    this.animations.add('attack2', [53, 54, 55, 56, 57, 58], 6, false)
  }

  moveRight () {
    this.body.velocity.x = this.playerSpeed // jogador se moverá de acordo com a velocidade estipulada no inicio do codigo "150"
    this.scale.x = 2 // define a direção do player
    if (this.body.blocked.down && !this.player_sword_attack) { // se o jogador estiver colidindo com o chão e não estiver realizando um ataque a animação de andar à direita será executada
      this.animations.play('right') // essa condição previne que a animação de ataque não seja executada
    }
    if (this.facing !== 'right') { // se o player não estiver olhando para a direita, ele passará a olhar
      this.facing = 'right'
    }
  }

  moveLeft () {
    this.body.velocity.x = -this.playerSpeed
    this.scale.x = -2 // define a direção do player, dessa maneira o player muda de direção
    if (this.body.blocked.down && !this.player_sword_attack) {
      this.animations.play('left')
    }
    if (this.facing !== 'left') {
      this.facing = 'left'
    }
  }

  dash () {
    if (this.game.time.now > this.dashTimer && !this.body.blocked.left && !this.body.blocked.right) {
      this.body.velocity.x = this.dashDist * this.scale.x // distancia e direção que o player vai se deslocar
      this.dashTimer = this.game.time.now + this.playerDalay // impõe um delay para fazer o dash novamente, 500ms
      if (this.facing !== 'right') {
        this.body.velocity.x -= 300
        this.oldPos = this.x // pega a posição que o player executou o dash
        this.dashingRight = false
        this.dashingLeft = true // executa o dash para a esquerda
      } else if (this.facing !== 'left') {
        this.body.velocity.x += 300
        this.oldPos = this.x // pega a posição que o player executou o dash
        this.dashingLeft = false
        this.dashingRight = true // executa o dash para a direita
      }
    }
  }

  atack () {
    if (!this.player_sword_attack && this.game.time.now > this.atkTimer && !this.dashingRight && !this.dashingLeft && !this.onWall) {
      this.player_sword_attack = true
      this.attackHb.body.enable = true
    }
    if (this.scale.x === -2) {
      this.dirAttack = -30 // usado para alinhar o hitbox de acordo com a direção do player
    } else {
      this.dirAttack = 0
    }

    this.animations.play('attack') // executa a animação de ataque
    this.attackHb.body.x = this.x + 8 + this.dirAttack // posiciona o hitbox do ataque no eixo X e Y do player, de acordo com a direção do player
    this.attackHb.body.y = this.y - 10
  }

  attackStop () {
    this.player_sword_attack = false
    this.attackHb.body.enable = false
  }

  jump () {
    if (((this.canJump && this.body.blocked.down) || this.onWall) && this.game.time.now > this.jumpTimer) { // se o player estiver na parede ou se puder pular
      this.jumpTimer = this.game.time.now + this.playerDalay // impõe um delay para fazer o pulo novamente, 500ms
      this.animations.play('jump') // executa a animação de pulo
      if (this.onWall) {
        this.dashTimer += this.playerDalay // impõe um delay para executar o pulo novamente
        // player.body.velocity.x = 800 * player.scale.x * -1; //salto para trás após um pulo na parede
      }
      this.body.velocity.y = -this.jumpPlayer // tamanho do pulo do jogador
      this.canJump = false // enquanto ele estiver pulando ele não poderá pular novamente
      // this.buttonJump.frame = 0;
    }
  }

  death (player, enemy) {
    player.kill()
    player.body.enable = false
  }
}
