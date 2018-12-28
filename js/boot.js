var boot = function (game) {};

//variaveis do jogo
this.game;

//instâncias das cenas do jogo
window.onload = function () {
	this.game = new Phaser.Game(500, 500, Phaser.CANVAS, "");
	this.game.state.add("PlayGame", playGame);
	this.game.state.add("Boot", boot);
	//game.state.add("GameTitle", gameTitle);
	//game.state.add("GameOver", GameOver);
	this.game.state.start("Boot");
}

//O boot vai carregar todos os assets e configurações necessarias para iniciar o jogo
boot.prototype = {
	preload: function () {
		this.game.scale.scaleMode = Phaser.ScaleManager.SHOW_ALL; //modo de escala que mostra o jogo inteiro enquanto mantém as proporções
		// game.scale.setScreenSize = true;
		// game.scale.pageAlignHorizontally = true;
		// game.scale.pageAlignVertically = true;
		// game.stage.backgroundColor = 0xFFFFFF;
	},
	create: function () {
		this.game.state.start("PlayGame");
	}
}