var playGame = function (game) {};

playGame.prototype = {
	preload: function () {

		this.load.spritesheet('gamepad', './assets/gamepad/gamepad_spritesheet.png', 100, 100);

		this.load.tilemap('mapa', './assets/mapa.json', null, Phaser.Tilemap.TILED_JSON); //Json do mapeamento da fase
		this.load.image('tiles', './assets/tiles.png'); //tileset do mapa
		this.load.spritesheet('hero', './assets/hero2.png', 50, 37); //sprite do playerSpeed
		this.load.spritesheet('hero2', './assets/hero.png', 50, 37); //sprite do inimigo

		this.jumpTimer = 0;
		this.cursors;
		this.jumpButton;
		this.dashTimer = 0;
		this.atkTimer = 0;
		this.oldPos;
		this.dashing;
		this.dashingLeft;
		this.dashingRight;
		this.player_sword_attack = false;
		this.canJump = true;
		this.onWall = false;
		this.num;
		this.pathCounter = 0;

		//configs da jogabilidade
		this.facing = 'right'; //direção que o player vai começar olhando no game
		this.dashVel = 1500; //definindo a velocidade do Dash
		this.playerSpeed = 150; //definindo a velocidade do player
		this.dashDist = 500; //definindo a distancia que o dash vai percorrer
		this.playerDalay = 500; //Dalay para o player executaras ações de pular, atacar e Dash
		this.jumpPlayer = 350; //definindo o tamanho do pulo do player
	},
	create: function () {

		this.game.renderer.roundPixels = true;
		this.game.physics.startSystem(Phaser.Physics.ARCADE);

		this.map = game.add.tilemap('mapa');
		this.map.addTilesetImage('tiles');

		this.bgLayer = this.map.createLayer('bg'); //setando as layers do mapa
		this.groundLayer = this.map.createLayer('ground');
		this.jumpLayer = this.map.createLayer('jump'); //layer especifica para saltar a parede

		this.map.setCollisionByExclusion([9, 10, 11, 12, 17, 18, 19, 20], true, this.groundLayer); //retirando a colição dos tiles especificos
		this.map.setCollisionByExclusion([9, 10, 11, 12, 17, 18, 19, 20], true, this.jumpLayer);

		// game.physics.arcade.checkCollision.down = false;

		this.bgLayer.resizeWorld();

		this.player = game.add.sprite(100, 100, 'hero'); //adicionando e ancorando o sprite do jogador
		this.player.anchor.setTo(.5, .5);
		this.game.physics.arcade.enable(this.player); //ativando a fisica no jogador
		// player.body.collideWorldBounds = true;

		this.player.animations.add('right', [8, 9, 10, 11, 12, 13], 8, false); //setando as animações do jogador
		this.player.animations.add('left', [8, 9, 10, 11, 12, 13], 8, false);
		this.player.animations.add('jump', [14, 15, 16, 17, 18, 19, 20, 21, 22, 23], 15, false);
		this.player.animations.add('idle', [0, 1, 2, 3], 6, true);
		this.player.animations.add('dash', [24, 25, 26, 27], 6, true);

		this.player.animations.add('attack', [49, 50, 51, 52], 6, false);
		this.player.animations.add('attack2', [53, 54, 55, 56, 57, 58], 6, false);

		this.enemySpawn();

		// player.body.setSize(10, 30, 20, 5);

		this.game.physics.arcade.gravity.y = 1000; //setando a gravidade do jogo

		this.game.camera.follow(this.player); //camera do jogo seguirá o player

		this.cursors = game.input.keyboard.createCursorKeys(); //variavel responsavel por capturar os comandos do teclado
		this.jumpButton = game.input.keyboard.addKey(Phaser.Keyboard.Z); //setando o pulo para o botão 'Z'
		this.dashButton = game.input.keyboard.addKey(Phaser.Keyboard.X); //setando o dash para o botão 'X'
		this.atkButton = game.input.keyboard.addKey(Phaser.Keyboard.C); //setando o ataque para o botão 'c'

		this.atackHb = game.add.sprite(150, 250, null); //hit box do atack
		this.game.physics.arcade.enable(this.atackHb);
		this.atackHb.body.setSize(15, 25, 84, 84);
		this.atackHb.body.allowGravity = false; //A hitbox não é afetada pela gravidade e não se move (ela se movimenta com base o eixo X do player)
		this.atackHb.body.immovable = true;
		this.atackHb.body.enable = false;

		//cria um novo gamePad (plugin para o direcional "analogico")
		this.gamepad = this.game.plugins.add(Phaser.Plugin.VirtualGamepad);

		//adiciona o direcional na tela
		this.joystick = this.gamepad.addJoystick(100, 420, 1, 'gamepad');

		//Criação dos botões na tela
		this.buttonJump = this.game.add.button(300, 420, 'gamepad', null, this, 1, 0, 1, 0); // adiciona um botão, (posição em X, posição em Y, Sprite, CallBack, CallBackContext, overFrame, OutFrame, DownFrame, upFrame)
		this.buttonJump.anchor.set(0.5); //ancora o sprite na tela
		this.buttonJump.fixedToCamera = true; //deixa fixo na tela
		this.buttonJump.scale.setTo(.6, .6); //cofigura a escala do sprite
		this.buttonJump.onInputOver.add(this.jump, this); //botão em hover, chamará a função de jump
		this.buttonJump.onInputDown.add(this.jump, this); //botão precionado, chamará a função de jump


		this.buttonDash = this.game.add.button(375, 420, 'gamepad', null, this, 1, 0, 1, 0);
		this.buttonDash.anchor.set(0.5);
		this.buttonDash.fixedToCamera = true;
		this.buttonDash.scale.setTo(.6, .6);
		this.buttonDash.onInputOver.add(this.dash, this); //botão em hover, chamará a função de dash
		this.buttonDash.onInputDown.add(this.dash, this); //botão precionado, chamará a função de dash


		this.buttonATK = this.game.add.button(450, 420, 'gamepad', null, this, 1, 0, 1, 0);
		this.buttonATK.anchor.set(0.5);
		this.buttonATK.fixedToCamera = true;
		this.buttonATK.scale.setTo(.6, .6);
		this.buttonATK.onInputOver.add(this.attack, this); //botão em hover, chamará a função de attack
		this.buttonATK.onInputDown.add(this.attack, this); //botão precionado, chamará a função de attack
	},
	update: function () {

		this.game.physics.arcade.collide([this.player, enemy], this.groundLayer); //setando a colisão do player e do enemy com a layer groundLayer
		this.onWall = game.physics.arcade.collide(this.player, this.jumpLayer); //setando a colisão do player com a layer jumpLayer

		this.game.physics.arcade.collide(this.player, enemy, this.death, null, this); //se o jogador colidir com o inimigo a função 'death' é executada
		this.game.physics.arcade.collide(this.atackHb, enemy, this.enemyKill, null, this); //se o inimigo colidir com a hitbox do atack a função 'enemyKill' é executada

		this.enemyPath(); //a cada frame do jogo, essa função sera executada

		this.pathCounter += 1; //incrementa o contador de passos dos inimigos, se for igual ou maior a 100, o contador zera
		if (this.pathCounter >= 100) {
			this.pathCounter = 0;
		}

		this.player.body.velocity.x = 0; //deixa o jogador parado

		if (this.cursors.right.isDown || this.joystick.properties.right) { //se a seta direita for precionada, o player se moverá para a direita
			this.player.body.velocity.x = this.playerSpeed; //jogador se moverá de acordo com a velocidade estipulada no inicio do codigo "150"
			this.player.scale.x = 1; //define a direção do player
			if (this.player.body.blocked.down && !this.player_sword_attack) { //se o jogador estiver colidindo com o chão e não estiver realizando um ataque a animação de andar à direita será executada
				this.player.animations.play('right'); //essa condição previne que a animação de ataque não seja executada
			}
			if (this.facing != 'right') { //se o player não estiver olhando para a direita, ele passará a olhar
				this.facing = 'right';
			}
		} else if (this.cursors.left.isDown || this.joystick.properties.left) { //mesma coisa que a condição de cima, so que essa é para a esquerda :D
			this.player.body.velocity.x = -this.playerSpeed;
			this.player.scale.x = -1; //define a direção do player, dessa maneira o player muda de direção
			if (this.player.body.blocked.down && !this.player_sword_attack) {
				this.player.animations.play('left');
			}
			if (this.facing != 'left') {
				this.facing = 'left';
			}
		} else if (!this.cursors.left.isDown && !this.cursors.right.isDown && this.player.body.blocked.down && !this.player_sword_attack) {
			this.player.animations.play('idle'); //se o player estiver colidindo com o chão, não estiver realizando um ataque e não estiver precionando os botões para esquerda e direita, a animação de IDLE será executada
		}

		if (this.player.body.blocked.down) { //se o player estiver colidindo com o chão, ele pode pular
			this.canJump = true;
		}

		if (this.jumpButton.isDown) {
			this.jump();
		}

		if (this.dashButton.isDown) {
			this.dash();
		}

		if (this.dashingLeft && (this.oldPos - this.player.x < 100)) { //Dash para a esquerda. A condição entre parenses é para deixar o dash mais suave
			this.player.animations.play('dash');

			this.player.body.velocity.x = -this.dashDist; //movimenta o player para a direção e distancia do dash
			this.player.body.setSize(10, 16, 20, 20); //muda a hitbox do player
		} else {
			this.dashingLeft = false; //Ao termino do dash, ele o 'cancela'
		}
		if (this.dashingRight && (this.oldPos - this.player.x > -100)) { //mesma coisa que o de cima, so que para a direita
			this.player.animations.play('dash');
			this.player.body.velocity.x = this.dashDist;
			this.player.body.setSize(10, 16, 20, 20);

		} else {
			this.dashingRight = false;
		}

		if (this.player.body.blocked.left || this.player.body.blocked.right || this.onWall) { //impede que o player faça um dash na parede
			this.dashingLeft = false;
			this.dashingRight = false;
		}

		if (!this.dashingLeft && !this.dashingRight) {
			this.player.body.setSize(10, 30, 20, 5); //reseta o hitbox do player após realizar o dash
		}

		if (this.atkButton.isDown) { //ativa o ataque, e a sua hitbox
			if (!this.player_sword_attack && this.game.time.now > this.atkTimer && !this.dashingRight && !this.dashingLeft && !this.onWall) {
				this.player_sword_attack = true;
				this.atackHb.body.enable = true;
			}
		}

		if (this.player_sword_attack) { //executa o atack durante 400ms, depois o para
			this.atkTimer = this.game.time.now + this.playerDalay; //impõe um dalay para executar o ataque novamente
			this.attack();
			this.game.time.events.add(Phaser.Timer.SECOND * 0.4, this.attack_stop, this);
		}

	},

	dash: function () {
		if (this.game.time.now > this.dashTimer && !this.player.body.blocked.left && !this.player.body.blocked.right) {
			this.player.body.velocity.x = this.dashDist * this.player.scale.x; //distancia e direção que o player vai se deslocar
			this.dashTimer = this.game.time.now + this.playerDalay; //impõe um delay para fazer o dash novamente, 500ms
			if (this.facing != 'right') {
				this.player.body.velocity.x -= 150;
				this.oldPos = this.player.x; //pega a posição que o player executou o dash
				this.dashingRight = false;
				this.dashingLeft = true; //executa o dash para a esquerda
			} else if (this.facing != 'left') {
				this.player.body.velocity.x += 150;
				this.oldPos = this.player.x; //pega a posição que o player executou o dash
				this.dashingLeft = false;
				this.dashingRight = true; //executa o dash para a direita
			}
		}
	},

	attack: function () {
		if (!this.player_sword_attack && this.game.time.now > this.atkTimer && !this.dashingRight && !this.dashingLeft && !this.onWall) {
			this.player_sword_attack = true;
			this.atackHb.body.enable = true;
		}
		if (this.player.scale.x == -1) {
			this.dirAtack = -30; //usado para alinhar o hitbox de acordo com a direção do player
		} else {
			this.dirAtack = 0;
		}

		this.player.animations.play('attack'); //executa a animação de ataque
		this.atackHb.body.x = this.player.x + 8 + this.dirAtack; //posiciona o hitbox do ataque no eixo X e Y do player, de acordo com a direção do player
		this.atackHb.body.y = this.player.y - 10;
	},

	attack_stop: function () { //cancela o ataque e remove o hitbox dele do jogo
		this.player_sword_attack = false;
		this.atackHb.body.enable = false;
	},

	jump: function () {
		if ((this.canJump && this.player.body.blocked.down) || this.onWall && this.game.time.now > this.jumpTimer) { //se o player estiver na parede ou se puder pular
			this.jumpTimer = this.game.time.now + this.playerDalay; //impõe um delay para fazer o pulo novamente, 500ms
			this.player.animations.play('jump'); //executa a animação de pulo
			if (this.onWall) {
				this.dashTimer + this.playerDalay; //impõe um delay para executar o pulo novamente
				// player.body.velocity.x = 800 * player.scale.x * -1; //salto para trás após um pulo na parede
			}
			this.player.body.velocity.y = -this.jumpPlayer; //tamanho do pulo do jogador
			this.canJump = false; //enquanto ele estiver pulando ele não poderá pular novamente
			// this.buttonJump.frame = 0;
		}
	},

	death: function () { //mata o jogador e remove seu hitbox do jogo
		this.player.kill();
		this.player.body.enable = false;
	},

	enemySpawn: function () {
		enemy = game.add.sprite(300, 100, 'hero2'); //adicionando e ancorando o sprite do inimigo
		game.physics.arcade.enable(enemy); //ativando a fisica no inimigo
		enemy.body.collideWorldBounds = true; //inimigo pode colidir com as bordas do mundo
	},

	enemyKill: function () { //mata o inimigo
		enemy.kill();
		// this.enemySpawn();
	},

	enemyPath: function () { //contador de passos dos inimigos
		if (this.pathCounter < 50) { //se ele for menor que 50 o inimigo se moverá para a esquerda
			enemy.body.velocity.x = -200;
		} else { //se for maior o inimigo se moverá para a direita
			enemy.body.velocity.x = 200;
		}
	},

	render: function () {

		game.debug.body(this.player); //hitbox do player

		if (this.atackHb.body.enable) {
			game.debug.body(this.atackHb);
		} //hitbox do atack
	}
}