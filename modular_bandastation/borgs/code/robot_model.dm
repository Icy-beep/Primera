#define CYBORG_ICON 'modular_bandastation/borgs/icons/robots.dmi'
#define HUMANOID_BORG_ICON 'modular_bandastation/borgs/icons/humanoid_borgs.dmi'
#define HUMANOID_HAT_OFFSET(height) list("north" = list(0, height), "south" = list(0, height), "east" = list(2, height), "west" = list(-2, height))
#define HUMANOID_BORG_SKIN(state, height) list(SKIN_ICON_STATE = state, SKIN_ICON = HUMANOID_BORG_ICON, SKIN_HAT_OFFSET = HUMANOID_HAT_OFFSET(height))

///ENGINEERING
/obj/item/robot_model/engineering
	borg_skins = list(
		"Landmate" = list(SKIN_ICON_STATE = "engineer", SKIN_ICON = CYBORG_ICON),
		"Landmate - Treads" = list(SKIN_ICON_STATE = "engi-tread", SKIN_LIGHT_KEY = "engineer", SKIN_ICON = CYBORG_ICON),
		"Сhiefmate" = list(SKIN_ICON_STATE = "chiefmate", SKIN_LIGHT_KEY = "engineer", SKIN_ICON = CYBORG_ICON),
		"Can" = list(SKIN_ICON_STATE = "caneng", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, 3), "south" = list(0, 3), "east" = list(0, 3), "west" = list(0, 3))),
		"Spider" = list(SKIN_ICON_STATE = "spidereng", SKIN_ICON = CYBORG_ICON),
		"EngBot" = list(SKIN_ICON_STATE = "engbot", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, -1), "south" = list(0, -1), "east" = list(0, -1), "west" = list(0, -1))),
		"Инженер (фем)" = HUMANOID_BORG_SKIN("engineering_f", 15),
		"Инженер (мейл)" = HUMANOID_BORG_SKIN("engineering_m", 16),
	)

///MEDICAL
/obj/item/robot_model/medical
	borg_skins = list(
		"Machinified Doctor" = list(SKIN_ICON_STATE = "medical", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, 3), "south" = list(0, 3), "east" = list(-1, 3), "west" = list(1, 3))),
		"Qualified Doctor" = list(SKIN_ICON_STATE = "qualified_doctor", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, 3), "south" = list(0, 3), "east" = list(1, 3), "west" = list(-1, 3))),
		"СhiefDoctor" = list(SKIN_ICON_STATE = "chiefbot", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, 3), "south" = list(0, 3), "east" = list(-1, 3), "west" = list(1, 3))),
		"Droid" = list(SKIN_ICON = CYBORG_ICON, SKIN_ICON_STATE = "droid", SKIN_HAT_OFFSET = list("north" = list(0, 4), "south" = list(0, 4), "east" = list(0, 4), "west" = list(0, 4))),
		"MedBot" = list(SKIN_ICON_STATE = "medbot", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, -1), "south" = list(0, -1), "east" = list(0, -1), "west" = list(0, -1))),
		"Медик (фем)" = HUMANOID_BORG_SKIN("medical_f", 15),
		"Медик (мейл)" = HUMANOID_BORG_SKIN("medical_m", 16),
	)

///SECURITY
/obj/item/robot_model/security
	borg_skins = list(
		"Стандартный" = list(SKIN_ICON_STATE = "sec"),
		"СБ (фем)" = HUMANOID_BORG_SKIN("security_f", 15),
		"СБ (мейл)" = HUMANOID_BORG_SKIN("security_m", 16),
	)

///JANITOR
/obj/item/robot_model/janitor
	borg_skins = list(
		"Mopgearrex" = list(SKIN_ICON_STATE = "janitor", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, -1), "south" = list(0, -1), "east" = list(-4, -1), "west" = list(4, -1))),
		"Can" = list(SKIN_ICON_STATE = "canjan", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, 3), "south" = list(0, 3), "east" = list(0, 3), "west" = list(0, 3))),
		"Spider" = list(SKIN_ICON_STATE = "spiderjan", SKIN_ICON = CYBORG_ICON),
		"JanBot" = list(SKIN_ICON_STATE = "janbot", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, -1), "south" = list(0, -1), "east" = list(0, -1), "west" = list(0, -1))),
		"Уборщик (фем)" = HUMANOID_BORG_SKIN("janitor_f", 15),
		"Уборщик (мейл)" = HUMANOID_BORG_SKIN("janitor_m", 16),
	)

///PEACEKEEPER
/obj/item/robot_model/peacekeeper
	borg_skins = list(
		"Peaceborg" = list(SKIN_ICON_STATE = "peace", SKIN_ICON = CYBORG_ICON),
		"Spider" = list(SKIN_ICON_STATE = "whitespider", SKIN_ICON = CYBORG_ICON),
		"PeaceBot" = list(SKIN_ICON_STATE = "peacebot", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, -1), "south" = list(0, -1), "east" = list(0, -1), "west" = list(0, -1))),
		"Миротворец (фем)" = HUMANOID_BORG_SKIN("peacekeeper_f", 15),
		"Миротворец (мейл)" = HUMANOID_BORG_SKIN("peacekeeper_m", 16),
	)

///MINING
/obj/item/robot_model/miner
	special_light_key = null
	borg_skins = list(
		"Lavaland" = list(SKIN_ICON_STATE = "miner", SKIN_ICON = CYBORG_ICON, SKIN_LIGHT_KEY = "miner"),
		"Asteroid" = list(SKIN_ICON_STATE = "minerOLD", SKIN_ICON = CYBORG_ICON, SKIN_LIGHT_KEY = "miner"),
		"Spider Miner" = list(SKIN_ICON_STATE = "spidermin", SKIN_ICON = CYBORG_ICON),
		"Can" = list(SKIN_ICON_STATE = "canmin", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = list("north" = list(0, 3), "south" = list(0, 3), "east" = list(0, 3), "west" = list(0, 3))),
		"Шахтёр (фем)" = HUMANOID_BORG_SKIN("miner_f", 15),
		"Шахтёр (мейл)" = HUMANOID_BORG_SKIN("miner_m", 16),
		"Карго (фем)" = HUMANOID_BORG_SKIN("cargo_f", 15),
		"Карго (мейл)" = HUMANOID_BORG_SKIN("cargo_m", 16),
	)

///SERVICE
/obj/item/robot_model/service
	special_light_key = null
	borg_skins = list(
		"Waitress" = list(SKIN_ICON_STATE = "service_f", SKIN_ICON = CYBORG_ICON, SKIN_LIGHT_KEY = "service", SKIN_HAT_OFFSET = list("north" = list(0, -1), "south" = list(0, -1), "east" = list(0, -1), "west" = list(0, -1))),
		"Butler" = list(SKIN_ICON_STATE = "service_m", SKIN_ICON = CYBORG_ICON, SKIN_LIGHT_KEY = "service", SKIN_HAT_OFFSET = list("north" = list(0, -1), "south" = list(0, -1), "east" = list(0, -1), "west" = list(0, -1))),
		"Bro" = list(SKIN_ICON_STATE = "brobot", SKIN_ICON = CYBORG_ICON, SKIN_LIGHT_KEY = "service", SKIN_HAT_OFFSET = list("north" = list(0, -1), "south" = list(0, -1), "east" = list(0, -1), "west" = list(0, -1))),
		"Tophat" = list(SKIN_ICON_STATE = "tophat", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = INFINITY),
		"Kent" = list(SKIN_ICON_STATE = "kent", SKIN_ICON = CYBORG_ICON, SKIN_LIGHT_KEY = "medical", SKIN_HAT_OFFSET = list("north" = list(0, 3), "south" = list(0, 3), "east" = list(0, 3), "west" = list(0, 3))),
		"ARACHNE" = list(SKIN_ICON_STATE = "arachne_service", SKIN_ICON = CYBORG_ICON),
		"Handy" = list(SKIN_ICON_STATE = "handy-service", SKIN_ICON = CYBORG_ICON, SKIN_HAT_OFFSET = INFINITY),
		"Сервис (фем)" = HUMANOID_BORG_SKIN("service_f", 15),
		"Сервис (мейл)" = HUMANOID_BORG_SKIN("service_m", 16),
	)

/// Returns the skin name picked for the new or already installed chassis.
/obj/item/robot_model/proc/select_skin(list/skins, obj/item/robot_model/installed_model)
	var/list/previews = list()
	for(var/skin in skins)
		var/list/details = skins[skin]
		var/image/preview = image(icon = details[SKIN_ICON] || initial(robot.icon), icon_state = details[SKIN_ICON_STATE])
		if(details[SKIN_ICON] == HUMANOID_BORG_ICON)
			preview.overlays += image(icon = HUMANOID_BORG_ICON, icon_state = "[details[SKIN_ICON_STATE]]_e")
			// Fit the 32x64 chassis into a 32x32 radial button.
			preview.transform = matrix().Scale(0.625)
			preview.pixel_y = -11
		previews[skin] = preview
	return show_radial_menu(robot, robot, previews, custom_check = CALLBACK(src, PROC_REF(check_menu), robot, installed_model, robot.client), radius = 38, require_near = TRUE, tooltips = TRUE)

/obj/item/robot_model/proc/apply_skin(list/details)
	cyborg_base_icon = isnull(details[SKIN_ICON_STATE]) ? initial(cyborg_base_icon) : details[SKIN_ICON_STATE]
	cyborg_icon = details[SKIN_ICON]
	robot.base_pixel_x = isnull(details[SKIN_PIXEL_X]) ? initial(robot.base_pixel_x) : details[SKIN_PIXEL_X]
	robot.base_pixel_z = isnull(details[SKIN_PIXEL_Y]) ? initial(robot.base_pixel_z) : details[SKIN_PIXEL_Y]
	special_light_key = isnull(details[SKIN_LIGHT_KEY]) ? initial(special_light_key) : details[SKIN_LIGHT_KEY]
	hat_offset = isnull(details[SKIN_HAT_OFFSET]) ? initial(hat_offset) : details[SKIN_HAT_OFFSET]
	if(!isnull(details[SKIN_TRAITS]))
		model_traits += details[SKIN_TRAITS]

/// Preconfigured borgs may have no player yet. Offer the cosmetic choice on the installed chassis.
/obj/item/robot_model/proc/offer_preset_skin_choice(forced)
	if((borg_skins && !forced) || !length(get_preset_skins()))
		return
	var/datum/action/choose_borg_skin/action = new(src)
	action.Grant(robot)

/obj/item/robot_model/proc/get_preset_skins()
	if(length(borg_skins))
		return borg_skins
	switch(type)
		if(/obj/item/robot_model/syndicate, /obj/item/robot_model/syndicate_medical, /obj/item/robot_model/saboteur)
			var/list/skins = list("Стандартный" = list(SKIN_ICON_STATE = initial(cyborg_base_icon)))
			if(robot.has_faction(ROLE_NINJA))
				skins["Ниндзя (фем)"] = HUMANOID_BORG_SKIN("ninja_f", 15)
				skins["Ниндзя (мейл)"] = HUMANOID_BORG_SKIN("ninja_m", 16)
			else if(robot.has_faction(ROLE_SYNDICATE))
				skins["Синдикат (фем)"] = HUMANOID_BORG_SKIN("syndicate_f", 15)
				skins["Синдикат (мейл)"] = HUMANOID_BORG_SKIN("syndicate_m", 16)
			else
				return
			return skins

/datum/action/choose_borg_skin
	name = "Выбрать облик"
	desc = "Один раз выбрать внешность этого корпуса."
	button_icon = 'icons/hud/screen_cyborg.dmi'
	button_icon_state = "nomod"
	check_flags = AB_CHECK_CONSCIOUS | AB_CHECK_INCAPACITATED
	can_be_shared = FALSE

/datum/action/choose_borg_skin/IsAvailable(feedback = FALSE)
	. = ..()
	if(!.)
		return FALSE
	var/obj/item/robot_model/model = target
	if(model?.robot != owner || model.robot.model != model || HAS_TRAIT(owner, TRAIT_NO_TRANSFORM))
		return FALSE
	var/obj/item/borg_chameleon/projector = locate() in model.modules
	if(projector?.active)
		if(feedback)
			owner.balloon_alert(owner, "сначала отключите маскировку")
		return FALSE
	return TRUE

/datum/action/choose_borg_skin/Trigger(mob/clicker, trigger_flags)
	if(!..())
		return FALSE
	var/obj/item/robot_model/model = target
	var/skin = model.select_skin(model.get_preset_skins(), model)
	if(!skin || QDELETED(src) || !IsAvailable())
		return FALSE
	var/list/skins = model.get_preset_skins()
	if(!(skin in skins))
		return FALSE
	model.apply_skin(skins[skin])
	model.robot.icon = model.cyborg_icon || initial(model.robot.icon)
	model.robot.hat_offset = model.hat_offset
	model.robot.update_icons()
	qdel(src)
	return TRUE

#undef HUMANOID_HAT_OFFSET
#undef HUMANOID_BORG_SKIN
#undef HUMANOID_BORG_ICON
