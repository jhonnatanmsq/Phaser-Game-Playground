var game = new Phaser.Game(500, 500, Phaser.CANVAS, 'phaser-example', { preload: preload, create: create, update: update, render: render });

function preload() {
	game.load.tilemap('mapa', './assets/map.json', null, Phaser.Tilemap.TILED_JSON);  //Json do mapeamento da fase
	game.load.image('tiles', './assets/tiles.png'); //tileset do mapa
	game.load.spritesheet('hero', './assets/hero2.png', 50, 37); //sprite do playerSpeed
	game.load.spritesheet('hero2', './assets/hero.png', 50, 37); //sprite do inimigo
}

var facing = 'right'; //o player começa olhando para a direita
var jumpTimer = 0;
var cursors;
var jumpButton;
var dashTimer = 0;
var atkTimer = 0;
var oldPos;
var dashing, dashingLeft, dashingRight;
var player_sword_attack = false;
var canJump = true;
var onWall = false;
var num;
var pathCounter = 0;

var dashVel = 1500; //definindo a velocidade do Dash
var playerSpeed = 150; //definindo a velocidade do player
var dashDist = 500; //definindo a distancia que o dash vai percorrer
var playerDalay = 500; //Dalay para o player executaras ações de pular, atacar e Dash
var jumpPlayer = 350; //definindo o tamanho do pulo do player
	

function create() {		
	game.physics.startSystem(Phaser.Physics.ARCADE);
	
	map = game.add.tilemap('mapa');
	map.addTilesetImage('tiles');
	
	bgLayer = map.createLayer('bg'); //setando as layers do mapa
	groundLayer = map.createLayer('ground');
	jumpLayer = map.createLayer('jump'); //layer especifica para saltar a parede
	
	map.setCollisionByExclusion([9, 10, 11, 12, 17, 18, 19, 20], true, groundLayer); //retirando a colição dos tiles especificos
	map.setCollisionByExclusion([9, 10, 11, 12, 17, 18, 19, 20], true, jumpLayer);
	
	// game.physics.arcade.checkCollision.down = false;
	
	bgLayer.resizeWorld();
	
	player = game.add.sprite(100, 100, 'hero'); //adicionando e ancorando o sprite do jogador
	player.anchor.setTo(.5,.5);
	game.physics.arcade.enable(player); //ativando a fisica no jogador
	// player.body.collideWorldBounds = true;
	
	player.animations.add('right', [8, 9, 10, 11, 12, 13], 8, false); //setando as animações do jogador
	player.animations.add('left', [8, 9, 10, 11, 12, 13], 8, false);
	player.animations.add('jump', [14, 15, 16, 17, 18, 19, 20, 21, 22, 23], 15, false);
	player.animations.add('idle', [0,1,2,3], 6, true);
	player.animations.add('dash', [24, 25, 26, 27], 6, true);
	
	player.animations.add('attack', [49, 50, 51, 52], 6, false);
	player.animations.add('attack2', [53, 54, 55, 56, 57, 58], 6, false);
	
	enemy = game.add.sprite(300, 100, 'hero2');	//adicionando e ancorando o sprite do inimigo
	game.physics.arcade.enable(enemy); //ativando a fisica no inimigo
	enemy.body.collideWorldBounds = true; //inimigo pode colidir com as bordas do mundo

	
	// player.body.setSize(10, 30, 20, 5);	
	
	game.physics.arcade.gravity.y = 1000; //setando a gravidade do jogo
	
	game.camera.follow(player); //camera do jogo seguirá o player
	
	cursors = game.input.keyboard.createCursorKeys(); //variavel responsavel por capturar os comandos do teclado
	jumpButton = game.input.keyboard.addKey(Phaser.Keyboard.Z); //setando o pulo para o botão 'Z'
	dashButton = game.input.keyboard.addKey(Phaser.Keyboard.X); //setando o dash para o botão 'X'
	atkButton = game.input.keyboard.addKey(Phaser.Keyboard.C); //setando o ataque para o botão 'c'
	
	atackHb = game.add.sprite(150, 250, null); //hit box do atack
	game.physics.arcade.enable(atackHb);
	atackHb.body.setSize(15, 25, 84, 84);
	atackHb.body.allowGravity = false; //A hitbox não é afetada pela gravidade e não se move (ela se movimenta com base o eixo X do player)
	atackHb.body.immovable = true;
	atackHb.body.enable = false;
}
function update() {
	
	game.physics.arcade.collide([player, enemy], groundLayer); //setando a colisão do player e do enemy com a layer groundLayer
	onWall = game.physics.arcade.collide(player, jumpLayer); //setando a colisão do player com a layer jumpLayer
	
	game.physics.arcade.collide(player, enemy, death, null, this); //se o jogador colidir com o inimigo a função 'death' é executada
	game.physics.arcade.collide(atackHb, enemy, enemyKill, null, this); //se o inimigo colidir com a hitbox do atack a função 'enemyKill' é executada
	
	enemyPath(); //a cada frame do jogo, essa função sera executada

	pathCounter += 1; //incrementa o contador de passos dos inimigos, se for igual ou maior a 100, o contador zera
	if(pathCounter >= 100){
		pathCounter = 0;
	}
	
	player.body.velocity.x = 0;	//deixa o jogador parado
	
	if (cursors.right.isDown){ //se a seta direita for precionada, o player se moverá para a direita
		player.body.velocity.x = playerSpeed;	 //jogador se moverá de acordo com a velocidade estipulada no inicio do codigo "150"	
		player.scale.x = 1; //define a direção do player
		if (player.body.blocked.down && !player_sword_attack) { //se o jogador estiver colidindo com o chão e não estiver realizando um ataque a animação de andar à direita será executada
			player.animations.play('right');					//essa condição previne que a animação de ataque não seja executada
		}
		if (facing != 'right'){ //se o player não estiver olhando para a direita, ele passará a olhar
			facing = 'right';
		}
	}else if (cursors.left.isDown){ //mesma coisa que a condição de cima, so que essa é para a esquerda :D 
		player.body.velocity.x = -playerSpeed;		
		player.scale.x = -1; //define a direção do player, dessa maneira o player muda de direção
		if (player.body.blocked.down && !player_sword_attack) {
			player.animations.play('left');	
		}			
		if (facing != 'left'){						
			facing = 'left';
		}
	}else if (!cursors.left.isDown && !cursors.right.isDown && player.body.blocked.down && !player_sword_attack){ 
		player.animations.play('idle'); //se o player estiver colidindo com o chão, não estiver realizando um ataque e não estiver precionando os botões para esquerda e direita, a animação de IDLE será executada
    }	
	
	if(player.body.blocked.down){ //se o player estiver colidindo com o chão, ele pode pular
		canJump = true;
	}		
	
	if (jumpButton.isDown && game.time.now > jumpTimer){ 
		jumpTimer = game.time.now + playerDalay; //impõe um delay para fazer o pulo novamente, 500ms
		jump();
	}
	
	if (dashButton.isDown && game.time.now > dashTimer  && !player.body.blocked.left && !player.body.blocked.right)	{		
		dash();
		player.body.velocity.x = dashDist * player.scale.x; //distancia e direção que o player vai se deslocar
		dashTimer = game.time.now + playerDalay; //impõe um delay para fazer o dash novamente, 500ms
	}
	
		
	if ( dashingLeft && (oldPos - player.x < 100)  ) {  //Dash para a esquerda. A condição entre parenses é para deixar o dash mais suave 
		player.animations.play('dash'); 
		player.body.velocity.x = -dashDist;  //movimenta o player para a direção e distancia do dash
		player.body.setSize(27, 16, 14, 20); //muda a hitbox do player
	} else {  
		dashingLeft = false;	//Ao termino do dash, ele o 'cancela'
	}  
	if (dashingRight && ( oldPos - player.x > -100)  ) { //mesma coisa que o de cima, so que para a direita
		player.animations.play('dash');
		player.body.setSize(27, 16, 14, 20);	
		player.body.velocity.x = dashDist;  
		 
	} else {    
		dashingRight = false; 
	}
	
	if(player.body.blocked.left || player.body.blocked.right || onWall){	//impede que o player faça um dash na parede
		dashingLeft = false;  
		dashingRight = false;		
	}
	
	if(!dashingLeft && !dashingRight){ 
		player.body.setSize(10, 30, 20, 5);	//reseta o hitbox do player após realizar o dash
	}
	
	
	if (atkButton.isDown) { //ativa o ataque, e a sua hitbox
		if (!player_sword_attack && game.time.now > atkTimer && !dashingRight && !dashingLeft && !onWall ) {
			player_sword_attack = true;
			atackHb.body.enable = true;
		}
	}
	
     if (player_sword_attack) { //executa o atack durante 400ms, depois o para
		atkTimer = game.time.now + playerDalay; //impõe um dalay para executar o ataque novamente
        attack();
        game.time.events.add(Phaser.Timer.SECOND * 0.4, attack_stop, this);
	}	
	
}

function dash() {  
	if (facing != 'right'){			
		oldPos = player.x;  //pega a posição que o player executou o dash
		dashingRight = false; 
		dashingLeft = true; //executa o dash para a esquerda
	} else if(facing != 'left'){
		oldPos = player.x;  //pega a posição que o player executou o dash
		dashingLeft = false;  
		dashingRight = true; //executa o dash para a direita
	}
}

function attack() {
	if(player.scale.x == -1){
		var dirAtack = -30; //usado para alinhar o hitbox de acordo com a direção do player 
	}else {
		var dirAtack = 0;
	}
	
	player.animations.play('attack'); //executa a animação de ataque
	atackHb.body.x = player.x + 8 + dirAtack; //posiciona o hitbox do ataque no eixo X e Y do player, de acordo com a direção do player
	atackHb.body.y = player.y - 10;
}
function attack_stop() { //cancela o ataque e remove o hitbox dele do jogo
    player_sword_attack = false;
	atackHb.body.enable = false;
}

function jump() {
	if((canJump && player.body.blocked.down) || onWall){ //se o player estiver na parede ou se puder pular
		player.animations.play('jump'); //executa a animação de pulo
		if(onWall){
			dashTimer + playerDalay; //impõe um delay para executar o pulo novamente
			// player.body.velocity.x = 800 * player.scale.x * -1; //salto para trás após um pulo na parede
		}
		player.body.velocity.y = -jumpPlayer; //tamanho do pulo do jogador
		canJump = false; //enquanto ele estiver pulando ele não poderá pular novamente
	}
}

function death(){ //mata o jogador e remove seu hitbox do jogo
	player.kill();
	player.body.enable = false;
}

function enemyKill(){ //mata o inimigo
	 enemy.kill();
}

function enemyPath() { //contador de passos dos inimigos
  if (pathCounter < 50)  { //se ele for menor que 50 o inimigo se moverá para a esquerda
	enemy.body.velocity.x = -200;
  } else { 				  //se for maior o inimigo se moverá para a direita
	enemy.body.velocity.x = 200;
  }
}

function render() {

    game.debug.body(player); //hitbox do player
	
	if(atackHb.body.enable){game.debug.body(atackHb);} //hitbox do atack
}
