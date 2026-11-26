////////////////////////////////////////////////////////////
// CANVAS LOADER
////////////////////////////////////////////////////////////

 /*!
 * 
 * START CANVAS PRELOADER - This is the function that runs to preload canvas asserts
 * 
 */
function initPreload(){
	toggleLoader(true);
	
	checkMobileEvent();
	
	$(window).resize(function(){
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(checkMobileOrientation, 1000);
	});
	resizeGameFunc();
	
	loader = new createjs.LoadQueue(false);
	manifest=[
			{src:'assets/background.png', id:'background'},
			{src:'assets/background_p.png', id:'backgroundP'},
			{src:'assets/logo.png', id:'logo'},
			{src:'assets/logo_p.png', id:'logoP'},
			{src:'assets/button_start.png', id:'buttonStart'},

			{src:'assets/item_field.png', id:'itemField'},
			{src:'assets/item_field_long.png', id:'itemFieldLong'},
			{src:'assets/button_arrow_left.png', id:'buttonArrowL'},
			{src:'assets/button_arrow_right.png', id:'buttonArrowR'},
			{src:'assets/button_arrow_up.png', id:'buttonArrowU'},
			{src:'assets/button_arrow_down.png', id:'buttonArrowD'},
			{src:'assets/button_auto6.png', id:'buttonAuto6'},
			{src:'assets/button_auto7.png', id:'buttonAuto7'},
			{src:'assets/button_auto8.png', id:'buttonAuto8'},
			{src:'assets/button_auto9.png', id:'buttonAuto9'},
			{src:'assets/button_auto10.png', id:'buttonAuto10'},
			{src:'assets/button_reset.png', id:'buttonReset'},
			{src:'assets/button_special1.png', id:'buttonSpecial1'},
			{src:'assets/button_special2.png', id:'buttonSpecial2'},
			{src:'assets/button_special3.png', id:'buttonSpecial3'},
			{src:'assets/button_special4.png', id:'buttonSpecial4'},
			{src:'assets/button_special5.png', id:'buttonSpecial5'},
			{src:'assets/button_special6.png', id:'buttonSpecial6'},
			{src:'assets/button_special_disabled.png', id:'buttonSpecialDisabled'},
			{src:'assets/button_under.png', id:'buttonUnder'},
			{src:'assets/button_over.png', id:'buttonOver'},
			{src:'assets/button_odd.png', id:'buttonOdd'},
			{src:'assets/button_even.png', id:'buttonEven'},
			{src:'assets/button_under_disabled.png', id:'buttonUnderDisabled'},
			{src:'assets/button_place_bet.png', id:'buttonPlace'},
			{src:'assets/item_bg_bet.png', id:'bgBet'},
			{src:'assets/item_bg_bet_line.png', id:'bgBetLine'},
			{src:'assets/item_bg_list.png', id:'bgList'},
			{src:'assets/item_bg_list_win.png', id:'bgListWin'},
			{src:'assets/item_bg_list_h.png', id:'bgListH'},
			{src:'assets/item_bg_list_s.png', id:'bgListS'},
			{src:'assets/item_bg_list_sh.png', id:'bgListSH'},
			{src:'assets/item_bg_place_special.png', id:'bgBetSpecial'},
			{src:'assets/item_bg_summary.png', id:'bgSummary'},
			{src:'assets/item_bg_summary_p.png', id:'bgSummaryP'},
			{src:'assets/item_bg_summary_line.png', id:'bgSummaryLine'},
			{src:'assets/item_bg_summary_line_p.png', id:'bgSummaryLineP'},
			{src:'assets/item_status.png', id:'itemStatus'},
			{src:'assets/item_status_over.png', id:'itemStatusOver'},
			{src:'assets/item_status_under.png', id:'itemStatusUnder'},
			{src:'assets/item_bg_special_result.png', id:'bgSpecialResults'},
			{src:'assets/button_remove.png', id:'buttonRemove'},
			{src:'assets/button_color_1.png', id:'buttonColor1'},
			{src:'assets/button_color_2.png', id:'buttonColor2'},
			{src:'assets/button_color_3.png', id:'buttonColor3'},
			{src:'assets/button_color_4.png', id:'buttonColor4'},
			{src:'assets/button_color_5.png', id:'buttonColor5'},
			{src:'assets/button_color_6.png', id:'buttonColor6'},
			{src:'assets/button_color_7.png', id:'buttonColor7'},
			{src:'assets/button_color_8.png', id:'buttonColor8'},
			{src:'assets/button_color_s_1.png', id:'buttonColorS1'},
			{src:'assets/button_color_s_2.png', id:'buttonColorS2'},
			{src:'assets/button_color_s_3.png', id:'buttonColorS3'},
			{src:'assets/button_color_s_4.png', id:'buttonColorS4'},
			{src:'assets/button_color_s_5.png', id:'buttonColorS5'},
			{src:'assets/button_color_s_6.png', id:'buttonColorS6'},
			{src:'assets/button_color_s_7.png', id:'buttonColorS7'},
			{src:'assets/button_color_s_8.png', id:'buttonColorS8'},
			{src:'assets/button_color_disabled.png', id:'buttonColorDisabled'},
			{src:'assets/button_color_s_disabled.png', id:'buttonColorSDisabled'},
			{src:'assets/item_drum.png', id:'itmDrum'},
			{src:'assets/item_drum_glass.png', id:'itmDrumGlass'},
			{src:'assets/item_drum_hole.png', id:'itmDrumHole'},
			{src:'assets/item_place.png', id:'itemPlace'},
			{src:'assets/item_place_gradient.png', id:'itemPlaceGradient'},
			{src:'assets/item_select.png', id:'itemSelect'},
			{src:'assets/item_select_dim.png', id:'itemSelectDim'},
			{src:'assets/item_ball_white.png', id:'itemBallWhite'},
			{src:'assets/item_ball_h.png', id:'itemBallH'},
			{src:'assets/item_ball_white_b.png', id:'itemBallWhiteB'},
			{src:'assets/button_draw.png', id:'buttonDraw'},
			{src:'assets/item_place_bonus.png', id:'itemPlaceBonus'},
			{src:'assets/item_select_bonus.png', id:'itemSelectBonus'},
			{src:'assets/button_draw_result.png', id:'buttonDrawResult'},
			{src:'assets/button_overview.png', id:'buttonOverview'},
			{src:'assets/button_continue.png', id:'buttonContinue'},
			{src:'assets/item_bg_drum.png', id:'itemBgDrum'},
		
			{src:'assets/button_facebook.png', id:'buttonFacebook'},
			{src:'assets/button_twitter.png', id:'buttonTwitter'},
			{src:'assets/button_whatsapp.png', id:'buttonWhatsapp'},
			{src:'assets/button_main.png', id:'buttonMain'},
			{src:'assets/item_result.png', id:'itemResult'},
			{src:'assets/item_result_p.png', id:'itemResultP'},
			{src:'assets/item_result_score.png', id:'itemResultScore'},
			{src:'assets/button_confirm.png', id:'buttonConfirm'},
			{src:'assets/button_cancel.png', id:'buttonCancel'},
			{src:'assets/button_fullscreen.png', id:'buttonFullscreen'},
			{src:'assets/button_sound_on.png', id:'buttonSoundOn'},
			{src:'assets/button_sound_off.png', id:'buttonSoundOff'},
			{src:'assets/button_music_on.png', id:'buttonMusicOn'},
			{src:'assets/button_music_off.png', id:'buttonMusicOff'},
			{src:'assets/button_exit.png', id:'buttonExit'},
			{src:'assets/button_settings.png', id:'buttonSettings'}
	];

	for(var n=0; n<ballAssets.length; n++){
		manifest.push({src:ballAssets[n].drum, id:'ballDrum'+n});
		manifest.push({src:ballAssets[n].reveal, id:'ballReveal'+n});
		manifest.push({src:ballAssets[n].big, id:'ballBig'+n});
	}

	//memberpayment
	if(typeof memberData != 'undefined' && memberSettings.enableMembership){
		addMemberRewardAssets();
	}
	
	if ( typeof addScoreboardAssets == 'function' ) { 
		addScoreboardAssets();
	}
	
	soundOn = true;
	if($.browser.mobile || isTablet){
		if(!enableMobileSound){
			soundOn=false;
		}
	}else{
		if(!enableDesktopSound){
			soundOn=false;
		}
	}
	
	if(soundOn){
		manifest.push({src:'assets/sounds/sound_click.ogg', id:'soundButton'});
		manifest.push({src:'assets/sounds/sound_error.ogg', id:'soundError'});
		manifest.push({src:'assets/sounds/sound_start.ogg', id:'soundStart'});
		manifest.push({src:'assets/sounds/sound_end.ogg', id:'soundEnd'});
		manifest.push({src:'assets/sounds/sound_win.ogg', id:'soundWin'});
		manifest.push({src:'assets/sounds/sound_nowin.ogg', id:'soundNoWin'});
		manifest.push({src:'assets/sounds/sound_result.ogg', id:'soundResult'});
		manifest.push({src:'assets/sounds/sound_hit.ogg', id:'soundHit'});
		manifest.push({src:'assets/sounds/sound_hitwin.ogg', id:'soundHitWin'});
		manifest.push({src:'assets/sounds/sound_drop.ogg', id:'soundDrop'});
		manifest.push({src:'assets/sounds/sound_pipe.ogg', id:'soundPipe'});
		manifest.push({src:'assets/sounds/sound_play.ogg', id:'soundPlay'});
		manifest.push({src:'assets/sounds/sound_chips.ogg', id:'soundChips'});
		manifest.push({src:'assets/sounds/sound_drum.ogg', id:'soundDrum'});
		manifest.push({src:'assets/sounds/sound_auto.ogg', id:'soundAuto'});
		manifest.push({src:'assets/sounds/sound_clear.ogg', id:'soundClear'});
		manifest.push({src:'assets/sounds/sound_hover.ogg', id:'soundHover'});
		manifest.push({src:'assets/sounds/sound_select.ogg', id:'soundSelect'});
		manifest.push({src:'assets/sounds/sound_reveal.ogg', id:'soundReveal'});
		
		createjs.Sound.alternateExtensions = ["mp3"];
		loader.installPlugin(createjs.Sound);
	}
	
	loader.addEventListener("complete", handleComplete);
	loader.addEventListener("fileload", fileComplete);
	loader.addEventListener("error",handleFileError);
	loader.on("progress", handleProgress, this);
	loader.loadManifest(manifest);
}

/*!
 * 
 * CANVAS FILE COMPLETE EVENT - This is the function that runs to update when file loaded complete
 * 
 */
function fileComplete(evt) {
	var item = evt.item;
	//console.log("Event Callback file loaded ", evt.item.id);
}

/*!
 * 
 * CANVAS FILE HANDLE EVENT - This is the function that runs to handle file error
 * 
 */
function handleFileError(evt) {
	console.log("error ", evt);
}

/*!
 * 
 * CANVAS PRELOADER UPDATE - This is the function that runs to update preloder progress
 * 
 */
function handleProgress() {
	$('#mainLoader span').html(Math.round(loader.progress/1*100)+' percent');
}

/*!
 * 
 * CANVAS PRELOADER COMPLETE - This is the function that runs when preloader is complete
 * 
 */
function handleComplete() {
	toggleLoader(false);
	initMain();
};

/*!
 * 
 * TOGGLE LOADER - This is the function that runs to display/hide loader
 * 
 */
function toggleLoader(con){
	if(con){
		$('#mainLoader').show();
	}else{
		$('#mainLoader').hide();
	}
}