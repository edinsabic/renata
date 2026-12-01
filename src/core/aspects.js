window.NovaDM = window.NovaDM || {};

/**
 * Predefined approaches and features for the editor panel's Approach and Feature menus: the six approach
 * types, and per subject the labels of the features of the full NovaDM tree (examples/full-tree.json),
 * grouped by the full tree's Approach nodes, without its placeholder features (`= none`).
 */
NovaDM.Aspects = (function () {
	'use strict';

	var APPROACH_TYPES = [
		{ key: 'add', name: 'Add' },
		{ key: 'remove', name: 'Remove' },
		{ key: 'refurbish', name: 'Refurbish' },
		{ key: 'modify', name: 'Modify' },
		{ key: 'repair', name: 'Repair' },
		{ key: 'replace', name: 'Replace' }
	];

	var ALIASES = {
		roof: ['flat_roof', 'slope_roof'],
		HVAC_systems_moderate: ['HVAC_systems'],
		HVAC_systems_deep: ['HVAC_systems'],
		HVAC_systems_NZEB: ['HVAC_systems'],
		renewable_energy_sources_moderate: ['renewable_energy_sources_RES'],
		renewable_energy_sources_deep: ['renewable_energy_sources_RES'],
		renewable_energy_sources_NZEB: ['renewable_energy_sources_RES']
	};

	var CATALOGUE = [
		{ subject: 'exterior_walls', approaches: [
			{ label: 'exterior_walls_replacement_new_wall', features: [
				'exterior_walls_replacement_new_wall_approach'
			] },
			{ label: 'exterior_walls_refurbish', features: [] },
			{ label: 'exterior_walls_insulation_from_outside', features: [
				'exterior_walls_insulation_from_outside_material',
				'exterior_walls_insulation_from_outside_thickness'
			] },
			{ label: 'exterior_walls_insulation_from_inside', features: [
				'exterior_walls_insulation_from_inside_material',
				'exterior_walls_insulation_from_inside_thickness'
			] },
			{ label: 'exterior_walls_insulation_cavity_wall', features: [
				'exterior_walls_insulation_cavity_wall_material',
				'exterior_walls_insulation_cavity_wall_thickness'
			] },
			{ label: 'exterior_walls_air_tightening', features: [
				'exterior_walls_air_tightening_mechanism'
			] },
			{ label: 'exterior_walls_damp_proofing', features: [
				'exterior_walls_damp_proofing_material'
			] },
			{ label: 'exterior_walls_final_finish_from_outside', features: [
				'exterior_walls_final_finish_from_outside_material'
			] },
			{ label: 'exterior_walls_surface_screeding_from_inside', features: [
				'exterior_walls_surface_screeding_from_inside_material'
			] },
			{ label: 'exterior_walls_final_finish_from_inside', features: [
				'exterior_walls_final_finish_from_inside_material'
			] }
		] },
		{ subject: 'interior_walls', approaches: [
			{ label: 'interior_walls_replacement_new_wall', features: [
				'interior_walls_replacement_new_wall_approach'
			] },
			{ label: 'interior_walls_refurbish', features: [] },
			{ label: 'interior_walls_surface_screeding', features: [
				'interior_walls_surface_screeding_material'
			] },
			{ label: 'interior_walls_regular_final_finish', features: [
				'interior_walls_regular_final_finish_material'
			] },
			{ label: 'interior_walls_bathroom_final_finish', features: [
				'interior_walls_bathroom_final_finish_material'
			] }
		] },
		{ subject: 'curtain_walls', approaches: [
			{ label: 'curtain_walls_replacement_new_wall', features: [
				'curtain_walls_replacement_new_wall_glazing'
			] },
			{ label: 'curtain_walls_replacement_of_curtain_panels', features: [
				'curtain_walls_replacement_of_curtain_panels_glazing',
				'curtain_walls_replacement_of_curtain_panels_panel_joints'
			] },
			{ label: 'curtain_walls_replacement_of_curtain_mullions', features: [
				'curtain_walls_replacement_of_curtain_mullions_material',
				'curtain_walls_replacement_of_curtain_mullions_profile_shape'
			] },
			{ label: 'curtain_walls_air_tightening', features: [
				'curtain_walls_air_tightening_mechanism'
			] },
			{ label: 'curtain_walls_damp_proofing', features: [
				'curtain_walls_damp_proofing_material'
			] }
		] },
		{ subject: 'flat_roof', approaches: [
			{ label: 'flat_roof_replacement_new_roof', features: [
				'flat_roof_replacement_new_roof_approach'
			] },
			{ label: 'flat_roof_refurbish', features: [] },
			{ label: 'flat_roof_insulation_from_outside', features: [
				'flat_roof_insulation_from_outside_material',
				'flat_roof_insulation_from_outside_thickness'
			] },
			{ label: 'flat_roof_insulation_from_inside', features: [
				'flat_roof_insulation_from_inside_material',
				'flat_roof_insulation_from_inside_thickness'
			] },
			{ label: 'flat_roof_final_finish_from_outside', features: [
				'flat_roof_final_finish_from_outside_material'
			] },
			{ label: 'flat_roof_rain_gutter', features: [
				'flat_roof_rain_gutter_material'
			] },
			{ label: 'flat_roof_air_tightening', features: [
				'flat_roof_air_tightening_mechanism'
			] },
			{ label: 'flat_roof_damp_proofing', features: [
				'flat_roof_damp_proofing_material'
			] }
		] },
		{ subject: 'slope_roof', approaches: [
			{ label: 'slope_roof_replacement_new_roof', features: [
				'slope_roof_replacement_new_roof_approach'
			] },
			{ label: 'slope_roof_refurbish', features: [] },
			{ label: 'slope_roof_insulation_from_outside', features: [
				'slope_roof_insulation_from_outside_material',
				'slope_roof_insulation_from_outside_thickness'
			] },
			{ label: 'slope_roof_insulation_from_inside', features: [
				'slope_roof_insulation_from_inside_material',
				'slope_roof_insulation_from_inside_thickness'
			] },
			{ label: 'slope_roof_rafters', features: [
				'slope_roof_rafters_material'
			] },
			{ label: 'slope_roof_sheating_outside', features: [
				'slope_roof_sheating_outside_material'
			] },
			{ label: 'slope_roof_final_finish_from_outside', features: [
				'slope_roof_final_finish_from_outside_material'
			] },
			{ label: 'slope_roof_rain_gutter', features: [
				'slope_roof_rain_gutter_material'
			] },
			{ label: 'slope_roof_air_tightening', features: [
				'slope_roof_air_tightening_mechanism'
			] },
			{ label: 'slope_roof_damp_proofing', features: [
				'slope_roof_damp_proofing_material'
			] }
		] },
		{ subject: 'ground_floor', approaches: [
			{ label: 'ground_floor_insulation', features: [
				'ground_floor_insulation_material',
				'ground_floor_insulation_thickness'
			] },
			{ label: 'ground_floor_surface_screeding', features: [
				'ground_floor_surface_screeding_material'
			] },
			{ label: 'ground_floor_damp_proofing', features: [
				'ground_floor_damp_proofing_material'
			] },
			{ label: 'ground_floor_final_finish', features: [
				'ground_floor_final_finish_material'
			] }
		] },
		{ subject: 'upper_floor', approaches: [
			{ label: 'upper_floor_insulation', features: [
				'upper_floor_insulation_material',
				'upper_floor_insulation_thickness'
			] },
			{ label: 'upper_floor_surface_screeding', features: [
				'upper_floor_surface_screeding_material'
			] },
			{ label: 'upper_floor_final_finish', features: [
				'upper_floor_final_finish_material'
			] }
		] },
		{ subject: 'ceilings', approaches: [
			{ label: 'ceilings_suspended_ceiling', features: [
				'ceilings_suspended_ceiling_material'
			] },
			{ label: 'ceilings_surface_screeding', features: [
				'ceilings_surface_screeding_material'
			] },
			{ label: 'ceilings_final_finish', features: [
				'ceilings_final_finish_material'
			] }
		] },
		{ subject: 'windows', approaches: [
			{ label: 'windows_replacement_new_window', features: [
				'windows_replacement_new_window_glazing',
				'windows_replacement_new_window_material_frame'
			] },
			{ label: 'windows_refurbish', features: [
				'windows_refurbish_whole',
				'windows_refurbish_part'
			] },
			{ label: 'windows_air_tightening', features: [
				'windows_air_tightening_mechanism'
			] },
			{ label: 'windows_flashing', features: [
				'windows_flashing_material'
			] }
		] },
		{ subject: 'exterior_doors', approaches: [
			{ label: 'exterior_doors_replacement_new_door', features: [
				'exterior_doors_replacement_new_door_material_door',
				'exterior_doors_replacement_new_door_material_frame'
			] },
			{ label: 'exterior_doors_refurbish', features: [
				'exterior_doors_refurbish_whole',
				'exterior_doors_refurbish_part'
			] },
			{ label: 'exterior_doors_air_tightening', features: [
				'exterior_doors_air_tightening_mechanism'
			] }
		] },
		{ subject: 'interior_doors', approaches: [
			{ label: 'interior_doors_replacement_new_door', features: [
				'interior_doors_replacement_new_door_material_door',
				'interior_doors_replacement_new_door_material_frame'
			] },
			{ label: 'interior_doors_refurbish', features: [
				'interior_doors_refurbish_whole',
				'interior_doors_refurbish_part'
			] }
		] },
		{ subject: 'HVAC_systems', approaches: [
			{ label: 'HVAC_adaptive_heating_control_system', features: [] },
			{ label: 'HVAC_DHW_circulation_losses', features: [] },
			{ label: 'HVAC_exhaust_air_heat_pump', features: [] },
			{ label: 'HVAC_geothermal_heat_pump', features: [] },
			{ label: 'HVAC_individual_measuring_DHW', features: [] },
			{ label: 'HVAC_sewage_heat_recovery', features: [] },
			{ label: 'HVAC_ESX_ventilation', features: [] },
			{ label: 'HVAC_solar_energy_with_thermal_storage', features: [] },
			{ label: 'HVAC_water_saving_tap', features: [] }
		] },
		{ subject: 'renewable_energy_sources_RES', approaches: [
			{ label: 'RES_ground_source_heat_pump', features: [] },
			{ label: 'RES_solar_thermal_energy', features: [] },
			{ label: 'RES_PV_panels', features: [] },
			{ label: 'RES_heat_pipe_vacuum_pipe_collector', features: [] }
		] },
		{ subject: 'sewage', approaches: [
			{ label: 'replace_sewage_instalations', features: [] },
			{ label: 'refurbish_sewage_instalations', features: [] }
		] },
		{ subject: 'solar_shading', approaches: [
			{ label: 'add_solar_shading', features: [] },
			{ label: 'replace_solar_shading', features: [] },
			{ label: 'refurbish_solar_shading', features: [] }
		] },
		{ subject: 'balcony', approaches: [
			{ label: 'add_new_balcony', features: [] },
			{ label: 'refurbish_existing_balcony', features: [] }
		] },
		{ subject: 'elevator', approaches: [
			{ label: 'add_new_elevator', features: [] },
			{ label: 'replace_existing_elevator', features: [] },
			{ label: 'refurbish_existing_elevator', features: [] }
		] },
		{ subject: 'staircase', approaches: [
			{ label: 'refurbish_existing_staircase', features: [] }
		] },
		{ subject: 'ramp', approaches: [
			{ label: 'refurbish_existing_ramp', features: [] }
		] },
		{ subject: 'railing', approaches: [
			{ label: 'add_new_railing', features: [] },
			{ label: 'replace_existing_railing', features: [] },
			{ label: 'refurbish_existing_railing', features: [] }
		] },
		{ subject: 'chimney', approaches: [
			{ label: 'refurbish_existing_chimney', features: [] }
		] },
		{ subject: 'fireplace', approaches: [
			{ label: 'add_new_fireplace', features: [] },
			{ label: 'replace_existing_fireplace', features: [] },
			{ label: 'refurbish_existing_fireplace', features: [] }
		] },
		{ subject: 'structural_components', approaches: [
			{ label: 'structural_column', features: [] },
			{ label: 'structural_primary_beams', features: [] },
			{ label: 'structural_secondary_beams', features: [] },
			{ label: 'structural_slabs', features: [] },
			{ label: 'structural_shear_wall', features: [] },
			{ label: 'structural_foundation', features: [] },
			{ label: 'structural_structural_joints', features: [] },
			{ label: 'structural_trusses', features: [] },
			{ label: 'structural_concrete_reinforcement', features: [] }
		] },
		{ subject: 'electrical_equipment', approaches: [
			{ label: 'electrical_cables', features: [] },
			{ label: 'electrical_conduits', features: [] },
			{ label: 'electrical_circuits', features: [] },
			{ label: 'electrical_fixtures_in_the_building', features: [] },
			{ label: 'electrical_fire_alarm_device', features: [] },
			{ label: 'electrical_door_bell', features: [] }
		] },
		{ subject: 'sanitary_appliances', approaches: [
			{ label: 'replacement_new_bathroom', features: [] },
			{ label: 'refurbish_bathroom', features: [
				'sanitary_appliances_urinal_and_toilet_type',
				'sanitary_appliances_bath_tube_type'
			] }
		] },
		{ subject: 'fixed_furniture_essential', approaches: [
			{ label: 'furniture_essential_fixed_kitchen_island', features: [] },
			{ label: 'furniture_essential_kitchen_cabinet', features: [] },
			{ label: 'furniture_essential_kitchen_sink', features: [] },
			{ label: 'furniture_essential_shelve', features: [] },
			{ label: 'furniture_essential_mail_box', features: [] },
			{ label: 'furniture_essential_wifi', features: [] }
		] },
		{ subject: 'movable_furniture_optional', approaches: [
			{ label: 'furniture_optional_curtain', features: [] },
			{ label: 'furniture_optional_window_treatment', features: [] },
			{ label: 'furniture_optional_kitchen_table', features: [] },
			{ label: 'furniture_optional_kitchen_chair', features: [] },
			{ label: 'furniture_optional_dining_table', features: [] },
			{ label: 'furniture_optional_sofa_table', features: [] },
			{ label: 'furniture_optional_sofa', features: [] },
			{ label: 'furniture_optional_king_bed', features: [] },
			{ label: 'furniture_optional_queen_bed', features: [] },
			{ label: 'furniture_optional_single_bed', features: [] },
			{ label: 'furniture_optional_king_bed_mattress', features: [] },
			{ label: 'furniture_optional_single_bed_mattress', features: [] },
			{ label: 'furniture_optional_king_bed_top_mattress', features: [] },
			{ label: 'furniture_optional_queen_bed_top_mattress', features: [] },
			{ label: 'furniture_optional_single_bed_top_mattress', features: [] },
			{ label: 'furniture_optional_refrigerator', features: [] },
			{ label: 'furniture_optional_washing_machine', features: [] },
			{ label: 'furniture_optional_dish_washing_machine', features: [] },
			{ label: 'furniture_optional_stove', features: [] },
			{ label: 'furniture_optional_wine_store', features: [] },
			{ label: 'furniture_optional_decorative_lightings', features: [] },
			{ label: 'furniture_optional_recycle_bin', features: [] },
			{ label: 'furniture_optional_persian_carpet', features: [] },
			{ label: 'furniture_optional_standing_hanger', features: [] }
		] },
		{ subject: 'landscape_equipment', approaches: [
			{ label: 'landscaping_site_pavement', features: [] },
			{ label: 'landscaping_planting_and_improving_current_greenery_condition', features: [] },
			{ label: 'landscaping_playground_for_kids', features: [] },
			{ label: 'landscaping_waste_management_by_use_of_solid_waste_storage', features: [] },
			{ label: 'landscaping_parking_components', features: [] },
			{ label: 'landscaping_electrical_equipment', features: [] }
		] }
	];

	var subjects = Object.create(null);
	var approaches = Object.create(null);
	var features = Object.create(null);

	function humanise(key) {
		var text = key.replace(/_/g, ' ').trim();
		return text.charAt(0).toUpperCase() + text.slice(1);
	}

	function withoutPrefix(label, prefix) {
		var start = prefix + '_';
		return label.indexOf(start) === 0 && label.length > start.length ? label.slice(start.length) : label;
	}

	CATALOGUE.forEach(function (entry) {
		var subject = { key: entry.subject, name: humanise(entry.subject), approaches: [] };
		entry.approaches.forEach(function (a) {
			var approach = { label: a.label, name: humanise(withoutPrefix(a.label, entry.subject)), features: [] };
			a.features.forEach(function (label) {
				var feature = { label: label, name: humanise(withoutPrefix(label, a.label)) };
				approach.features.push(feature);
				features[feature.label] = { subject: subject, approach: approach, feature: feature };
			});
			subject.approaches.push(approach);
			approaches[approach.label] = { subject: subject, approach: approach };
		});
		subjects[subject.key] = subject;
	});

	/** Returns the catalogue subjects whose approaches suit a Subject node with this value, or none. */
	function subjectsFor(subjectValue) {
		if (!subjectValue) return [];
		var keys = Object.prototype.hasOwnProperty.call(ALIASES, subjectValue) ? ALIASES[subjectValue] : [subjectValue];
		return keys.filter(function (key) { return subjects[key]; }).map(function (key) { return subjects[key]; });
	}

	function typeLabel(subjectValue, typeKey) { return subjectValue ? subjectValue + '_' + typeKey : typeKey; }

	function findApproachType(label, subjectValue) {
		for (var i = 0; i < APPROACH_TYPES.length; i++) {
			var type = APPROACH_TYPES[i];
			if (label === type.key || label === typeLabel(subjectValue, type.key)) return type;
		}
		return null;
	}

	function findApproach(label) { return approaches[label] || null; }

	function findFeature(label) { return features[label] || null; }

	return {
		APPROACH_TYPES: APPROACH_TYPES,
		subjectsFor: subjectsFor,
		typeLabel: typeLabel,
		findApproachType: findApproachType,
		findApproach: findApproach,
		findFeature: findFeature
	};
})();
