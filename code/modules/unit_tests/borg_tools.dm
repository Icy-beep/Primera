/datum/unit_test/borg_tools
	priority = TEST_LONGER
	var/oldturftype
	var/turf/targetturf

/datum/unit_test/borg_tools/Run()
	var/mob/living/silicon/robot/ourborg = EASY_ALLOCATE()
	ourborg.model.transform_to(/obj/item/robot_model/engineering, TRUE, FALSE)
	targetturf = locate(ourborg.x + 1, ourborg.y, ourborg.z)
	oldturftype = targetturf.type
	var/obj/item/construction/rtd/borg/rtd = locate(/obj/item/construction/rtd/borg) in ourborg.model
	TEST_ASSERT_NOTNULL(rtd, "Engineering borg lacks an RTD module")
	targetturf.ChangeTurf(/turf/open/floor/plating)
	ourborg.activate_module(rtd)
	ourborg.select_module(1)
	TEST_ASSERT_NOTNULL(ourborg.module_active, "RTD module failed to activate")
	click_wrapper(ourborg, targetturf)
	rtd.selected_design.cost = 0.01
	sleep(0.02 SECONDS)
	TEST_ASSERT(!isplatingturf(targetturf), "Borg RTD was unable to place floor tiling")
	ourborg.deactivate_module(rtd)

	var/obj/item/construction/rcd/borg/rcd = locate(/obj/item/construction/rcd/borg) in ourborg.model
	TEST_ASSERT_NOTNULL(rcd, "Engineering borg lacks an RCD module")
	rcd.delay_mod = 0.01
	ourborg.activate_module(rcd)
	ourborg.select_module(1)
	TEST_ASSERT_NOTNULL(ourborg.module_active, "RCD module failed to activate")
	click_wrapper(ourborg, targetturf)
	sleep(0.02 SECONDS)
	TEST_ASSERT(iswallturf(targetturf), "Borg RCD was unable to create wall")
	ourborg.deactivate_module(rcd)

/datum/unit_test/borg_tools/Destroy()
	targetturf.ChangeTurf(oldturftype)
	return ..()

/datum/unit_test/borg_chassis_skins/Run()
	var/mob/living/silicon/robot/borg = allocate(__IMPLIED_TYPE__)
	borg.add_faction(ROLE_SYNDICATE)
	borg.model.transform_to(/obj/item/robot_model/saboteur, forced = TRUE, transform = FALSE)
	var/datum/action/choose_borg_skin/choice = locate() in borg.actions
	TEST_ASSERT_NOTNULL(choice, "A preset saboteur should be able to choose its chassis skin after spawning.")
	var/list/skins = borg.model.get_preset_skins()
	TEST_ASSERT_EQUAL(length(skins), 2, "Syndicate borgs should choose between their stock and NiKO chassis.")
	TEST_ASSERT("Стандартный" in skins, "A Syndicate borg should retain its stock chassis.")
	var/list/syndicate_skin = skins["Синдикат (мейл)"]
	TEST_ASSERT_NOTNULL(syndicate_skin, "A Syndicate borg should be offered the Syndicate chassis.")
	TEST_ASSERT_EQUAL(syndicate_skin[SKIN_ICON_STATE], "syndicate_m", "The Syndicate choice should use its NiKO sprite.")
	borg.remove_faction(ROLE_SYNDICATE)
	TEST_ASSERT(!length(borg.model.get_preset_skins()), "The saboteur module alone should not unlock a faction's chassis.")
	borg.add_faction(ROLE_NINJA)
	skins = borg.model.get_preset_skins()
	TEST_ASSERT_EQUAL(length(skins), 2, "Hijacked borgs should choose between their stock and NiKO chassis.")
	TEST_ASSERT("Стандартный" in skins, "A hijacked borg should retain its stock chassis.")
	var/list/ninja_skin = skins["Ниндзя (мейл)"]
	TEST_ASSERT_NOTNULL(ninja_skin, "A ninja-controlled saboteur should be offered the ninja chassis.")
	borg.model.apply_skin(ninja_skin)
	borg.icon = ninja_skin[SKIN_ICON]
	borg.hat_offset = ninja_skin[SKIN_HAT_OFFSET]

	var/obj/item/borg_chameleon/projector = locate() in borg.model.modules
	TEST_ASSERT_NOTNULL(projector, "The saboteur should have a chameleon projector.")
	TEST_ASSERT(choice.IsAvailable(), "The skin choice should be available before projection.")
	projector.activate(borg)
	TEST_ASSERT(!choice.IsAvailable(), "A disguised borg should not be able to change its chassis.")
	TEST_ASSERT_EQUAL(borg.icon_state, "engineer", "The projector should display the engineering disguise.")
	TEST_ASSERT_EQUAL(borg.icon, initial(borg.icon), "The disguise should use the standard engineering sprites.")
	TEST_ASSERT_EQUAL(borg.hat_offset["north"][2], -4, "The disguised borg should wear hats at the standard engineer's head height.")
	projector.deactivate(borg)
	TEST_ASSERT_EQUAL(borg.icon_state, "ninja_m", "Removing the disguise should restore the selected ninja chassis.")
	TEST_ASSERT_EQUAL(borg.icon, ninja_skin[SKIN_ICON], "Removing the disguise should restore the selected sprite file.")
	TEST_ASSERT_EQUAL(borg.hat_offset, ninja_skin[SKIN_HAT_OFFSET], "Removing the disguise should restore the selected hat position.")

	borg.model.transform_to(/obj/item/robot_model/security, forced = TRUE, transform = FALSE)
	TEST_ASSERT(QDELETED(choice), "Removing a chassis should remove its outstanding skin choice.")
	TEST_ASSERT_EQUAL(borg.icon, initial(borg.icon), "Installing a stock chassis should reset the sprite file.")
	choice = locate() in borg.actions
	TEST_ASSERT_NOTNULL(choice, "A preset security borg should still be able to select a security skin.")

/datum/unit_test/station_borg_chassis_skins/Run()
	var/mob/living/silicon/robot/borg = allocate(__IMPLIED_TYPE__)
	var/list/station_models = list(
		/obj/item/robot_model/engineering = list("engineering_m"),
		/obj/item/robot_model/janitor = list(),
		/obj/item/robot_model/medical = list("medical_m"),
		/obj/item/robot_model/peacekeeper = list("peacekeeper_m"),
		/obj/item/robot_model/security = list("security_m"),
		/obj/item/robot_model/service = list("service_m"),
		/obj/item/robot_model/miner = list("miner_m", "cargo_m"),
	)
	for(var/model_type in station_models)
		borg.model.transform_to(model_type, forced = TRUE, transform = FALSE)
		var/datum/action/choose_borg_skin/choice = locate() in borg.actions
		TEST_ASSERT_NOTNULL(choice, "A preset [model_type] should offer the same chassis choices as a player-selected model.")
		var/list/skins = borg.model.get_preset_skins()
		if(model_type == /obj/item/robot_model/service)
			var/list/waitress = skins["Waitress"]
			TEST_ASSERT_NOTNULL(waitress, "The stock waitress skin should remain available.")
			TEST_ASSERT_EQUAL(waitress[SKIN_ICON], 'modular_bandastation/borgs/icons/robots.dmi', "The waitress should use the stock sprite file.")
			TEST_ASSERT_EQUAL(waitress[SKIN_ICON_STATE], "service_f", "The waitress should use the stock service_f state.")
		var/list/humanoid_states = list()
		for(var/label in skins)
			var/list/details = skins[label]
			if(details[SKIN_ICON] == 'modular_bandastation/borgs/icons/humanoid_borgs.dmi')
				humanoid_states += details[SKIN_ICON_STATE]
		TEST_ASSERT_EQUAL(length(humanoid_states), length(station_models[model_type]), "[model_type] offers the wrong number of humanoid chassis.")
		TEST_ASSERT(!length(station_models[model_type] - humanoid_states), "[model_type] lacks an expected humanoid chassis.")

	var/obj/item/robot_model/miner/miner = borg.model
	var/list/mining_skins = miner.get_preset_skins()
	miner.apply_skin(mining_skins["Lavaland"])
	miner.apply_skin(mining_skins["Карго (мейл)"])
	TEST_ASSERT_NULL(miner.special_light_key, "The cargo chassis should use its own eye and lamp states after switching from a Lavaland skin.")
	miner.apply_skin(mining_skins["Lavaland"])
	TEST_ASSERT(islist(miner.hat_offset) && islist(miner.hat_offset["north"]), "The stock miner hat position must contain directional coordinates.")
	TEST_ASSERT_EQUAL(miner.hat_offset["north"][2], 0, "Switching back to the standard miner should restore its original hat height.")

