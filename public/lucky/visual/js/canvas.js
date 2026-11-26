////////////////////////////////////////////////////////////
// CANVAS
////////////////////////////////////////////////////////////
var stage
var canvasW=0;
var canvasH=0;

/*!
 * 
 * START GAME CANVAS - This is the function that runs to setup game canvas
 * 
 */
function initGameCanvas(w,h){
	var gameCanvas = document.getElementById("gameCanvas");
	gameCanvas.width = w;
	gameCanvas.height = h;
	
	canvasW=w;
	canvasH=h;
	stage = new createjs.Stage("gameCanvas");
	
	createjs.Touch.enable(stage);
	stage.enableMouseOver(20);
	stage.mouseMoveOutside = true;
	
	createjs.Ticker.framerate = 60;
	createjs.Ticker.addEventListener("tick", tick);
}

var guide = false;
var canvasContainer, mainContainer, gameContainer, instructionContainer, mapContainer, objectsContainer, resultContainer, scoreContainer, moveContainer, confirmContainer;
var guideline, bg, logo, buttonOk, result, shadowResult, buttonReplay, buttonFacebook, buttonTwitter, buttonWhatsapp, buttonFullscreen, buttonSoundOn, buttonSoundOff;

$.buttons = {};
$.balls = {};
$.status = {};
$.special = {};
$.lists = {};
$.draw = {};

/*!
 * 
 * BUILD GAME CANVAS ASSERTS - This is the function that runs to build game canvas asserts
 * 
 */
function buildGameCanvas(){
	canvasContainer = new createjs.Container();
	mainContainer = new createjs.Container();
	buttonBetContainer = new createjs.Container();
	buttonPlayContainer = new createjs.Container();
	gameContainer = new createjs.Container();
	betTypeContainer = new createjs.Container();
	tableBetContainer = new createjs.Container();
	tableSummaryAllContainer = new createjs.Container();
	tableSummaryContainer = new createjs.Container();
	tableSummaryContentContainer = new createjs.Container();
	tableSummaryContainerP = new createjs.Container();
	tableSummaryContentContainerP = new createjs.Container();
	tableResultContainer = new createjs.Container();
	tableResultSpecialContainer = new createjs.Container();
	placeBetContainer = new createjs.Container();
	betNumbersContainer = new createjs.Container();
	betSpecialContainer = new createjs.Container();
	drawDrumContainer = new createjs.Container();
	drawNumbersContainer = new createjs.Container();
	drawDrumBallsContainer = new createjs.Container();
	drawDrumBallContainer = new createjs.Container();
	drawContainer = new createjs.Container();
	statusContainer = new createjs.Container();
	resultContainer = new createjs.Container();
	confirmContainer = new createjs.Container();
	
	
	bg = new createjs.Bitmap(loader.getResult('background'));
	bgP = new createjs.Bitmap(loader.getResult('backgroundP'));
	logo = new createjs.Bitmap(loader.getResult('logo'));
	logoP = new createjs.Bitmap(loader.getResult('logoP'));
	
	buttonStart = new createjs.Bitmap(loader.getResult('buttonStart'));
	centerReg(buttonStart);
	
	//game
	itemStatus = new createjs.Bitmap(loader.getResult('itemStatus'));
	centerReg(itemStatus);
	itemStatusUnder = new createjs.Bitmap(loader.getResult('itemStatusUnder'));
	centerReg(itemStatusUnder);
	itemStatusOver = new createjs.Bitmap(loader.getResult('itemStatusOver'));
	centerReg(itemStatusOver);
	statusSumTxt = new createjs.Text();
	statusSumTxt.font = "15px montheavy_demo";
	statusSumTxt.color = '#fff';
	statusSumTxt.textAlign = "center";
	statusSumTxt.textBaseline='alphabetic';
	statusOddTxt = new createjs.Text();
	statusOddTxt.font = "15px montheavy_demo";
	statusOddTxt.color = '#fff';
	statusOddTxt.textAlign = "center";
	statusOddTxt.textBaseline='alphabetic';
	statusEvenTxt = new createjs.Text();
	statusEvenTxt.font = "15px montheavy_demo";
	statusEvenTxt.color = '#fff';
	statusEvenTxt.textAlign = "center";
	statusEvenTxt.textBaseline='alphabetic';
	statusSumTxt.x = -120;
	statusOddTxt.x = -57;
	statusEvenTxt.x = 57;
	statusSumTxt.y = statusOddTxt.y = statusEvenTxt.y = 6;
	itemStatusUnder.x = statusSumTxt.x - 24;
	itemStatusOver.x = statusSumTxt.x + 24;

	statusContainer.addChild(itemStatus, itemStatusUnder, itemStatusOver, statusSumTxt, statusOddTxt, statusEvenTxt);

	var postData = {x:0, y:0, sX:100, sY:12, spaceX:14, spaceY:4, width:12, height:3};
	postData.x = postData.sX;
	for(var n=0; n<gameSettings.colors.length; n++){
		postData.y = postData.sY;
		for(var c=0; c<6; c++){
			$.status[n+'_'+c] = new createjs.Shape();	
			$.status[n+'_'+c].graphics.beginFill(gameSettings.colors[n]).drawRect(-(postData.width/2), -(postData.height/2), postData.width, postData.height);
			$.status[n+'_'+c].x = postData.x;
			$.status[n+'_'+c].y = postData.y;
			statusContainer.addChild($.status[n+'_'+c]);

			postData.y -= postData.spaceY;
		}
		postData.x += postData.spaceX;
	}

	bgBet = new createjs.Bitmap(loader.getResult('bgBet'));
	centerReg(bgBet);
	bgBetLine = new createjs.Bitmap(loader.getResult('bgBetLine'));
	centerReg(bgBetLine);
	betTitleTxt = new createjs.Text();
	betTitleTxt.font = "25px montheavy_demo";
	betTitleTxt.color = '#00C9FF';
	betTitleTxt.textAlign = "center";
	betTitleTxt.textBaseline='alphabetic';
	bgBetLine.y = -170;
	betTitleTxt.y = -180;
	tableBetContainer.addChild(bgBet, bgBetLine, betTitleTxt, betNumbersContainer, betSpecialContainer, placeBetContainer);

	itemFieldLong = new createjs.Bitmap(loader.getResult('itemFieldLong'));
	centerReg(itemFieldLong);
	buttonTypeL = new createjs.Bitmap(loader.getResult('buttonArrowL'));
	centerReg(buttonTypeL);
	buttonTypeR = new createjs.Bitmap(loader.getResult('buttonArrowR'));
	centerReg(buttonTypeR);
	betTypeTxt = new createjs.Text();
	betTypeTxt.font = "22px montheavy_demo";
	betTypeTxt.color = '#fff';
	betTypeTxt.textAlign = "center";
	betTypeTxt.textBaseline='alphabetic';
	betTypeTxt.y = 8;
	buttonTypeL.x = -138;
	buttonTypeR.x = 138;
	betTypeContainer.addChild(itemFieldLong, buttonTypeL, buttonTypeR, betTypeTxt);

	itemBetField = new createjs.Bitmap(loader.getResult('itemField'));
	centerReg(itemBetField);
	buttonBetL = new createjs.Bitmap(loader.getResult('buttonArrowL'));
	centerReg(buttonBetL);
	buttonBetR = new createjs.Bitmap(loader.getResult('buttonArrowR'));
	centerReg(buttonBetR);
	betDisplayTxt = new createjs.Text();
	betDisplayTxt.font = "22px montheavy_demo";
	betDisplayTxt.color = '#fff';
	betDisplayTxt.textAlign = "right";
	betDisplayTxt.textBaseline='alphabetic';
	betDisplayTxt.text = textDisplay.bet;
	betAmountTxt = new createjs.Text();
	betAmountTxt.font = "22px montheavy_demo";
	betAmountTxt.color = '#fff';
	betAmountTxt.textAlign = "center";
	betAmountTxt.textBaseline='alphabetic';
	buttonPlace = new createjs.Bitmap(loader.getResult('buttonPlace'));
	centerReg(buttonPlace);
	buttonPlace.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonUnderDisabled'));
	centerReg(buttonPlace.buttonDisabled);
	itemBetField.x = -60;
	betDisplayTxt.x = itemBetField.x - 95;
	buttonBetL.x = itemBetField.x - 58;
	buttonBetR.x = itemBetField.x + 58;
	betAmountTxt.x = itemBetField.x;
	betAmountTxt.y = betDisplayTxt.y = 8;
	buttonPlace.x = buttonPlace.buttonDisabled.x = 110;
	placeBetContainer.addChild(itemBetField, buttonBetL, buttonBetR, betDisplayTxt, betAmountTxt, buttonPlace, buttonPlace.buttonDisabled);

	buttonAuto6 = new createjs.Bitmap(loader.getResult('buttonAuto6'));
	centerReg(buttonAuto6);

	// buttonAuto7 = new createjs.Bitmap(loader.getResult('buttonAuto7'));
	// centerReg(buttonAuto7);
	// buttonAuto8 = new createjs.Bitmap(loader.getResult('buttonAuto8'));
	// centerReg(buttonAuto8);
	// buttonAuto9 = new createjs.Bitmap(loader.getResult('buttonAuto9'));
	// centerReg(buttonAuto9);
	// buttonAuto10 = new createjs.Bitmap(loader.getResult('buttonAuto10'));
	// centerReg(buttonAuto10);
	buttonReset = new createjs.Bitmap(loader.getResult('buttonReset'));
	centerReg(buttonReset);
	// buttonAuto6.regX = buttonAuto7.regX = buttonAuto8.regX = buttonAuto9.regX = buttonAuto10.regX = buttonReset.regX = 0;

	buttonAuto6.regX = buttonReset.regX = 0;

	var posData = {x:-260, y:-135, spaceY:53};
	buttonAuto6.x = posData.x;
	buttonAuto6.y = posData.y;

	// buttonAuto7.x = posData.x;
	// buttonAuto7.y = buttonAuto6.y + posData.spaceY;
	// buttonAuto8.x = posData.x;
	// buttonAuto8.y = buttonAuto7.y + posData.spaceY;
	// buttonAuto9.x = posData.x;
	// buttonAuto9.y = buttonAuto8.y + posData.spaceY;
	// buttonAuto10.x = posData.x;
	// buttonAuto10.y = buttonAuto9.y + posData.spaceY;

	buttonReset.x = posData.x;
	buttonReset.y = buttonAuto6.y + posData.spaceY;
	betNumbersContainer.addChild(buttonAuto6, buttonReset);

	var posData = {x:0, y:0, sX:-110, sY:-130, spaceX:45, spaceY:50, count:0, countMax:7};
	posData.x = posData.sX;
	posData.y = posData.sY;
	for(var n=0; n<48; n++){
		var newBall = createBall('ballReveal', n+1);
		newBall.scaleX = newBall.scaleY = .65;

		$.draw['select_drop' + n] = new createjs.Container();
		$.draw['select_placed' + n] = new createjs.Bitmap(loader.getResult('itemSelect'));
		centerReg($.draw['select_placed' + n]);
		$.draw['select_dim' + n] = new createjs.Bitmap(loader.getResult('itemSelectDim'));
		$.draw['select_dim' + n].visible = false;
		centerReg($.draw['select_dim' + n]);

		$.draw['select_drop' + n].x = $.draw['select_placed' + n].x = $.draw['select_dim' + n].x = posData.x;
		$.draw['select_drop' + n].y = $.draw['select_placed' + n].y = $.draw['select_dim' + n].y = posData.y;
		posData.x += posData.spaceX;

		posData.count++;
		if(posData.count > posData.countMax){
			posData.count = 0;
			posData.x = posData.sX;
			posData.y += posData.spaceY;
		}

		$.draw['select_drop' + n].addChild(newBall);
		betNumbersContainer.addChild($.draw['select_placed' + n], $.draw['select_drop' + n], $.draw['select_dim' + n]);
	}

	buttonSpecial1 = new createjs.Bitmap(loader.getResult('buttonSpecial1'));
	centerReg(buttonSpecial1);
	buttonSpecial1.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonSpecialDisabled'));
	centerReg(buttonSpecial1.buttonDisabled);
	buttonSpecial2 = new createjs.Bitmap(loader.getResult('buttonSpecial2'));
	centerReg(buttonSpecial2);
	buttonSpecial2.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonSpecialDisabled'));
	centerReg(buttonSpecial2.buttonDisabled);
	buttonSpecial3 = new createjs.Bitmap(loader.getResult('buttonSpecial3'));
	centerReg(buttonSpecial3);
	buttonSpecial3.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonSpecialDisabled'));
	centerReg(buttonSpecial3.buttonDisabled);
	buttonSpecial4 = new createjs.Bitmap(loader.getResult('buttonSpecial4'));
	centerReg(buttonSpecial4);
	buttonSpecial4.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonSpecialDisabled'));
	centerReg(buttonSpecial4.buttonDisabled);
	buttonSpecial5 = new createjs.Bitmap(loader.getResult('buttonSpecial5'));
	centerReg(buttonSpecial5);
	buttonSpecial5.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonSpecialDisabled'));
	centerReg(buttonSpecial5.buttonDisabled);
	buttonSpecial6 = new createjs.Bitmap(loader.getResult('buttonSpecial6'));
	centerReg(buttonSpecial6);
	buttonSpecial6.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonSpecialDisabled'));
	centerReg(buttonSpecial6.buttonDisabled);

	var posData = {x:-120, y:-130, spaceX:235, spaceY:53};
	buttonSpecial1.x = buttonSpecial1.buttonDisabled.x = posData.x;
	buttonSpecial1.y = buttonSpecial1.buttonDisabled.y = posData.y;
	buttonSpecial2.x = buttonSpecial2.buttonDisabled.x = posData.x + posData.spaceX;
	buttonSpecial2.y = buttonSpecial2.buttonDisabled.y = posData.y;

	buttonSpecial3.x = buttonSpecial3.buttonDisabled.x = posData.x;
	buttonSpecial3.y = buttonSpecial3.buttonDisabled.y = buttonSpecial1.y + posData.spaceY;
	buttonSpecial4.x = buttonSpecial4.buttonDisabled.x = posData.x + posData.spaceX;
	buttonSpecial4.y = buttonSpecial4.buttonDisabled.y = buttonSpecial1.y + posData.spaceY;

	buttonSpecial5.x = buttonSpecial5.buttonDisabled.x = posData.x;
	buttonSpecial5.y = buttonSpecial5.buttonDisabled.y = buttonSpecial3.y + posData.spaceY;
	buttonSpecial6.x = buttonSpecial6.buttonDisabled.x = posData.x + posData.spaceX;
	buttonSpecial6.y = buttonSpecial6.buttonDisabled.y = buttonSpecial3.y + posData.spaceY;

	bgBetSpecial = new createjs.Bitmap(loader.getResult('bgBetSpecial'));
	centerReg(bgBetSpecial);
	bgBetSpecial.y = 110;

	betSpecialContainer.addChild(bgBetSpecial, buttonSpecial1, buttonSpecial1.buttonDisabled, buttonSpecial2, buttonSpecial2.buttonDisabled, buttonSpecial3, buttonSpecial3.buttonDisabled, buttonSpecial4, buttonSpecial4.buttonDisabled, buttonSpecial5, buttonSpecial5.buttonDisabled, buttonSpecial6, buttonSpecial6.buttonDisabled);
	for(var n=0; n<6; n++){
		$.special['text'+n] = new createjs.Text();
		$.special['text'+n].font = "25px montheavy_demo";
		$.special['text'+n].color = '#fff';
		$.special['text'+n].textAlign = "center";
		$.special['text'+n].textBaseline='alphabetic';
		$.special['text'+n].text = textDisplay['special'+(n+1)];
		$.special['text'+n].y = 65;
		betSpecialContainer.addChild($.special['text'+n]);
	}

	buttonUnder = new createjs.Bitmap(loader.getResult('buttonUnder'));
	centerReg(buttonUnder);
	buttonUnder.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonUnderDisabled'));
	centerReg(buttonUnder.buttonDisabled);
	buttonOver = new createjs.Bitmap(loader.getResult('buttonOver'));
	centerReg(buttonOver);
	buttonOver.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonUnderDisabled'));
	centerReg(buttonOver.buttonDisabled);

	buttonOdd = new createjs.Bitmap(loader.getResult('buttonOdd'));
	centerReg(buttonOdd);
	buttonOdd.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonUnderDisabled'));
	centerReg(buttonOdd.buttonDisabled);
	buttonEven = new createjs.Bitmap(loader.getResult('buttonEven'));
	centerReg(buttonEven);
	buttonEven.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonUnderDisabled'));
	centerReg(buttonEven.buttonDisabled);

	buttonColor1 = new createjs.Bitmap(loader.getResult('buttonColor1'));
	centerReg(buttonColor1);
	buttonColor1.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonColorDisabled'));
	centerReg(buttonColor1.buttonDisabled);
	buttonColor2 = new createjs.Bitmap(loader.getResult('buttonColor2'));
	centerReg(buttonColor2);
	buttonColor2.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonColorDisabled'));
	centerReg(buttonColor2.buttonDisabled);
	buttonColor3 = new createjs.Bitmap(loader.getResult('buttonColor3'));
	centerReg(buttonColor3);
	buttonColor3.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonColorDisabled'));
	centerReg(buttonColor3.buttonDisabled);
	buttonColor4 = new createjs.Bitmap(loader.getResult('buttonColor4'));
	centerReg(buttonColor4);
	buttonColor4.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonColorDisabled'));
	centerReg(buttonColor4.buttonDisabled);
	buttonColor5 = new createjs.Bitmap(loader.getResult('buttonColor5'));
	centerReg(buttonColor5);
	buttonColor5.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonColorDisabled'));
	centerReg(buttonColor5.buttonDisabled);
	buttonColor6= new createjs.Bitmap(loader.getResult('buttonColor6'));
	centerReg(buttonColor6);
	buttonColor6.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonColorDisabled'));
	centerReg(buttonColor6.buttonDisabled);
	buttonColor7 = new createjs.Bitmap(loader.getResult('buttonColor7'));
	centerReg(buttonColor7);
	buttonColor7.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonColorDisabled'));
	centerReg(buttonColor7.buttonDisabled);
	buttonColor8 = new createjs.Bitmap(loader.getResult('buttonColor8'));
	centerReg(buttonColor8);
	buttonColor8.buttonDisabled = new createjs.Bitmap(loader.getResult('buttonColorDisabled'));
	centerReg(buttonColor8.buttonDisabled);

	buttonUnder.x = buttonUnder.buttonDisabled.x = -75;
	buttonUnder.y = buttonUnder.buttonDisabled.y = 100;
	buttonOver.x = buttonOver.buttonDisabled.x = 75;
	buttonOver.y = buttonOver.buttonDisabled.y = 100;

	buttonOdd.x = buttonOdd.buttonDisabled.x = -75;
	buttonOdd.y = buttonOdd.buttonDisabled.y = 100;
	buttonEven.x = buttonEven.buttonDisabled.x = 75;
	buttonEven.y = buttonEven.buttonDisabled.y = 100;

	colorSpaceX = 55;
	buttonColor1.x = buttonColor1.buttonDisabled.x = -200;
	buttonColor1.y = buttonColor1.buttonDisabled.y = 100;
	buttonColor2.x = buttonColor2.buttonDisabled.x = buttonColor1.x + colorSpaceX;
	buttonColor2.y = buttonColor2.buttonDisabled.y = 100;
	buttonColor3.x = buttonColor3.buttonDisabled.x = buttonColor2.x + colorSpaceX;
	buttonColor3.y = buttonColor3.buttonDisabled.y = 100;
	buttonColor4.x = buttonColor4.buttonDisabled.x = buttonColor3.x + colorSpaceX;
	buttonColor4.y = buttonColor4.buttonDisabled.y = 100;
	buttonColor5.x = buttonColor5.buttonDisabled.x = buttonColor4.x + colorSpaceX;
	buttonColor5.y = buttonColor5.buttonDisabled.y = 100;
	buttonColor6.x = buttonColor6.buttonDisabled.x = buttonColor5.x + colorSpaceX;
	buttonColor6.y = buttonColor6.buttonDisabled.y = 100;
	buttonColor7.x = buttonColor7.buttonDisabled.x = buttonColor6.x + colorSpaceX;
	buttonColor7.y = buttonColor7.buttonDisabled.y = 100;
	buttonColor8.x = buttonColor8.buttonDisabled.x = buttonColor7.x + colorSpaceX;
	buttonColor8.y = buttonColor8.buttonDisabled.y = 100;

	betSpecialContainer.addChild(buttonColor1, buttonColor1.buttonDisabled, buttonColor2, buttonColor2.buttonDisabled, buttonColor3, buttonColor3.buttonDisabled, buttonColor4, buttonColor4.buttonDisabled, buttonColor5, buttonColor5.buttonDisabled, buttonColor6, buttonColor6.buttonDisabled, buttonColor7, buttonColor7.buttonDisabled, buttonColor8, buttonColor8.buttonDisabled);
	betSpecialContainer.addChild(buttonUnder, buttonUnder.buttonDisabled, buttonOver, buttonOver.buttonDisabled, buttonOdd, buttonOdd.buttonDisabled, buttonEven, buttonEven.buttonDisabled);

	bgSummary = new createjs.Bitmap(loader.getResult('bgSummary'));
	centerReg(bgSummary);
	bgSummaryLine = new createjs.Bitmap(loader.getResult('bgSummaryLine'));
	centerReg(bgSummaryLine);
	balanceDisplayTxt = new createjs.Text();
	balanceDisplayTxt.font = "22px montheavy_demo";
	balanceDisplayTxt.color = '#00C9FF';
	balanceDisplayTxt.textAlign = "left";
	balanceDisplayTxt.textBaseline='alphabetic';
	balanceDisplayTxt.text = "Round: ";
	balanceTxt = new createjs.Text();
	balanceTxt.font = "22px montheavy_demo";
	balanceTxt.color = '#fff';
	balanceTxt.textAlign = "right";
	balanceTxt.textBaseline='alphabetic';
	balanceRedTxt = new createjs.Text();
	balanceRedTxt.font = "22px montheavy_demo";
	balanceRedTxt.color = '#fff';
	balanceRedTxt.textAlign = "right";
	balanceRedTxt.textBaseline='alphabetic';
	bgSummaryLine.y = -170;
	balanceDisplayTxt.x = -120;
	balanceDisplayTxt.y = -180;
	balanceTxt.x = 120;
	balanceTxt.y = -180;
	balanceRedTxt.x = 120;
	balanceRedTxt.y = -180;

	bgSummaryTotalLine = new createjs.Bitmap(loader.getResult('bgSummaryLine'));
	centerReg(bgSummaryTotalLine);
	bgSummaryTotalLine.y = 140;

	totalDisplayTxt = new createjs.Text();
	totalDisplayTxt.font = "22px montheavy_demo";
	totalDisplayTxt.color = '#00C9FF';
	totalDisplayTxt.textAlign = "left";
	totalDisplayTxt.textBaseline='alphabetic';
	totalDisplayTxt.text = textDisplay.totalBet;
	totalTxt = new createjs.Text();
	totalTxt.font = "22px montheavy_demo";
	totalTxt.color = '#fff';
	totalTxt.textAlign = "right";
	totalTxt.textBaseline='alphabetic';
	totalDisplayTxt.x = -120;
	totalDisplayTxt.y = 165;
	totalTxt.x = 120;
	totalTxt.y = 165;

	buttonListUp = new createjs.Bitmap(loader.getResult('buttonArrowU'));
	centerReg(buttonListUp);
	buttonListDown = new createjs.Bitmap(loader.getResult('buttonArrowD'));
	centerReg(buttonListDown);
	buttonListUp.x = buttonListDown.x = 145;
	buttonListUp.y = -15;
	buttonListDown.y = 15;

	maskW = 300;
	maskH = 300;
	listMask = new createjs.Shape();	
	listMask.graphics.beginFill('red').drawRect(-(maskW/2), -(maskH/2), maskW, maskH);
	listMask.x = tableSummaryContentContainer.x;
	listMask.y = tableSummaryContentContainer.y-10;
	tableSummaryContentContainer.mask = listMask;

	buttonDraw = new createjs.Bitmap(loader.getResult('buttonDraw'));
	centerReg(buttonDraw);
	buttonDraw.y = 200;

	buttonContinue = new createjs.Bitmap(loader.getResult('buttonContinue'));
	centerReg(buttonContinue);
	buttonContinue.y = 200;
	
	buttonBetAgain = new createjs.Bitmap(loader.getResult('buttonPlace'));
	centerReg(buttonBetAgain);
	buttonBetAgain.y = 200;

	tableSummaryContainer.addChild(bgSummary, bgSummaryLine, bgSummaryTotalLine, tableSummaryContentContainer, balanceDisplayTxt, balanceTxt, balanceRedTxt, totalDisplayTxt, totalTxt, buttonListUp, buttonListDown, buttonDraw, buttonBetAgain, buttonContinue);

	bgSummaryP = new createjs.Bitmap(loader.getResult('bgSummaryP'));
	centerReg(bgSummaryP);
	bgSummaryLineP = new createjs.Bitmap(loader.getResult('bgSummaryLineP'));
	centerReg(bgSummaryLineP);
	balanceDisplayTxtP = new createjs.Text();
	balanceDisplayTxtP.font = "22px montheavy_demo";
	balanceDisplayTxtP.color = '#00C9FF';
	balanceDisplayTxtP.textAlign = "left";
	balanceDisplayTxtP.textBaseline='alphabetic';
	balanceDisplayTxtP.text = "Round: ";
	balanceTxtP = new createjs.Text();
	balanceTxtP.font = "22px montheavy_demo";
	balanceTxtP.color = '#fff';
	balanceTxtP.textAlign = "left";
	balanceTxtP.textBaseline='alphabetic';
	balanceRedTxtP = new createjs.Text();
	balanceRedTxtP.font = "22px montheavy_demo";
	balanceRedTxtP.color = '#fff';
	balanceRedTxtP.textAlign = "right";
	balanceRedTxtP.textBaseline='alphabetic';
	bgSummaryLineP.y = -70;
	balanceDisplayTxtP.x = -250;
	balanceDisplayTxtP.y = -80;
	balanceTxtP.x = balanceRedTxtP.x = balanceDisplayTxtP.x + 120;
	balanceTxtP.y = balanceRedTxtP.y = -80;

	bgSummaryTotalLineP = new createjs.Bitmap(loader.getResult('bgSummaryLineP'));
	centerReg(bgSummaryTotalLineP);
	bgSummaryTotalLineP.y = 60;

	totalDisplayTxtP = new createjs.Text();
	totalDisplayTxtP.font = "22px montheavy_demo";
	totalDisplayTxtP.color = '#00C9FF';
	totalDisplayTxtP.textAlign = "right";
	totalDisplayTxtP.textBaseline='alphabetic';
	totalDisplayTxtP.text = textDisplay.totalBet;
	totalTxtP = new createjs.Text();
	totalTxtP.font = "22px montheavy_demo";
	totalTxtP.color = '#fff';
	totalTxtP.textAlign = "right";
	totalTxtP.textBaseline='alphabetic';
	totalDisplayTxtP.x = 170;
	totalDisplayTxtP.y = -80;
	totalTxtP.x = 250;
	totalTxtP.y = -80;

	buttonListL = new createjs.Bitmap(loader.getResult('buttonArrowL'));
	centerReg(buttonListL);
	buttonListR = new createjs.Bitmap(loader.getResult('buttonArrowR'));
	centerReg(buttonListR);
	buttonListL.x = -280;
	buttonListR.x = 280;

	maskW = 530;
	maskH = 200;
	listMask = new createjs.Shape();	
	listMask.graphics.beginFill('red').drawRect(-(maskW/2), -(maskH/2), maskW, maskH);
	listMask.x = tableSummaryContentContainerP.x;
	listMask.y = tableSummaryContentContainerP.y-10;
	tableSummaryContentContainerP.mask = listMask;

	buttonDrawP = new createjs.Bitmap(loader.getResult('buttonDraw'));
	centerReg(buttonDrawP);
	buttonDrawP.y = 90;

	buttonContinueP = new createjs.Bitmap(loader.getResult('buttonContinue'));
	centerReg(buttonContinueP);
	buttonContinueP.y = 90;

	buttonBetAgainP = new createjs.Bitmap(loader.getResult('buttonPlace'));
	centerReg(buttonBetAgainP);
	buttonBetAgainP.y = 200;

	tableSummaryContainerP.addChild(bgSummaryP, bgSummaryLineP, bgSummaryTotalLineP, tableSummaryContentContainerP, balanceDisplayTxtP, balanceTxtP, balanceRedTxtP, totalDisplayTxtP, totalTxtP, buttonListR, buttonListL, buttonDrawP, buttonBetAgainP, buttonContinueP);

	bgResult = new createjs.Bitmap(loader.getResult('bgBet'));
	centerReg(bgResult);
	bgResultLine = new createjs.Bitmap(loader.getResult('bgBetLine'));
	centerReg(bgResultLine);
	bgSpecialResults = new createjs.Bitmap(loader.getResult('bgSpecialResults'));
	centerReg(bgSpecialResults);
	resultTitleTxt = new createjs.Text();
	resultTitleTxt.font = "25px montheavy_demo";
	resultTitleTxt.color = '#00C9FF';
	resultTitleTxt.textAlign = "center";
	resultTitleTxt.textBaseline='alphabetic';
	resultTitleTxt.text = textDisplay.drawCompleted;
	bgResultLine.y = -170;
	resultTitleTxt.y = -180;
	bgSpecialResults.x = -175;
	bgSpecialResults.y = 30;

	specialTitleTxt = new createjs.Text();
	specialTitleTxt.font = "15px montheavy_demo";
	specialTitleTxt.color = '#00C9FF';
	specialTitleTxt.textAlign = "center";
	specialTitleTxt.textBaseline='alphabetic';
	specialTitleTxt.text = textDisplay.specialResults;
	specialTitleTxt.x = bgSpecialResults.x;
	specialTitleTxt.y = -135;

	preballsTxt = new createjs.Text();
	preballsTxt.font = "15px montheavy_demo";
	preballsTxt.color = '#00C9FF';
	preballsTxt.textAlign = "right";
	preballsTxt.textBaseline='alphabetic';
	preballsTxt.text = textDisplay.preballs;
	preballsTxt.x = 10;
	preballsTxt.y = -135;

	tableResultSpecialContainer.x = tableResultSpecialContainer.oriX = bgSpecialResults.x;
	tableResultSpecialContainer.y = bgSpecialResults.y;
	
	var specialSpaceY = 75;
	firstOverUnderDisplayTxt = new createjs.Text();
	firstOverUnderDisplayTxt.font = "15px montheavy_demo";
	firstOverUnderDisplayTxt.color = '#00C9FF';
	firstOverUnderDisplayTxt.textAlign = "center";
	firstOverUnderDisplayTxt.textBaseline='alphabetic';
	firstOverUnderDisplayTxt.text = textDisplay.firstBallOverUnder;
	firstOverUnderDisplayTxt.y = -130;
	firstOverUnderTxt = new createjs.Text();
	firstOverUnderTxt.font = "23px montheavy_demo";
	firstOverUnderTxt.color = '#fff';
	firstOverUnderTxt.textAlign = "center";
	firstOverUnderTxt.textBaseline='alphabetic';
	firstOverUnderTxt.text = "UNDER";
	firstOverUnderTxt.y = firstOverUnderDisplayTxt.y + 40;

	firstColorDisplayTxt = new createjs.Text();
	firstColorDisplayTxt.font = "15px montheavy_demo";
	firstColorDisplayTxt.color = '#00C9FF';
	firstColorDisplayTxt.textAlign = "center";
	firstColorDisplayTxt.textBaseline='alphabetic';
	firstColorDisplayTxt.text = textDisplay.firstBallColor;
	firstColorDisplayTxt.y = firstOverUnderDisplayTxt.y + specialSpaceY;
	firstColorTxt = new createjs.Text();
	firstColorTxt.font = "23px montheavy_demo";
	firstColorTxt.color = '#fff';
	firstColorTxt.textAlign = "center";
	firstColorTxt.textBaseline='alphabetic';
	firstColorTxt.text = "UNDER";
	firstColorTxt.y = firstColorDisplayTxt.y + 40;

	firstEvenOddDisplayTxt = new createjs.Text();
	firstEvenOddDisplayTxt.font = "15px montheavy_demo";
	firstEvenOddDisplayTxt.color = '#00C9FF';
	firstEvenOddDisplayTxt.textAlign = "center";
	firstEvenOddDisplayTxt.textBaseline='alphabetic';
	firstEvenOddDisplayTxt.text = textDisplay.firstBallEvenOdd;
	firstEvenOddDisplayTxt.y = firstColorDisplayTxt.y + specialSpaceY;
	firstEvenOddTxt = new createjs.Text();
	firstEvenOddTxt.font = "23px montheavy_demo";
	firstEvenOddTxt.color = '#fff';
	firstEvenOddTxt.textAlign = "center";
	firstEvenOddTxt.textBaseline='alphabetic';
	firstEvenOddTxt.text = "UNDER";
	firstEvenOddTxt.y = firstEvenOddDisplayTxt.y + 40;

	preSumOverUnderDisplayTxt = new createjs.Text();
	preSumOverUnderDisplayTxt.font = "15px montheavy_demo";
	preSumOverUnderDisplayTxt.color = '#00C9FF';
	preSumOverUnderDisplayTxt.textAlign = "center";
	preSumOverUnderDisplayTxt.textBaseline='alphabetic';
	preSumOverUnderDisplayTxt.text = textDisplay.preballsOverUnder;
	preSumOverUnderDisplayTxt.y = -130;
	preSumOverUnderTxt = new createjs.Text();
	preSumOverUnderTxt.font = "23px montheavy_demo";
	preSumOverUnderTxt.color = '#fff';
	preSumOverUnderTxt.textAlign = "center";
	preSumOverUnderTxt.textBaseline='alphabetic';
	preSumOverUnderTxt.text = "UNDER";
	preSumOverUnderTxt.x = preSumOverUnderDisplayTxt.x = 160;
	preSumOverUnderTxt.y = preSumOverUnderDisplayTxt.y + 40;

	lastColorDisplayTxt = new createjs.Text();
	lastColorDisplayTxt.font = "15px montheavy_demo";
	lastColorDisplayTxt.color = '#00C9FF';
	lastColorDisplayTxt.textAlign = "center";
	lastColorDisplayTxt.textBaseline='alphabetic';
	lastColorDisplayTxt.text = textDisplay.lastBallColor;
	lastColorDisplayTxt.y = preSumOverUnderDisplayTxt.y + specialSpaceY;
	lastColorTxt = new createjs.Text();
	lastColorTxt.font = "23px montheavy_demo";
	lastColorTxt.color = '#fff';
	lastColorTxt.textAlign = "center";
	lastColorTxt.textBaseline='alphabetic';
	lastColorTxt.text = "UNDER";
	lastColorTxt.x = lastColorDisplayTxt.x = 160;
	lastColorTxt.y = lastColorDisplayTxt.y + 40;

	moreEvenOddDisplayTxt = new createjs.Text();
	moreEvenOddDisplayTxt.font = "15px montheavy_demo";
	moreEvenOddDisplayTxt.color = '#00C9FF';
	moreEvenOddDisplayTxt.textAlign = "center";
	moreEvenOddDisplayTxt.textBaseline='alphabetic';
	moreEvenOddDisplayTxt.text = textDisplay.moreBallsEvenOdd;
	moreEvenOddDisplayTxt.y = lastColorDisplayTxt.y + specialSpaceY;
	moreEvenOddTxt = new createjs.Text();
	moreEvenOddTxt.font = "23px montheavy_demo";
	moreEvenOddTxt.color = '#fff';
	moreEvenOddTxt.textAlign = "center";
	moreEvenOddTxt.textBaseline='alphabetic';
	moreEvenOddTxt.text = "UNDER";
	moreEvenOddTxt.x = moreEvenOddDisplayTxt.x = 160;
	moreEvenOddTxt.y = moreEvenOddDisplayTxt.y + 40;

	maskW = 150;
	maskH = 500;
	specialMask = new createjs.Shape();	
	specialMask.graphics.beginFill('red').drawRect(-(maskW/2), -(maskH/2), maskW, maskH);
	specialMask.x = tableResultSpecialContainer.x;
	specialMask.y = tableResultSpecialContainer.y;
	tableResultSpecialContainer.mask = specialMask;

	bonusDisplayTxt = new createjs.Text();
	bonusDisplayTxt.font = "15px montheavy_demo";
	bonusDisplayTxt.color = '#00C9FF';
	bonusDisplayTxt.textAlign = "center";
	bonusDisplayTxt.textBaseline='alphabetic';
	bonusDisplayTxt.text = textDisplay.bonusBalls;
	bonusDisplayTxt.x = -175;
	bonusDisplayTxt.y = 125;

	tableResultSpecialContainer.addChild(firstOverUnderDisplayTxt, firstOverUnderTxt, firstColorDisplayTxt, firstColorTxt, firstEvenOddDisplayTxt, firstEvenOddTxt, preSumOverUnderDisplayTxt, preSumOverUnderTxt, lastColorDisplayTxt, lastColorTxt, moreEvenOddDisplayTxt, moreEvenOddTxt);
	tableResultContainer.addChild(bgResult, bgResultLine, resultTitleTxt, bgSpecialResults, specialTitleTxt, tableResultSpecialContainer, preballsTxt, bonusDisplayTxt);

	for(var n=0; n<2; n++){
		$.draw['draw_bonus_drop' + n] = new createjs.Container();
		$.draw['draw_bonus_placed' + n] = new createjs.Bitmap(loader.getResult('itemSelectBonus'));
		centerReg($.draw['draw_bonus_placed' + n]);

		if(n == 0){
			$.draw['draw_bonus_drop' + n].x = $.draw['draw_bonus_placed' + n].x = -200;
		}else{
			$.draw['draw_bonus_drop' + n].x = $.draw['draw_bonus_placed' + n].x = -150;
		}
		$.draw['draw_bonus_drop' + n].y = $.draw['draw_bonus_placed' + n].y = 155;
		tableResultContainer.addChild($.draw['draw_bonus_drop' + n], $.draw['draw_bonus_placed' + n]);
	}

	var posData = {x:0, y:0, sX:-60, sY:-53, spaceX:42, spaceY:44, count:0, countMax:7};
	posData.x = 35;
	posData.y = -140;
	for(var n=0; n<5; n++){
		$.draw['draw_pre_drop' + n] = new createjs.Container();
		$.draw['draw_pre_placed' + n] = new createjs.Bitmap(loader.getResult('itemSelect'));
		centerReg($.draw['draw_pre_placed' + n]);

		$.draw['draw_pre_drop' + n].x = $.draw['draw_pre_placed' + n].x = posData.x;
		$.draw['draw_pre_drop' + n].y = $.draw['draw_pre_placed' + n].y = posData.y;
		posData.x += posData.spaceX;

		tableResultContainer.addChild($.draw['draw_pre_placed' + n], $.draw['draw_pre_drop' + n]);
	}

	posData.x = posData.sX;
	posData.y = posData.sY;
	for(var n=0; n<48; n++){
		$.draw['draw_drop' + n] = new createjs.Container();
		$.draw['draw_placed' + n] = new createjs.Bitmap(loader.getResult('itemSelect'));
		centerReg($.draw['draw_placed' + n]);
		$.draw['draw_dim' + n] = new createjs.Bitmap(loader.getResult('itemSelectDim'));
		centerReg($.draw['draw_dim' + n]);
		$.draw['draw_dim' + n].visible = false;


		var newBall = createBall('ballReveal', n+1);
		newBall.scaleX = newBall.scaleY = .65;
		$.draw['draw_drop' + n].addChild(newBall);
		$.draw['draw_drop' + n].x = $.draw['draw_placed' + n].x = $.draw['draw_dim' + n].x = posData.x;
		$.draw['draw_drop' + n].y = $.draw['draw_placed' + n].y = $.draw['draw_dim' + n].y = posData.y;
		posData.x += posData.spaceX;

		posData.count++;
		if(posData.count > posData.countMax){
			posData.count = 0;
			posData.x = posData.sX;
			posData.y += posData.spaceY;
		}

		tableResultContainer.addChild($.draw['draw_placed' + n], $.draw['draw_drop' + n], $.draw['draw_dim' + n]);
	}

	posData.x = posData.sX;
	posData.y = posData.sY - 40;
	for(var n=0; n<8; n++){
		$.draw['draw_color' + n] = new createjs.Bitmap(loader.getResult('buttonColorS' + (n+1)));
		centerReg($.draw['draw_color' + n]);
		$.draw['draw_color_dim' + n] = new createjs.Bitmap(loader.getResult('buttonColorSDisabled'));
		centerReg($.draw['draw_color_dim' + n]);

		$.draw['draw_color' + n].x = $.draw['draw_color_dim' + n].x = posData.x;
		$.draw['draw_color' + n].y = $.draw['draw_color_dim' + n].y = posData.y;

		posData.x += posData.spaceX;
		tableResultContainer.addChild($.draw['draw_color' + n], $.draw['draw_color_dim' + n]);
	}

	//drums and numbers
	itmDrum = new createjs.Bitmap(loader.getResult('itmDrum'));
	centerReg(itmDrum);
	itmDrumGlass = new createjs.Bitmap(loader.getResult('itmDrumGlass'));
	centerReg(itmDrumGlass);
	itmDrumHole = new createjs.Bitmap(loader.getResult('itmDrumHole'));
	centerReg(itmDrumHole);
	itemBgDrum = new createjs.Bitmap(loader.getResult('itemBgDrum'));
	centerReg(itemBgDrum);

	drawDrumContainer.addChild(itmDrum, drawDrumBallsContainer, itmDrumGlass, itmDrumHole);
	drawContainer.addChild(itemBgDrum, drawDrumContainer, drawNumbersContainer, drawDrumBallContainer);

	var prizeIndex = 0;
	for(var n=0; n<35; n++){
		$.draw['drop' + n] = new createjs.Container();
		var ballMask = new createjs.Shape();
		ballMask.graphics.beginFill('red').drawCircle(0, 0, gameSettings.revealBallRadius/2);
		$.draw['drop' + n].ballMask = ballMask;
		$.draw['drop' + n].mask = ballMask;

		$.draw['placed' + n] = new createjs.Bitmap(loader.getResult('itemPlace'));
		centerReg($.draw['placed' + n]);
		$.draw['placedGradient' + n] = new createjs.Bitmap(loader.getResult('itemPlaceGradient'));
		centerReg($.draw['placedGradient' + n]);
		$.draw['placedGradient' + n].visible = false;
		$.draw['bonus' + n] = new createjs.Bitmap(loader.getResult('itemPlaceBonus'));
		centerReg($.draw['bonus' + n]);

		$.draw['prize' + n] = new createjs.Text();
		if(n > 4){
			$.draw['prize' + n].font = "18px montheavy_demo";
			$.draw['prize' + n].color = '#fff';
			$.draw['prize' + n].textAlign = "left";
			if(n > 19){
				$.draw['prize' + n].textAlign = "right";
			}
			$.draw['prize' + n].textBaseline='alphabetic';
			$.draw['prize' + n].text = textDisplay.currency + addCommas(gameSettings.prizesSettings.numbers[prizeIndex]);
			prizeIndex++;
		}

		drawNumbersContainer.addChild($.draw['placedGradient' + n], $.draw['placed' + n], $.draw['prize' + n], $.draw['drop' + n], $.draw['bonus' + n]);
	}

	buttonOverview = new createjs.Bitmap(loader.getResult('buttonOverview'));
	centerReg(buttonOverview);
	buttonDrawResult = new createjs.Bitmap(loader.getResult('buttonDrawResult'));
	centerReg(buttonDrawResult);

	//result
	itemResult = new createjs.Bitmap(loader.getResult('itemResult'));
	itemResultP = new createjs.Bitmap(loader.getResult('itemResultP'));
	
	buttonMain = new createjs.Bitmap(loader.getResult('buttonMain'));
	centerReg(buttonMain);
	
	resultShareTxt = new createjs.Text();
	resultShareTxt.font = "25px montheavy_demo";
	resultShareTxt.color = '#fff';
	resultShareTxt.textAlign = "center";
	resultShareTxt.textBaseline='alphabetic';
	resultShareTxt.text = textDisplay.share;
	
	resultTitleTxt = new createjs.Text();
	resultTitleTxt.font = "50px montheavy_demo";
	resultTitleTxt.color = '#fff';
	resultTitleTxt.textAlign = "center";
	resultTitleTxt.textBaseline='alphabetic';
	resultTitleTxt.text = textDisplay.resultTitle;
	
	resultDescTitleTxt = new createjs.Text();
	resultDescTitleTxt.font = "28px montheavy_demo";
	resultDescTitleTxt.color = '#fff';
	resultDescTitleTxt.textAlign = "center";
	resultDescTitleTxt.textBaseline='alphabetic';
	resultDescTitleTxt.text = textDisplay.resultDescTitle;
	
	resultDescTxt = new createjs.Text();
	resultDescTxt.font = "45px montheavy_demo";
	resultDescTxt.lineHeight = 45;
	resultDescTxt.color = '#ece220';
	resultDescTxt.textAlign = "center";
	resultDescTxt.textBaseline='alphabetic';
	resultDescTxt.text = '';

	itemResultScore = new createjs.Bitmap(loader.getResult('itemResultScore'));
	centerReg(itemResultScore);
	
	
	buttonFacebook = new createjs.Bitmap(loader.getResult('buttonFacebook'));
	buttonTwitter = new createjs.Bitmap(loader.getResult('buttonTwitter'));
	buttonWhatsapp = new createjs.Bitmap(loader.getResult('buttonWhatsapp'));
	centerReg(buttonFacebook);
	createHitarea(buttonFacebook);
	centerReg(buttonTwitter);
	createHitarea(buttonTwitter);
	centerReg(buttonWhatsapp);
	createHitarea(buttonWhatsapp);
	
	buttonFullscreen = new createjs.Bitmap(loader.getResult('buttonFullscreen'));
	centerReg(buttonFullscreen);
	buttonSoundOn = new createjs.Bitmap(loader.getResult('buttonSoundOn'));
	centerReg(buttonSoundOn);
	buttonSoundOff = new createjs.Bitmap(loader.getResult('buttonSoundOff'));
	centerReg(buttonSoundOff);
	buttonSoundOn.visible = false;
	buttonMusicOn = new createjs.Bitmap(loader.getResult('buttonMusicOn'));
	centerReg(buttonMusicOn);
	buttonMusicOff = new createjs.Bitmap(loader.getResult('buttonMusicOff'));
	centerReg(buttonMusicOff);
	buttonMusicOn.visible = false;
	
	buttonExit = new createjs.Bitmap(loader.getResult('buttonExit'));
	centerReg(buttonExit);
	buttonSettings = new createjs.Bitmap(loader.getResult('buttonSettings'));
	centerReg(buttonSettings);
	
	createHitarea(buttonFullscreen);
	createHitarea(buttonSoundOn);
	createHitarea(buttonSoundOff);
	createHitarea(buttonMusicOn);
	createHitarea(buttonMusicOff);
	createHitarea(buttonExit);
	createHitarea(buttonSettings);
	optionsContainer = new createjs.Container();
	optionsContainer.addChild(buttonFullscreen, buttonSoundOn, buttonSoundOff, buttonMusicOn, buttonMusicOff, buttonExit);
	optionsContainer.visible = false;
	
	//exit
	itemExit = new createjs.Bitmap(loader.getResult('itemResult'));
	itemExitP = new createjs.Bitmap(loader.getResult('itemResultP'));
	
	buttonConfirm = new createjs.Bitmap(loader.getResult('buttonConfirm'));
	centerReg(buttonConfirm);
	
	buttonCancel = new createjs.Bitmap(loader.getResult('buttonCancel'));
	centerReg(buttonCancel);
	
	popTitleTxt = new createjs.Text();
	popTitleTxt.font = "50px montheavy_demo";
	popTitleTxt.color = "#fff";
	popTitleTxt.textAlign = "center";
	popTitleTxt.textBaseline='alphabetic';
	popTitleTxt.text = textDisplay.exitTitle;
	
	popDescTxt = new createjs.Text();
	popDescTxt.font = "28px montheavy_demo";
	popDescTxt.color = "#fff";
	popDescTxt.textAlign = "center";
	popDescTxt.textBaseline='alphabetic';
	popDescTxt.text = textDisplay.exitMessage;
	
	confirmContainer.addChild(itemExit, itemExitP, popTitleTxt, popDescTxt, buttonConfirm, buttonCancel);
	confirmContainer.visible = false;
	
	if(guide){
		guideline = new createjs.Shape();	
		guideline.graphics.setStrokeStyle(2).beginStroke('red').drawRect((stageW-contentW)/2, (stageH-contentH)/2, contentW, contentH);
	}
	
	mainContainer.addChild(logo, logoP, buttonStart);
	tableSummaryAllContainer.addChild(tableSummaryContainer, tableSummaryContainerP)
	gameContainer.addChild(drawContainer, statusContainer, tableBetContainer, betTypeContainer, tableSummaryAllContainer, tableResultContainer, buttonOverview, buttonDrawResult);
	resultContainer.addChild(itemResult, itemResultP, itemResultScore, buttonMain, resultTitleTxt, resultDescTxt, resultDescTitleTxt);
	
	if(shareEnable){
		resultContainer.addChild(resultShareTxt, buttonFacebook, buttonTwitter, buttonWhatsapp);
	}
	
	canvasContainer.addChild(bg, bgP, mainContainer, gameContainer, resultContainer, confirmContainer, optionsContainer, buttonSettings, guideline);
	stage.addChild(canvasContainer);
	
	changeViewport(viewport.isLandscape);
	resizeGameFunc();
}

function changeViewport(isLandscape){
	if(isLandscape){
		//landscape
		stageW=landscapeSize.w;
		stageH=landscapeSize.h;
		contentW = landscapeSize.cW;
		contentH = landscapeSize.cH;
	}else{
		//portrait
		stageW=portraitSize.w;
		stageH=portraitSize.h;
		contentW = portraitSize.cW;
		contentH = portraitSize.cH;
	}
	
	gameCanvas.width = stageW;
	gameCanvas.height = stageH;
	
	canvasW=stageW;
	canvasH=stageH;
	
	changeCanvasViewport();
}

function changeCanvasViewport(){
	if(canvasContainer!=undefined){
		if(viewport.isLandscape){
			bg.visible = true;
			bgP.visible = false;
			
			logo.visible = true;
			logoP.visible = false;
			
			buttonStart.x = canvasW/2;
			buttonStart.y = canvasH/100 * 76;
			
			//game
			
			//result
			itemResult.visible = true;
			itemResultP.visible = false;
			
			buttonFacebook.x = canvasW/100*43;
			buttonFacebook.y = canvasH/100*57;
			buttonTwitter.x = canvasW/2;
			buttonTwitter.y = canvasH/100*57;
			buttonWhatsapp.x = canvasW/100*57;
			buttonWhatsapp.y = canvasH/100*57;
			
			buttonMain.x = canvasW/2;
			buttonMain.y = canvasH/100 * 68;
	
			resultShareTxt.x = canvasW/2;
			resultShareTxt.y = canvasH/100 * 52;
	
			resultTitleTxt.x = canvasW/2;
			resultTitleTxt.y = canvasH/100 * 32;
	
			resultDescTxt.x = canvasW/2;
			resultDescTxt.y = canvasH/100 * 45;

			resultDescTitleTxt.x = canvasW/2;
			resultDescTitleTxt.y = canvasH/100 * 37;

			itemResultScore.x = canvasW/2;
			itemResultScore.y = canvasH/100 * 43;
			
			//exit
			itemExit.visible = true;
			itemExitP.visible = false;

			buttonConfirm.x = (canvasW/2);
			buttonConfirm.y = (canvasH/100 * 56);
			
			buttonCancel.x = (canvasW/2);
			buttonCancel.y = (canvasH/100 * 68);

			popTitleTxt.x = canvasW/2;
			popTitleTxt.y = canvasH/100 * 32;
			
			popDescTxt.x = canvasW/2;
			popDescTxt.y = canvasH/100 * 42;
		}else{
			bg.visible = false;
			bgP.visible = true;
			
			logo.visible = false;
			logoP.visible = true;
			
			buttonStart.x = canvasW/2;
			buttonStart.y = canvasH/100 * 80;
			
			//game
			
			//result
			itemResult.visible = false;
			itemResultP.visible = true;
			
			buttonFacebook.x = canvasW/100*39;
			buttonFacebook.y = canvasH/100*55;
			buttonTwitter.x = canvasW/2;
			buttonTwitter.y = canvasH/100*55;
			buttonWhatsapp.x = canvasW/100*61;
			buttonWhatsapp.y = canvasH/100*55;
			
			buttonMain.x = canvasW/2;
			buttonMain.y = canvasH/100 * 63;
	
			resultShareTxt.x = canvasW/2;
			resultShareTxt.y = canvasH/100 * 51;
	
			resultTitleTxt.x = canvasW/2;
			resultTitleTxt.y = canvasH/100 * 37;
	
			resultDescTxt.x = canvasW/2;
			resultDescTxt.y = canvasH/100 * 45.5;

			resultDescTitleTxt.x = canvasW/2;
			resultDescTitleTxt.y = canvasH/100 * 40;

			itemResultScore.x = canvasW/2;
			itemResultScore.y = canvasH/100 * 44;
			
			//exit
			itemExit.visible = false;
			itemExitP.visible = true;

			buttonConfirm.x = (canvasW/2);
			buttonConfirm.y = (canvasH/100 * 54);
			
			buttonCancel.x = (canvasW/2);
			buttonCancel.y = (canvasH/100 * 63);

			popTitleTxt.x = canvasW/2;
			popTitleTxt.y = canvasH/100 * 37;
			
			popDescTxt.x = canvasW/2;
			popDescTxt.y = canvasH/100 * 43;
		}
	}
}



/*!
 * 
 * RESIZE GAME CANVAS - This is the function that runs to resize game canvas
 * 
 */
function resizeCanvas(){
 	if(canvasContainer!=undefined){
		
		buttonSettings.x = (canvasW - offset.x) - 50;
		buttonSettings.y = offset.y + 45;
		
		var distanceNum = 60;
		var nextCount = 0;
		if(curPage != 'game'){
			buttonExit.visible = false;
			buttonSoundOn.x = buttonSoundOff.x = buttonSettings.x;
			buttonSoundOn.y = buttonSoundOff.y = buttonSettings.y+distanceNum;
			buttonSoundOn.x = buttonSoundOff.x;
			buttonSoundOn.y = buttonSoundOff.y = buttonSettings.y+distanceNum;

			if (typeof buttonMusicOn != "undefined") {
				buttonMusicOn.x = buttonMusicOff.x = buttonSettings.x;
				buttonMusicOn.y = buttonMusicOff.y = buttonSettings.y+(distanceNum*2);
				buttonMusicOn.x = buttonMusicOff.x;
				buttonMusicOn.y = buttonMusicOff.y = buttonSettings.y+(distanceNum*2);
				nextCount = 2;
			}else{
				nextCount = 1;
			}
			
			buttonFullscreen.x = buttonSettings.x;
			buttonFullscreen.y = buttonSettings.y+(distanceNum*(nextCount+1));
		}else{
			buttonExit.visible = true;
			buttonSoundOn.x = buttonSoundOff.x = buttonSettings.x;
			buttonSoundOn.y = buttonSoundOff.y = buttonSettings.y+distanceNum;
			buttonSoundOn.x = buttonSoundOff.x;
			buttonSoundOn.y = buttonSoundOff.y = buttonSettings.y+distanceNum;

			if (typeof buttonMusicOn != "undefined") {
				buttonMusicOn.x = buttonMusicOff.x = buttonSettings.x;
				buttonMusicOn.y = buttonMusicOff.y = buttonSettings.y+(distanceNum*2);
				buttonMusicOn.x = buttonMusicOff.x;
				buttonMusicOn.y = buttonMusicOff.y = buttonSettings.y+(distanceNum*2);
				nextCount = 2;
			}else{
				nextCount = 1;
			}
			
			buttonFullscreen.x = buttonSettings.x;
			buttonFullscreen.y = buttonSettings.y+(distanceNum*(nextCount+1));
			
			buttonExit.x = buttonSettings.x;
			buttonExit.y = buttonSettings.y+(distanceNum*(nextCount+2));
			
			resizeGameLayout();
		}
	}
}

/*!
 * 
 * REMOVE GAME CANVAS - This is the function that runs to remove game canvas
 * 
 */
 function removeGameCanvas(){
	 stage.autoClear = true;
	 stage.removeAllChildren();
	 stage.update();
	 createjs.Ticker.removeEventListener("tick", tick);
	 createjs.Ticker.removeEventListener("tick", stage);
 }

/*!
 * 
 * CANVAS LOOP - This is the function that runs for canvas loop
 * 
 */ 
function tick(event) {
	updateGame();
	stage.update(event);
}

/*!
 * 
 * CANVAS MISC FUNCTIONS
 * 
 */
function centerReg(obj){
	if(obj.image == undefined){
		return;
	}

	obj.regX=obj.image.naturalWidth/2;
	obj.regY=obj.image.naturalHeight/2;
}

function createHitarea(obj){
	obj.hitArea = new createjs.Shape(new createjs.Graphics().beginFill("#000").drawRect(0, 0, obj.image.naturalWidth, obj.image.naturalHeight));	
}