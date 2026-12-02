window.NovaDM = window.NovaDM || {};

/**
 * Predefined approaches and features for the editor panel's Approach and Feature menus: the six approach
 * types, and per subject the labels of the features of the full NovaDM tree (examples/full-tree.renata),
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
		roof: ['flat_roof', 'slope_roof']
	};

	var CATALOGUE = [
		{ subject: 'exterior_walls', approaches: [
			{ label: 'exterior_walls_replacement_new_wall', features: [
				'exterior_walls_replacement_new_wall_approach'
			] },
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
		{ subject: 'sanitary_appliances', approaches: [
			{ label: 'refurbish_bathroom', features: [
				'sanitary_appliances_urinal_and_toilet_type',
				'sanitary_appliances_bath_tube_type'
			] }
		] }
	];

	var subjects = Object.create(null);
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

	function findFeature(label) { return features[label] || null; }

	return {
		APPROACH_TYPES: APPROACH_TYPES,
		subjectsFor: subjectsFor,
		typeLabel: typeLabel,
		findApproachType: findApproachType,
		findFeature: findFeature
	};
})();
