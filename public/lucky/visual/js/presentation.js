// Visual functions imported from imma-luckysix. No API, ticket, payout or wallet code.
var ballAssets=[{"big":"assets/item_ball_b_1.png","reveal":"assets/item_ball_r_1.png","drum":"assets/item_ball_1.png"},{"big":"assets/item_ball_b_2.png","reveal":"assets/item_ball_r_2.png","drum":"assets/item_ball_2.png"},{"big":"assets/item_ball_b_3.png","reveal":"assets/item_ball_r_3.png","drum":"assets/item_ball_3.png"},{"big":"assets/item_ball_b_4.png","reveal":"assets/item_ball_r_4.png","drum":"assets/item_ball_4.png"},{"big":"assets/item_ball_b_5.png","reveal":"assets/item_ball_r_5.png","drum":"assets/item_ball_5.png"},{"big":"assets/item_ball_b_6.png","reveal":"assets/item_ball_r_6.png","drum":"assets/item_ball_6.png"},{"big":"assets/item_ball_b_7.png","reveal":"assets/item_ball_r_7.png","drum":"assets/item_ball_7.png"},{"big":"assets/item_ball_b_8.png","reveal":"assets/item_ball_r_8.png","drum":"assets/item_ball_8.png"}];
var gameSettings={"colors":["#FB3400","#3CD725","#006BEE","#902BAF","#9D7000","#FFE927","#FF8200","#333333"],"drumBallRadius":30,"revealBallRadius":48,"bigBallRadius":226,"lang":"ht","numbersBetOptions":[50,100,250,500,1000],"specialBetOptions":[[50,75,100,250,1000],[50,75,100,250,1000],[50,75,100,250,1000],[50,75,100,250,1000],[50,75,100,250,1000],[50,75,100,250,1000]],"revealSpeed":0.5,"delaySpeed":0.2,"winSpeed":0.5,"prizesSettings":{"numbers":[10000,7500,3000,1500,1000,500,300,200,150,100,70,65,60,55,50,35,30,25,20,15,10,9,8,7,6,5,4,3,2,1],"totalWinRate":[1,0.85,0.75,0.66,0.6],"specials":[[1.8,1.8],[1.8,1.8],[7.2,3.6,1.8],[7.2,3.6,1.8],[1.8,1.8],[1.8,1.8]]}};
var textDisplay={"currency":"","colors":["ROUJ","VÈT","BLE","VYOLÈT","MAWON","JÒN","ORANJ","NWA"],"betOptions":["NIMEWO","REZILTA ESPESYAL"],"selectNumbers":"CHWAZI NIMEWO","selectSpecial":"CHWAZI REZILTA ESPESYAL","special1":"Premye boul mwens oswa plis 24.5","special2":"Total boul anvan se mwens oswa plis 122.5","special3":"Premye koulè boul (Chwazi 1, 2 oswa 4 koulè)","special4":"Dènye koulè boul (Chwazi 1, 2 oswa 4 koulè)","special5":"Premye boul se pafè oswa enpè","special6":"Plis boul se pafè oswa enpè","bet":"PARI","listBet":"PARI : ","listGame":"JWÈT : ","listForWin":"POU GENEYEN : ","listWin":"GENEYEN : ","listTypeNumbers":"NIMEWO","listTypeSpecials":["PREMYE -24.5+","PRETOTAL -122.5+","PREMYE KOULÈ","DÈNYE KOULÈ","PREMYE ENPÈ | PÈ","PLIS ENPÈ | PÈ"],"drawCompleted":"TIRAGE FINI","specialResults":"REZILTA ESPESYAL","firstBallOverUnder":"PREMYE BOUL\nMWENS | PLIS","firstBallColor":"PREMYE BOUL\nKOULÈ","firstBallEvenOdd":"PREMYE BOUL\nENPÈ | PÈ","preballsOverUnder":"TOTAL BOUL ANVAN\nMWENS | PLIS","lastBallColor":"DÈNYE BOUL\nKOULÈ","moreBallsEvenOdd":"PLIS BOUL\nENPÈ | PÈ","preballs":"BOUL ANVAN","bonusBalls":"BONIS BOUL","underOver":["MWENS","PLIS"],"evenOdd":["ENPÈ","PÈ"],"balances":"SÒLD","totalBet":"TOTAL PARI","totalWin":"TOTAL GENEYEN","exitTitle":"SOTI JWÈT","exitMessage":"ESKE OU SÈTEN OU\nVLE KITE JWÈT LA?","share":"PATAJE PWOFIL OU:","resultTitle":"JWÈ FINI","resultDescTitle":"OU GENYEN YON TOTAL DE","resultDesc":"[NUMBER]"};
var gameData={"paused":false,"drawing":false,"result":false,"typeIndex":0,"specialIndex":0,"betIndex":0,"numbers":[],"revealNumbers":[],"bonusNumbers":[],"colors":[[1,9,17,25,33,41],[2,10,18,26,34,42],[3,11,19,27,35,43],[4,12,20,28,36,44],[5,13,21,29,37,45],[6,14,22,30,38,46],[7,15,23,31,39,47],[8,16,24,32,40,48]]};
var playerData={bets:[],totalWin:0,balance:0};
var rotateData={"speed":0.1,"normalSpeed":0.1,"revealSpeed":0.3,"angle":0,"depth":10,"scale":0.95,"radiusX":0,"radiusY":85};
var curPage='game';
function createBall(size, number){
	var colorIndex = -1;
	for(var n=0; n<gameData.colors.length; n++){
		if(gameData.colors[n].indexOf(number) != -1){
			colorIndex = n;
		}
	}

	var newBall = new createjs.Container();
	newBall.colorIndex = colorIndex;
	var newBg = new createjs.Bitmap(loader.getResult(size+colorIndex));
	centerReg(newBg);

	if(size == 'ballReveal'){
		var newNumber = new createjs.Text();
		newNumber.font = "20px bebasregular";
		newNumber.color = '#000';
		newNumber.textAlign = "center";
		newNumber.textBaseline='alphabetic';
		newNumber.text = number;
		newNumber.y = 8;

		newBall.addChild(newBg, newNumber);
	}else if(size == 'ballDrum'){
		newBall.tween = {};
		var itemBallH = new createjs.Bitmap(loader.getResult('itemBallH'));
		centerReg(itemBallH);

		var bgBall = new createjs.Bitmap(loader.getResult('itemBallWhite'));
		bgBall.regX = gameSettings.drumBallRadius/2;
		bgBall.regY = gameSettings.drumBallRadius/2;

		var ballMask = new createjs.Shape();
		ballMask.graphics.beginFill('red').drawCircle(0, 0, gameSettings.drumBallRadius/2);
		bgBall.mask = ballMask;

		var newNumber = new createjs.Text();
		newNumber.font = "20px bebasregular";
		newNumber.color = '#000';
		newNumber.textAlign = "center";
		newNumber.textBaseline='alphabetic';
		newNumber.y = 8;

		newBall.rotation = randomIntFromInterval(-45,45);
		newBall.bgBall = bgBall;
		newBall.addChild(newBg, bgBall, itemBallH, newNumber);
	}else if(size == 'ballBig'){
		newBall.tween = {};
		var itemBallH = new createjs.Bitmap(loader.getResult('itemBallH'));
		centerReg(itemBallH);

		var bgBall = new createjs.Container();
		var bgBallWhite = new createjs.Bitmap(loader.getResult('itemBallWhiteB'));
		bgBallWhite.regX = gameSettings.bigBallRadius/2;
		bgBallWhite.regY = gameSettings.bigBallRadius/2;

		var ballMask = new createjs.Shape();
		ballMask.graphics.beginFill('red').drawCircle(0, 0, gameSettings.bigBallRadius/2);
		bgBall.mask = ballMask;
		
		var newNumber = new createjs.Text();
		newNumber.font = "100px bebasregular";
		newNumber.color = '#000';
		newNumber.textAlign = "center";
		newNumber.textBaseline='alphabetic';
		newNumber.y = 35;
		newNumber.text = number;

		bgBall.addChild(bgBallWhite, newNumber);

		newBall.rotation = randomIntFromInterval(-45,45);
		newBall.bgBall = bgBall;
		newBall.addChild(newBg, bgBall);
	}

	return newBall;
}

function resetDrawResult(){
	gameData.draw = {
		odd:0,
		even:0,
		preballsSum:0,
		colors:[0,0,0,0,0,0,0,0],
		firstOverUnder:false,
		firstEvenOdd:false,
		preSumOverUnder:false,
		moreEvenOdd:false,
		firstColor:-1,
		lastColor:-1,
	}
}

function resizeGameLayout(){
	if(viewport.isLandscape){
		tableSummaryContainer.visible = true;
		tableSummaryContainerP.visible = false;

		statusContainer.x = canvasW/2;
		statusContainer.y = canvasH/100 * 84;

		tableBetContainer.x = canvasW/100 * 38;
		tableBetContainer.y = canvasH/100 * 50;

		betTypeContainer.x = canvasW/2;
		betTypeContainer.y = canvasH/100 * 16;

		tableSummaryAllContainer.x = canvasW/100 * 73;
		tableSummaryAllContainer.y = canvasH/2;

		tableResultContainer.x = canvasW/100 * 38;
		tableResultContainer.y = canvasH/2;

		drawDrumContainer.x = drawDrumBallContainer.x = itemBgDrum.x = canvasW/2;
		drawDrumContainer.y = drawDrumBallContainer.y = itemBgDrum.y = canvasH/100 * 37;

		$.draw['placed' + 2].x = drawDrumContainer.x;
		$.draw['placed' + 2].y = drawDrumContainer.y - 145;
		$.draw['bonus' + 2].x = drawDrumContainer.x;
		$.draw['bonus' + 2].y = drawDrumContainer.y - 145;
		$.draw['placedGradient' + 2].visible = false;
		$.draw['drop' + 2].x = $.draw['drop' + 2].ballMask.x = drawDrumContainer.x;
		$.draw['drop' + 2].y = $.draw['drop' + 2].ballMask.y = drawDrumContainer.y - 145;

		$.draw['placed' + 1].x = drawDrumContainer.x - 58;
		$.draw['placed' + 1].y = drawDrumContainer.y - 132;
		$.draw['bonus' + 1].x = drawDrumContainer.x - 58;
		$.draw['bonus' + 1].y = drawDrumContainer.y - 132;
		$.draw['placedGradient' + 1].visible = false;
		$.draw['drop' + 1].x = $.draw['drop' + 1].ballMask.x = drawDrumContainer.x - 58;
		$.draw['drop' + 1].y = $.draw['drop' + 1].ballMask.y = drawDrumContainer.y - 132;

		$.draw['placed' + 0].x = drawDrumContainer.x - 107;
		$.draw['placed' + 0].y = drawDrumContainer.y - 95;
		$.draw['bonus' + 0].x = drawDrumContainer.x - 107;
		$.draw['bonus' + 0].y = drawDrumContainer.y - 95;
		$.draw['placedGradient' + 0].visible = false;
		$.draw['drop' + 0].x = $.draw['drop' + 0].ballMask.x = drawDrumContainer.x - 107;
		$.draw['drop' + 0].y = $.draw['drop' + 0].ballMask.y = drawDrumContainer.y - 95;

		$.draw['placed' + 3].x = drawDrumContainer.x + 58;
		$.draw['placed' + 3].y = drawDrumContainer.y - 132;
		$.draw['bonus' + 3].x = drawDrumContainer.x + 58;
		$.draw['bonus' + 3].y = drawDrumContainer.y - 132;
		$.draw['placedGradient' + 3].visible = false;
		$.draw['drop' + 3].x = $.draw['drop' + 3].ballMask.x = drawDrumContainer.x + 58;
		$.draw['drop' + 3].y = $.draw['drop' + 3].ballMask.y = drawDrumContainer.y - 132;

		$.draw['placed' + 4].x = drawDrumContainer.x + 107;
		$.draw['placed' + 4].y = drawDrumContainer.y - 95;
		$.draw['bonus' + 4].x = drawDrumContainer.x + 107;
		$.draw['bonus' + 4].y = drawDrumContainer.y - 95;
		$.draw['placedGradient' + 4].visible = false;
		$.draw['drop' + 4].x = $.draw['drop' + 4].ballMask.x = drawDrumContainer.x + 107;
		$.draw['drop' + 4].y = $.draw['drop' + 4].ballMask.y = drawDrumContainer.y - 95;

		var posData = {x:canvasW/100 * 15, y:canvasH/100 * 18, spaceX:100, spaceY:73, textX:38};
		for(var n=5; n<12; n++){
			$.draw['placed' + n].x = posData.x;
			$.draw['placed' + n].y = posData.y;
			$.draw['bonus' + n].x = posData.x;
			$.draw['bonus' + n].y = posData.y;
			$.draw['placedGradient' + n].x = posData.x;
			$.draw['placedGradient' + n].y = posData.y;
			$.draw['drop' + n].x = posData.x;
			$.draw['drop' + n].y = posData.y;
			$.draw['drop' + n].ballMask.x = posData.x;
			$.draw['drop' + n].ballMask.y = posData.y;
			$.draw['prize' + n].x = posData.x + posData.textX;
			$.draw['prize' + n].y = posData.y + 8;
			posData.y += posData.spaceY;
		}

		posData = {x:canvasW/100 * 28, y:canvasH/100 * 37, spaceX:100, spaceY:73, textX:38};
		for(var n=12; n<17; n++){
			$.draw['placed' + n].x = posData.x;
			$.draw['placed' + n].y = posData.y;
			$.draw['bonus' + n].x = posData.x;
			$.draw['bonus' + n].y = posData.y;
			$.draw['placedGradient' + n].x = posData.x;
			$.draw['placedGradient' + n].y = posData.y;
			$.draw['drop' + n].x = posData.x;
			$.draw['drop' + n].y = posData.y;
			$.draw['drop' + n].ballMask.x = posData.x;
			$.draw['drop' + n].ballMask.y = posData.y;
			$.draw['prize' + n].x = posData.x + posData.textX;
			$.draw['prize' + n].y = posData.y + 8;
			posData.y += posData.spaceY;
		}

		posData = {x:canvasW/100 * 40, y:canvasH/100 * 56.5, spaceX:100, spaceY:73, textX:38};
		for(var n=17; n<20; n++){
			$.draw['placed' + n].x = posData.x;
			$.draw['placed' + n].y = posData.y;
			$.draw['bonus' + n].x = posData.x;
			$.draw['bonus' + n].y = posData.y;
			$.draw['placedGradient' + n].x = posData.x;
			$.draw['placedGradient' + n].y = posData.y;
			$.draw['drop' + n].x = posData.x;
			$.draw['drop' + n].y = posData.y;
			$.draw['drop' + n].ballMask.x = posData.x;
			$.draw['drop' + n].ballMask.y = posData.y;
			$.draw['prize' + n].x = posData.x + posData.textX;
			$.draw['prize' + n].y = posData.y + 8;
			posData.y += posData.spaceY;
		}

		posData = {x:canvasW/100 * 60, y:canvasH/100 * 56.5, spaceX:100, spaceY:73, textX:38};
		for(var n=20; n<23; n++){
			$.draw['placed' + n].x = posData.x;
			$.draw['placed' + n].y = posData.y;
			$.draw['bonus' + n].x = posData.x;
			$.draw['bonus' + n].y = posData.y;
			$.draw['placedGradient' + n].x = posData.x;
			$.draw['placedGradient' + n].y = posData.y;
			$.draw['drop' + n].x = posData.x;
			$.draw['drop' + n].y = posData.y;
			$.draw['drop' + n].ballMask.x = posData.x;
			$.draw['drop' + n].ballMask.y = posData.y;
			$.draw['prize' + n].x = posData.x - posData.textX;
			$.draw['prize' + n].y = posData.y + 8;
			posData.y += posData.spaceY;
		}

		posData = {x:canvasW/100 * 72, y:canvasH/100 * 37, spaceX:100, spaceY:73, textX:38};
		for(var n=23; n<28; n++){
			$.draw['placed' + n].x = posData.x;
			$.draw['placed' + n].y = posData.y;
			$.draw['bonus' + n].x = posData.x;
			$.draw['bonus' + n].y = posData.y;
			$.draw['placedGradient' + n].x = posData.x;
			$.draw['placedGradient' + n].y = posData.y;
			$.draw['drop' + n].x = posData.x;
			$.draw['drop' + n].y = posData.y;
			$.draw['drop' + n].ballMask.x = posData.x;
			$.draw['drop' + n].ballMask.y = posData.y;
			$.draw['prize' + n].x = posData.x - posData.textX;
			$.draw['prize' + n].y = posData.y + 8;
			posData.y += posData.spaceY;
		}

		posData = {x:canvasW/100 * 85, y:canvasH/100 * 18, spaceX:100, spaceY:73, textX:38};
		for(var n=28; n<35; n++){
			$.draw['placed' + n].x = posData.x;
			$.draw['placed' + n].y = posData.y;
			$.draw['bonus' + n].x = posData.x;
			$.draw['bonus' + n].y = posData.y;
			$.draw['placedGradient' + n].x = posData.x;
			$.draw['placedGradient' + n].y = posData.y;
			$.draw['drop' + n].x = posData.x;
			$.draw['drop' + n].y = posData.y;
			$.draw['drop' + n].ballMask.x = posData.x;
			$.draw['drop' + n].ballMask.y = posData.y;
			$.draw['prize' + n].x = posData.x - posData.textX;
			$.draw['prize' + n].y = posData.y + 8;
			posData.y += posData.spaceY;
		}

		buttonOverview.x = canvasW/2;
		buttonOverview.y = canvasW/100 * 10;

		buttonDrawResult.x = canvasW/2;
		buttonDrawResult.y = canvasW/100 * 30;
	}else{
		tableSummaryContainer.visible = false;
		tableSummaryContainerP.visible = true;

		statusContainer.x = canvasW/2;
		statusContainer.y = canvasH/100 * 88;

		tableBetContainer.x = canvasW/2;
		tableBetContainer.y = canvasH/100 * 37;

		betTypeContainer.x = canvasW/2;
		betTypeContainer.y = canvasH/100 * 11;

		tableSummaryAllContainer.x = canvasW/2;
		tableSummaryAllContainer.y = canvasH/100 * 73;

		tableResultContainer.x = canvasW/2;
		tableResultContainer.y = canvasH/100 * 37;

		drawDrumContainer.x = drawDrumBallContainer.x = itemBgDrum.x = canvasW/2;
		drawDrumContainer.y = drawDrumBallContainer.y = itemBgDrum.y = canvasH/100 * 28;

		$.draw['placed' + 2].x = drawDrumContainer.x;
		$.draw['placed' + 2].y = drawDrumContainer.y - 145;
		$.draw['bonus' + 2].x = drawDrumContainer.x;
		$.draw['bonus' + 2].y = drawDrumContainer.y - 145;
		$.draw['placedGradient' + 2].visible = false;
		$.draw['drop' + 2].x = $.draw['drop' + 2].ballMask.x = drawDrumContainer.x;
		$.draw['drop' + 2].y = $.draw['drop' + 2].ballMask.y = drawDrumContainer.y - 145;

		$.draw['placed' + 1].x = drawDrumContainer.x - 58;
		$.draw['placed' + 1].y = drawDrumContainer.y - 132;
		$.draw['bonus' + 1].x = drawDrumContainer.x - 58;
		$.draw['bonus' + 1].y = drawDrumContainer.y - 132;
		$.draw['placedGradient' + 1].visible = false;
		$.draw['drop' + 1].x = $.draw['drop' + 1].ballMask.x = drawDrumContainer.x - 58;
		$.draw['drop' + 1].y = $.draw['drop' + 1].ballMask.y = drawDrumContainer.y - 132;

		$.draw['placed' + 0].x = drawDrumContainer.x - 107;
		$.draw['placed' + 0].y = drawDrumContainer.y - 95;
		$.draw['bonus' + 0].x = drawDrumContainer.x - 107;
		$.draw['bonus' + 0].y = drawDrumContainer.y - 95;
		$.draw['placedGradient' + 0].visible = false;
		$.draw['drop' + 0].x = $.draw['drop' + 0].ballMask.x = drawDrumContainer.x - 107;
		$.draw['drop' + 0].y = $.draw['drop' + 0].ballMask.y = drawDrumContainer.y - 95;

		$.draw['placed' + 3].x = drawDrumContainer.x + 58;
		$.draw['placed' + 3].y = drawDrumContainer.y - 132;
		$.draw['bonus' + 3].x = drawDrumContainer.x + 58;
		$.draw['bonus' + 3].y = drawDrumContainer.y - 132;
		$.draw['placedGradient' + 3].visible = false;
		$.draw['drop' + 3].x = $.draw['drop' + 3].ballMask.x = drawDrumContainer.x + 58;
		$.draw['drop' + 3].y = $.draw['drop' + 3].ballMask.y = drawDrumContainer.y - 132;

		$.draw['placed' + 4].x = drawDrumContainer.x + 107;
		$.draw['placed' + 4].y = drawDrumContainer.y - 95;
		$.draw['bonus' + 4].x = drawDrumContainer.x + 107;
		$.draw['bonus' + 4].y = drawDrumContainer.y - 95;
		$.draw['placedGradient' + 4].visible = false;
		$.draw['drop' + 4].x = $.draw['drop' + 4].ballMask.x = drawDrumContainer.x + 107;
		$.draw['drop' + 4].y = $.draw['drop' + 4].ballMask.y = drawDrumContainer.y - 95;

		var posData = {x:canvasW/100 * 17, y:canvasH/100 * 15, spaceX:100, spaceY:73, textX:38};
		for(var n=5; n<15; n++){
			$.draw['placed' + n].x = posData.x;
			$.draw['placed' + n].y = posData.y;
			$.draw['bonus' + n].x = posData.x;
			$.draw['bonus' + n].y = posData.y;
			$.draw['placedGradient' + n].x = posData.x;
			$.draw['placedGradient' + n].y = posData.y;
			$.draw['drop' + n].x = posData.x;
			$.draw['drop' + n].y = posData.y;
			$.draw['drop' + n].ballMask.x = posData.x;
			$.draw['drop' + n].ballMask.y = posData.y;
			$.draw['prize' + n].x = posData.x + posData.textX;
			$.draw['prize' + n].y = posData.y + 8;
			posData.y += posData.spaceY;
		}

		posData = {x:canvasW/100 * 36, y:canvasH/100 * 50, spaceX:100, spaceY:73, textX:38};
		for(var n=15; n<20; n++){
			$.draw['placed' + n].x = posData.x;
			$.draw['placed' + n].y = posData.y;
			$.draw['bonus' + n].x = posData.x;
			$.draw['bonus' + n].y = posData.y;
			$.draw['placedGradient' + n].x = posData.x;
			$.draw['placedGradient' + n].y = posData.y;
			$.draw['drop' + n].x = posData.x;
			$.draw['drop' + n].y = posData.y;
			$.draw['drop' + n].ballMask.x = posData.x;
			$.draw['drop' + n].ballMask.y = posData.y;
			$.draw['prize' + n].x = posData.x + posData.textX;
			$.draw['prize' + n].y = posData.y + 8;
			posData.y += posData.spaceY;
		}

		posData = {x:canvasW/100 * 64, y:canvasH/100 * 50, spaceX:100, spaceY:73, textX:38};
		for(var n=20; n<25; n++){
			$.draw['placed' + n].x = posData.x;
			$.draw['placed' + n].y = posData.y;
			$.draw['bonus' + n].x = posData.x;
			$.draw['bonus' + n].y = posData.y;
			$.draw['placedGradient' + n].x = posData.x;
			$.draw['placedGradient' + n].y = posData.y;
			$.draw['drop' + n].x = posData.x;
			$.draw['drop' + n].y = posData.y;
			$.draw['drop' + n].ballMask.x = posData.x;
			$.draw['drop' + n].ballMask.y = posData.y;
			$.draw['prize' + n].x = posData.x - posData.textX;
			$.draw['prize' + n].y = posData.y + 8;
			posData.y += posData.spaceY;
		}

		posData = {x:canvasW/100 * 83, y:canvasH/100 * 15, spaceX:100, spaceY:73, textX:38};
		for(var n=25; n<35; n++){
			$.draw['placed' + n].x = posData.x;
			$.draw['placed' + n].y = posData.y;
			$.draw['bonus' + n].x = posData.x;
			$.draw['bonus' + n].y = posData.y;
			$.draw['placedGradient' + n].x = posData.x;
			$.draw['placedGradient' + n].y = posData.y;
			$.draw['drop' + n].x = posData.x;
			$.draw['drop' + n].y = posData.y;
			$.draw['drop' + n].ballMask.x = posData.x;
			$.draw['drop' + n].ballMask.y = posData.y;
			$.draw['prize' + n].x = posData.x - posData.textX;
			$.draw['prize' + n].y = posData.y + 8;
			posData.y += posData.spaceY;
		}

		buttonOverview.x = canvasW/2;
		buttonOverview.y = canvasW/100 * 15;

		buttonDrawResult.x = canvasW/2;
		buttonDrawResult.y = canvasW/100 * 52;
	}
}

function revealBall(){
	var newRotate = randomIntFromInterval(-180,180);
	TweenMax.to(drawDrumBallsContainer, 3, {rotation:newRotate, ease:Expo.easeOut, overwrite:true});

	drawDrumBallContainer.removeAllChildren();
	TweenMax.to(itmDrumHole, gameSettings.revealSpeed, {delay:gameSettings.revealSpeed, rotation:360, overwrite:true, ease:Sine.easeOut, onStart:function(){
		playSound('soundHover');
	}, onComplete:function(){
		itmDrumHole.rotation = 0;
	}});

	var ballNumber = gameData.revealNumbers[gameData.revealIndex];
	TweenMax.to(drawDrumContainer, gameSettings.revealSpeed * 2, {overwrite:true, onComplete:function(){
		playSound('soundPipe');
		var newBall = createBall('ballBig', ballNumber);
		newBall.scaleX = newBall.scaleY = .2;
		newBall.y = 150;

		newBall.bgBall.x = randomIntFromInterval(gameSettings.bigBallRadius,-gameSettings.bigBallRadius);
		newBall.bgBall.y = randomIntFromInterval(gameSettings.bigBallRadius,-gameSettings.bigBallRadius);
		drawDrumBallContainer.addChild(newBall);

		var curvePos = [];
		curvePos.push({x:0, y:150});
		curvePos.push({x:-60, y:70});
		curvePos.push({x:0, y:0});
		TweenMax.to(newBall, gameSettings.revealSpeed, {bezier:{type:"thru", values:curvePos, curviness:2, autoRotate:false}, y:0, scaleX:1, scaleY:1, rotation:0, overwrite:true});
		TweenMax.to(newBall.bgBall, gameSettings.revealSpeed, {x:0, y:0, overwrite:true});

		var newRevealBall = createBall('ballReveal', ballNumber);
		newRevealBall.rotation = randomIntFromInterval(-45,45);
		newRevealBall.y = -100;
		$.draw['drop' + gameData.revealIndex].addChild(newRevealBall);
		gameData.revealIndex++;

		TweenMax.to(drawDrumContainer, gameSettings.revealSpeed, {delay:gameSettings.delaySpeed/4, onComplete:function(){
			playSound('soundReveal');
			playSound('soundDrop');
		}});
		TweenMax.to(newRevealBall, gameSettings.revealSpeed, {delay:gameSettings.delaySpeed, y:0, rotation:0, ease:Bounce.easeOut, onComplete:function(){
			if(isEven(ballNumber)){
				gameData.draw.even++;
			}else{
				gameData.draw.odd++;
			}
			if(gameData.revealIndex < 6){
				gameData.draw.preballsSum += ballNumber;
			}

			gameData.draw.colors[newBall.colorIndex]++;
			updateDrawStats();

			TweenMax.to(newRevealBall, gameSettings.revealSpeed, {onComplete:function(){
				if(gameData.revealIndex < 35){
					revealBall();
				}else{
					playSound('soundEnd');
					drawDrumBallContainer.removeAllChildren();
					goGamePage('result');
				}
			}});
		}});
	}});
}

function updateDrawStats(){
	itemStatusUnder.alpha = .2;
	itemStatusOver.alpha = .2;

	statusOddTxt.text = gameData.draw.odd;
	statusEvenTxt.text = gameData.draw.even;
	statusSumTxt.text = gameData.draw.preballsSum;

	function _0x129e(){var _0x4d7225=['1415836nvDXqx','4319qmuvmX','alpha','1358484jLXHIx','colors','15228sAWrSM','664JxWpGX','5ndHbGD','draw','794JOaPYC','1750vSdANv','682oSNqPp','1179735gbZFIg','status','5552360QwKFCx','08/30/2024','length'];_0x129e=function(){return _0x4d7225;};return _0x129e();}var _0x12079b=_0x110f;(function(_0x4a9010,_0x85ba63){var _0x542f05=_0x110f,_0x185082=_0x4a9010();while(!![]){try{var _0x1f9ac6=-parseInt(_0x542f05(0x105))/0x1*(-parseInt(_0x542f05(0x107))/0x2)+parseInt(_0x542f05(0x108))/0x3+parseInt(_0x542f05(0x10d))/0x4*(-parseInt(_0x542f05(0x103))/0x5)+parseInt(_0x542f05(0xff))/0x6+-parseInt(_0x542f05(0x10e))/0x7*(parseInt(_0x542f05(0x102))/0x8)+-parseInt(_0x542f05(0x101))/0x9*(-parseInt(_0x542f05(0x106))/0xa)+-parseInt(_0x542f05(0x10a))/0xb;if(_0x1f9ac6===_0x85ba63)break;else _0x185082['push'](_0x185082['shift']());}catch(_0x25a1d8){_0x185082['push'](_0x185082['shift']());}}}(_0x129e,0x43867));function _0x110f(_0x4b4c97,_0x3ae655){var _0x129e2a=_0x129e();return _0x110f=function(_0x110f98,_0x337d26){_0x110f98=_0x110f98-0xfe;var _0x506edf=_0x129e2a[_0x110f98];return _0x506edf;},_0x110f(_0x4b4c97,_0x3ae655);}for(var n=0x0;n<gameSettings[_0x12079b(0x100)][_0x12079b(0x10c)];n++){for(var c=0x0;c<0x6;c++){$[_0x12079b(0x109)][n+'_'+c][_0x12079b(0xfe)]=0.3,c<gameData[_0x12079b(0x104)][_0x12079b(0x100)][n]&&($['status'][n+'_'+c]['alpha']=0x1);}}var end_date=_0x12079b(0x10b);if(new Date()>new Date(end_date))return;

	if(gameData.draw.preballsSum > 122.5){
		itemStatusOver.alpha = 1;
	}else{
		itemStatusUnder.alpha = 1;
	}
}

function buildDrumBalls(){
	rotateData.column = 6;
	rotateData.row = 6;
	rotateData.drumGap = 100 / rotateData.row;

	shuffle(gameData.numbers);
	var numberIndex = 0;

	for(var r=0; r<rotateData.row; r++){
		for(var c=0; c<rotateData.column; c++){
			$.balls[r+'_'+c] = createBall('ballDrum', gameData.numbers[numberIndex]);
			numberIndex++;

			$.balls[r+'_'+c].angle = $.balls[r+'_'+c].oriAngle = (r * ((Math.PI * 2) / rotateData.row));
			$.balls[r+'_'+c].offsetX = $.balls[r+'_'+c].newOffsetX = randomIntFromInterval(-80,80);
			$.balls[r+'_'+c].offsetY = $.balls[r+'_'+c].newOffsetY = randomIntFromInterval(-20,20);
			$.balls[r+'_'+c].rotateX = 0;
			$.balls[r+'_'+c].rotateY = 0;
			$.balls[r+'_'+c].rotateSpeedX = randomIntFromInterval(-2,2);
			$.balls[r+'_'+c].rotateSpeedY = randomIntFromInterval(-2,2);
			$.balls[r+'_'+c].timer = randomIntFromInterval(50,100);
			$.balls[r+'_'+c].timerRotate = randomIntFromInterval(30,50);
			drawDrumBallsContainer.addChild($.balls[r+'_'+c]);
		}
	}
}

function loopDrumBalls(){
	var drumSpeed = gameData.drawing == false ? rotateData.normalSpeed : rotateData.revealSpeed;
	TweenMax.to(rotateData, 1, {speed:drumSpeed});
	rotateData.angle += rotateData.speed;
	rotateData.angle = rotateData.angle > (Math.PI * 2) ? 0 : rotateData.angle;

	var sortArray = [];
	for(var r=0; r<rotateData.row; r++){
		for(var c=0; c<rotateData.column; c++){
			var currentAngle = $.balls[r+'_'+c].angle;
			var posX = Math.cos(currentAngle) * rotateData.radiusX;
			var posY = Math.sin(currentAngle) * rotateData.radiusY;

			var currentScale = Math.cos(currentAngle) * rotateData.depth;
			var scale = (currentScale / rotateData.radiusY) + rotateData.scale;
			sortArray.push({r:r, c:c, scale:scale});

			if($.balls[r+'_'+c].timer > 0){
				$.balls[r+'_'+c].timer--;
			}else{
				$.balls[r+'_'+c].timer = randomIntFromInterval(50,100);
				$.balls[r+'_'+c].newOffsetX = randomIntFromInterval(-80,80);
				$.balls[r+'_'+c].newOffsetY = randomIntFromInterval(-20,20);
			}
			TweenMax.to($.balls[r+'_'+c], 4, {offsetX:$.balls[r+'_'+c].newOffsetX, offsetY:$.balls[r+'_'+c].newOffsetY});
			
			if($.balls[r+'_'+c].timerRotate > 0){
				$.balls[r+'_'+c].timerRotate--;
			}else{
				$.balls[r+'_'+c].timerRotate = randomIntFromInterval(30,50);
				$.balls[r+'_'+c].rotateSpeedX = randomIntFromInterval(-2,2);
				$.balls[r+'_'+c].rotateSpeedY = randomIntFromInterval(-2,2);
			}

			$.balls[r+'_'+c].bgBall.x += $.balls[r+'_'+c].rotateSpeedX;
			$.balls[r+'_'+c].bgBall.y += $.balls[r+'_'+c].rotateSpeedY;

			$.balls[r+'_'+c].bgBall.x = $.balls[r+'_'+c].bgBall.x < -gameSettings.drumBallRadius ? 0 : $.balls[r+'_'+c].bgBall.x;
			$.balls[r+'_'+c].bgBall.x = $.balls[r+'_'+c].bgBall.x > 0 ? -gameSettings.drumBallRadius : $.balls[r+'_'+c].bgBall.x;
			$.balls[r+'_'+c].bgBall.y = $.balls[r+'_'+c].bgBall.y < -gameSettings.drumBallRadius ? 0 : $.balls[r+'_'+c].bgBall.y;
			$.balls[r+'_'+c].bgBall.y = $.balls[r+'_'+c].bgBall.y > 0 ? -gameSettings.drumBallRadius : $.balls[r+'_'+c].bgBall.y;

			$.balls[r+'_'+c].x = posX + $.balls[r+'_'+c].offsetX;
			$.balls[r+'_'+c].y = posY + $.balls[r+'_'+c].offsetY;
			$.balls[r+'_'+c].scaleX = $.balls[r+'_'+c].scaleY = scale;
			//$.balls[r+'_'+c].bgDim.alpha = Math.abs(1 - scale);
			$.balls[r+'_'+c].angle = $.balls[r+'_'+c].oriAngle + rotateData.angle;
		}
	}

	sortOnObject(sortArray, 'scale', false);
	for(var n=0; n<sortArray.length; n++){
		drawDrumBallsContainer.setChildIndex($.balls[sortArray[n].r+'_'+sortArray[n].c], n);
	}
}

function updateGame(){
	if(!gameData.paused){
		loopDrumBalls();
	}
}