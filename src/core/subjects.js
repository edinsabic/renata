window.NovaDM = window.NovaDM || {};

/**
 * Predefined renovation subjects grouped by category, with each list's renovation depths, and the custom
 * subjects (Subject nodes in no list) found in a document's trees.
 */
NovaDM.Subjects = (function () {
	'use strict';

	var DEFAULT_LIST = 'energyAgency';

	var LISTS = {
		energyAgency: {
			name: 'Danish Energy Agency (sparenergi.dk)',
			shortName: 'Danish Energy Agency',
			depths: [
				{ key: 'whole', name: 'Whole building (fully customisable)' }
			],
			categories: [
				{ key: 'roof_and_attic', name: 'Roof and attic', subjects: [
					{ key: 'ceiling_to_ridge_insulation', name: 'Ceiling insulation up to ridge / sloping walls' },
					{ key: 'attic_insulation', name: 'Attic insulation' },
					{ key: 'knee_wall_insulation', name: 'Knee wall (eaves space) insulation' },
					{ key: 'wall_plate_insulation', name: 'Wall plate insulation' },
					{ key: 'flat_roof_insulation', name: 'Flat roof insulation' },
					{ key: 'mansard_roof_insulation', name: 'Mansard roof insulation' },
					{ key: 'ventilation_system', name: 'Install ventilation system' }
				] },
				{ key: 'windows_and_doors', name: 'Windows and doors', subjects: [
					{ key: 'energy_glazing', name: 'Double glazing to energy glazing' },
					{ key: 'replace_windows', name: 'Replace windows' },
					{ key: 'single_glazed_windows', name: 'Improve single-glazed windows' },
					{ key: 'skylights', name: 'New skylights' },
					{ key: 'rooflight_domes', name: 'New rooflight domes' },
					{ key: 'exterior_doors', name: 'New exterior doors' }
				] },
				{ key: 'floor_and_basement', name: 'Floor and basement', subjects: [
					{ key: 'plinth_insulation', name: 'Plinth insulation' },
					{ key: 'ground_slab', name: 'New ground slab' },
					{ key: 'basement_floor_insulation', name: 'Basement floor insulation' },
					{ key: 'floor_above_unheated_basement', name: 'Insulation of floor above unheated basement' },
					{ key: 'close_crawl_space', name: 'Close off crawl space' },
					{ key: 'basement_wall_insulation', name: 'Basement wall insulation' }
				] },
				{ key: 'pipes', name: 'Pipes', subjects: [
					{ key: 'pipe_insulation', name: 'Pipe insulation' }
				] },
				{ key: 'renewable_energy', name: 'Renewable energy', subjects: [
					{ key: 'solar_pv', name: 'Solar PV system' },
					{ key: 'solar_thermal', name: 'Solar thermal' }
				] },
				{ key: 'exterior_walls', name: 'Exterior walls', subjects: [
					{ key: 'lightweight_wall_insulation', name: 'Lightweight exterior wall insulation' },
					{ key: 'heavy_wall_insulation', name: 'Heavy exterior wall insulation' }
				] }
			]
		},
		novadmPaper: {
			name: 'Constraint-based renovation design support through the renovation domain model, ' +
				'Automation in Construction 104, 2019 (Kamari et al.)',
			shortName: 'NovaDM',
			depths: [
				{ key: 'minor', name: 'Minor' },
				{ key: 'moderate', name: 'Moderate' },
				{ key: 'deep', name: 'Deep' }
			],
			categories: [
				{ key: 'architectural_elements', name: 'Architectural', subjects: [
					{ key: 'exterior_walls', name: 'Exterior walls', depth: 'minor' },
					{ key: 'interior_walls', name: 'Interior walls', depth: 'moderate' },
					{ key: 'curtain_walls', name: 'Curtain walls', depth: 'minor' },
					{ key: 'roof', name: 'Roof', depth: 'moderate' },
					{ key: 'ground_floor', name: 'Ground floors', depth: 'moderate' },
					{ key: 'upper_floor', name: 'Upper floors (non-ground floor)', depth: 'moderate' },
					{ key: 'basement_floor', name: 'Basement floors', depth: 'moderate' },
					{ key: 'ceilings', name: 'Ceilings', depth: 'moderate' },
					{ key: 'windows', name: 'Windows', depth: 'minor' },
					{ key: 'exterior_doors', name: 'Exterior doors', depth: 'minor' },
					{ key: 'interior_doors', name: 'Interior doors', depth: 'moderate' }
				] },
				{ key: 'mechanical_elements', name: 'Mechanical', subjects: [
					{ key: 'HVAC_systems_moderate', name: 'HVAC systems (moderate)', depth: 'moderate' },
					{ key: 'HVAC_systems_deep', name: 'HVAC systems (deep)', depth: 'deep' },
					{ key: 'HVAC_systems_NZEB', name: 'HVAC systems (NZEB)', depth: 'deep' },
					{ key: 'renewable_energy_sources_moderate', name: 'Renewable energy sources (moderate)',
						depth: 'moderate' },
					{ key: 'renewable_energy_sources_deep', name: 'Renewable energy sources (deep)', depth: 'deep' },
					{ key: 'renewable_energy_sources_NZEB', name: 'Renewable energy sources (NZEB)', depth: 'deep' },
					{ key: 'sewage', name: 'Sewage system', depth: 'deep' }
				] },
				{ key: 'individual_elements', name: 'Individual', subjects: [
					{ key: 'solar_shading', name: 'Solar shading', depth: 'minor' },
					{ key: 'balcony', name: 'Balcony', depth: 'minor' },
					{ key: 'elevator', name: 'Elevator', depth: 'deep' },
					{ key: 'staircase', name: 'Staircase', depth: 'deep' },
					{ key: 'ramp', name: 'Ramp', depth: 'deep' },
					{ key: 'railing', name: 'Railing', depth: 'deep' },
					{ key: 'chimney', name: 'Chimney', depth: 'deep' },
					{ key: 'fireplace', name: 'Fireplace', depth: 'deep' }
				] },
				{ key: 'structural_elements', name: 'Structural', subjects: [
					{ key: 'structural_components', name: 'Structural components', depth: 'deep' }
				] },
				{ key: 'electrical_elements', name: 'Electrical', subjects: [
					{ key: 'electrical_equipment', name: 'Electrical equipment', depth: 'deep' }
				] },
				{ key: 'interior_elements', name: 'Interior', subjects: [
					{ key: 'sanitary_appliances', name: 'Sanitary appliances', depth: 'deep' },
					{ key: 'fixed_furniture_essential', name: 'Fixed furniture (essential)', depth: 'deep' },
					{ key: 'movable_furniture_optional', name: 'Moveable furniture (optional)', depth: 'deep' }
				] },
				{ key: 'landscape_elements', name: 'Landscape', subjects: [
					{ key: 'landscape_equipment', name: 'Landscape equipment', depth: 'deep' }
				] }
			]
		}
	};

	var activeList = DEFAULT_LIST;

	function lists() {
		return Object.keys(LISTS).map(function (key) {
			return { key: key, name: LISTS[key].name, shortName: LISTS[key].shortName };
		});
	}

	function getActiveList() { return activeList; }

	function setActiveList(key) {
		if (LISTS[key]) activeList = key;
	}

	function categories() { return LISTS[activeList].categories; }

	function listName(key) { return LISTS[key || activeList].name; }

	function subjectId(category, subject) { return category.key + '/' + subject.key; }

	function depths() { return LISTS[activeList].depths; }

	function depthIndex(key) {
		var list = depths();
		for (var i = 0; i < list.length; i++) {
			if (list[i].key === key) return i;
		}
		return list.length - 1;
	}

	function isInDepth(subject, depthKey) {
		return depthIndex(subject.depth) <= depthIndex(depthKey);
	}

	function findInList(listKey, label, value) {
		var match = null;
		LISTS[listKey].categories.forEach(function (category) {
			if (category.key !== label) return;
			category.subjects.forEach(function (subject) {
				if (subject.key === value) match = { listKey: listKey, category: category, subject: subject };
			});
		});
		return match;
	}

	/**
	 * Returns the list, category and subject a node's label and value name, looking in the active list
	 * first and then in the others, or null if no list has them.
	 */
	function find(label, values) {
		if (!values || values.length !== 1) return null;
		var keys = [activeList].concat(Object.keys(LISTS).filter(function (k) { return k !== activeList; }));
		for (var i = 0; i < keys.length; i++) {
			var match = findInList(keys[i], label, values[0]);
			if (match) return match;
		}
		return null;
	}

	function customId(label, values) { return 'custom/' + JSON.stringify([label, values]); }

	function customSubject(label, values) {
		return { id: customId(label, values), label: label, value: values.slice() };
	}

	/** Returns the custom subjects (Subject nodes in no list) of the given trees of specs, each once. */
	function customSubjects(trees) {
		var found = [];
		var seen = {};
		(function walk(nodes) {
			nodes.forEach(function (n) {
				var values = Array.isArray(n.value) ? n.value : [];
				var label = n.label || '';
				if (n.nodeClass === 'Subject' && (label !== '' || values.length > 0) && !find(label, values)) {
					var subject = customSubject(label, values);
					if (!seen[subject.id]) {
						seen[subject.id] = true;
						found.push(subject);
					}
				}
				walk(n.children || []);
			});
		})([].concat.apply([], trees));
		return found;
	}

	/** Returns the specs of a tree with an AND root node holding one Subject node per id and custom subject. */
	function treeSpecs(ids, customs, rootId) {
		var children = [];
		function addSubject(label, values) {
			children.push({ kind: 'AND', nodeClass: 'Subject', label: label, value: values.slice(), children: [] });
		}
		categories().forEach(function (category) {
			category.subjects.forEach(function (subject) {
				if (ids.indexOf(subjectId(category, subject)) !== -1) addSubject(category.key, [subject.key]);
			});
		});
		customs.forEach(function (subject) { addSubject(subject.label, subject.value); });
		var root = { kind: 'AND', nodeClass: '', label: '', value: [], children: children };
		if (rootId) root.id = rootId;
		return [root];
	}

	return {
		lists: lists,
		getActiveList: getActiveList,
		setActiveList: setActiveList,
		categories: categories,
		listName: listName,
		subjectId: subjectId,
		depths: depths,
		isInDepth: isInDepth,
		find: find,
		customSubject: customSubject,
		customSubjects: customSubjects,
		treeSpecs: treeSpecs
	};
})();
