window.NovaDM = window.NovaDM || {};

/**
 * Editor panel: the form for the selected node (kind, class, label, value,
 * option constraints, add child or parent, delete). A Subject node is picked from the
 * predefined subjects (subjects.js), an Approach node from the six approach types, and a
 * Feature node from the predefined features that suit the nodes above it (aspects.js), in a
 * menu, or typed in as a custom one. Renaming a label or an option moves its numbers in the
 * Calculations tab along with it.
 */
NovaDM.EditorForm = (function (Model, History, Render, Calculations, Util, Subjects, Aspects) {
	'use strict';

	var MENU_GAP = 4;
	var SCREEN_MARGIN = 8;
	var LARGE_TREE_NODES = 150;
	var TYPING_PAUSE_MS = 300;

	var escapeHtml = Util.escapeHtml;
	var formHost = document.getElementById('editor-form-host');
	var subjectMenu = document.getElementById('subject-menu');
	var paletteNote = document.getElementById('palette-note');

	var customNodeId = null;
	var rename = null;
	var mouseIsDown = false;
	var pendingEdit = null;
	var editTimer = null;

	function on(id, type, handler) {
		document.getElementById(id).addEventListener(type, handler);
	}

	function selectedNode() {
		var selectedId = Model.getSelectedId();
		return selectedId ? Model.findNode(Model.root, selectedId) : null;
	}

	function isSubject(node) { return node.nodeClass === 'Subject'; }

	function isApproach(node) { return node.nodeClass === 'Approach'; }

	function isFeature(node) { return node.nodeClass === 'Feature'; }

	function hasText(node) { return node.label !== '' || node.value.length > 0; }

	function isCustomSubject(node) {
		if (customNodeId === node.id) return true;
		return !Subjects.find(node.label, node.value) && hasText(node);
	}

	function nearestAbove(node, nodeClass) {
		var parent = Model.findParent(Model.root, node.id);
		while (parent && parent !== Model.root) {
			if (parent.nodeClass === nodeClass) return parent;
			parent = Model.findParent(Model.root, parent.id);
		}
		return null;
	}

	function subjectValueAbove(node) {
		var subject = nearestAbove(node, 'Subject');
		return subject && subject.value.length === 1 ? subject.value[0] : null;
	}

	function subjectPickerText(node) {
		var match = Subjects.find(node.label, node.value);
		if (match) return match.category.name + ' › ' + match.subject.name;
		return isCustomSubject(node) ? 'Custom subject' : 'Choose a subject';
	}

	function approachPickerText(node) {
		var type = customNodeId === node.id ? null : Aspects.findApproachType(node.label, subjectValueAbove(node));
		if (type) return type.name;
		return customNodeId === node.id || hasText(node) ? 'Custom approach' : 'Choose an approach';
	}

	function featurePickerText(node) {
		var found = Aspects.findFeature(node.label);
		if (found) return found.approach.name + ' › ' + found.feature.name;
		return customNodeId === node.id || hasText(node) ? 'Custom feature' : 'Choose a feature';
	}

	function pickerText(node) {
		if (isSubject(node)) return subjectPickerText(node);
		return isApproach(node) ? approachPickerText(node) : featurePickerText(node);
	}

	function updatePickerText(node) {
		var text = formHost.querySelector('.subject-picker-text');
		if (text && selectedNode() === node) text.textContent = pickerText(node);
	}

	function otherListNoteHtml(node) {
		var match = Subjects.find(node.label, node.value);
		if (!match || match.listKey === Subjects.getActiveList()) return '';
		return '<div class="note">From the ' + escapeHtml(Subjects.listName(match.listKey)) + ' list,' +
			' not the subject list in use.</div>';
	}

	function pickerFieldHtml(id, name, text, noteHtml) {
		return '<div class="field">' +
			'<label for="' + id + '">' + name + '</label>' +
			'<button id="' + id + '" class="subject-picker" type="button" aria-haspopup="menu"' +
				' aria-expanded="false">' +
				'<span class="subject-picker-text">' + escapeHtml(text) + '</span>' +
				'<span class="subject-picker-caret" aria-hidden="true">▾</span>' +
			'</button>' +
			noteHtml +
			'</div>';
	}

	function pickerHtml(node) {
		if (isSubject(node)) return pickerFieldHtml('f-subject', 'Subject', pickerText(node), otherListNoteHtml(node));
		if (isApproach(node)) return pickerFieldHtml('f-approach', 'Approach', pickerText(node), '');
		if (isFeature(node)) return pickerFieldHtml('f-feature', 'Feature', pickerText(node), '');
		return '';
	}

	function showsTextFields(node) {
		return !isSubject(node) || isCustomSubject(node);
	}

	function textFieldsHtml(node) {
		return '<div class="field">' +
				'<label>Label</label>' +
				'<input id="f-label" type="text" placeholder="e.g. structural_element"' +
					' value="' + escapeHtml(node.label) + '" />' +
			'</div>' +
			'<div class="field">' +
				'<label>Value / options</label>' +
				'<input id="f-value" type="text" placeholder="e.g. keep_current; replace"' +
					' title="Separate several options with ; or ,"' +
					' value="' + escapeHtml(node.value.join('; ')) + '" />' +
				'<div class="note" id="f-rename-note" hidden></div>' +
			'</div>';
	}

	function updateAddButtons(node) {
		var lockedKind = node ? Model.siblingKind(node, null) : null;
		var lockedParentKind = node ? Model.lockedParentKind(node) : null;
		document.getElementById('add-and-child').disabled = !node || !Model.canAcceptKind(node, 'AND', null);
		document.getElementById('add-xor-child').disabled = !node || !Model.canAcceptKind(node, 'XOR', null);
		document.getElementById('add-and-parent').disabled = !node || lockedParentKind === 'XOR';
		document.getElementById('add-xor-parent').disabled = !node || lockedParentKind === 'AND';
		var notes = [];
		if (lockedKind) notes.push('Children are locked to ' + lockedKind + ' – all siblings must match.');
		if (lockedParentKind) {
			notes.push('A new parent is locked to ' + lockedParentKind + ' – it must match this node\'s siblings.');
		}
		paletteNote.textContent = notes.join(' ');
		paletteNote.hidden = notes.length === 0;
	}

	function formHtml(node) {
		var classOptions = Model.NODE_CLASSES.map(function (c) {
			return '<option value="' + c + '"' + (node.nodeClass === c ? ' selected' : '') + '>' +
				(c || '(none)') + '</option>';
		}).join('');

		return '<section class="editor-form" aria-labelledby="editor-edit-title">' +
			'<h3 id="editor-edit-title" class="palette-label">Edit the selected node</h3>' +
			'<div class="field-row">' +
				'<div class="field">' +
					'<label>Kind</label>' +
					'<div class="kind-display">' + Render.badgeHtml(node) + '<strong>' + node.kind + '</strong></div>' +
				'</div>' +
				'<div class="field">' +
					'<label for="f-class">Class</label>' +
					'<select id="f-class">' +
						classOptions +
					'</select>' +
				'</div>' +
			'</div>' +
			pickerHtml(node) +
			(showsTextFields(node) ? textFieldsHtml(node) : '') +
			'<div class="field" id="f-value-chips-field">' +
				'<label>Option constraints</label>' +
				'<div class="value-chip-row" id="f-value-chips"></div>' +
				'<div class="note">Click an option to cycle default / always / never.</div>' +
			'</div>' +
			'<div class="editor-actions">' +
				'<button class="btn danger" id="delete-node" type="button">' +
					escapeHtml(Render.deleteLabel(node)) +
				'</button>' +
			'</div>' +
			'</section>';
	}

	function renderEditorForm() {
		closeMenu();
		var node = selectedNode();
		updateAddButtons(node);
		if (!node) {
			formHost.innerHTML = '<div class="editor-empty">' +
				'Select a node in the tree to edit it, or drag a new AND/XOR node in.</div>';
			return;
		}
		formHost.innerHTML = formHtml(node);
		renderValueChips(node);

		on('f-value-chips', 'click', function (e) {
			var chip = e.target.closest('[data-value-toggle]');
			if (!chip) return;
			Model.cycleValueConstraint(node.id, chip.getAttribute('data-value'));
			History.storeProfiles();
			Render.renderTree();
			renderValueChips(node);
		});
		on('f-class', 'change', function (e) {
			node.nodeClass = e.target.value;
			Render.renderTree();
			renderEditorForm();
		});
		var picker = formHost.querySelector('.subject-picker');
		if (picker) {
			picker.addEventListener('click', function () {
				if (subjectMenu.hidden) openMenu(picker, menuHtml(node));
				else closeMenu();
			});
		}
		if (document.getElementById('f-label')) {
			on('f-label', 'focus', function () { startRename(node); });
			on('f-label', 'input', function (e) {
				node.label = e.target.value;
				editSoon(function () {
					followLabel(node);
					Render.renderTree();
					updatePickerText(node);
				});
			});
			on('f-label', 'keydown', flushEditOnTab);
			on('f-label', 'blur', finishTyping);
			on('f-value', 'focus', function () { startRename(node); });
			on('f-value', 'input', function (e) {
				node.value = Model.parseValues(e.target.value);
				editSoon(function () {
					followOptions(node);
					Render.renderTree();
					renderValueChips(node);
					updatePickerText(node);
				});
			});
			on('f-value', 'keydown', flushEditOnTab);
			on('f-value', 'blur', finishTyping);
		}
		on('delete-node', 'click', function () { deleteNode(node); });
	}

	/* ---------- Numbers follow a rename ---------- */

	function startRename(node) {
		var tab = NovaDM.CalculationsTab;
		rename = !tab ? null : {
			nodeId: node.id,
			data: Util.clone(tab.getState()),
			label: node.label,
			values: node.value.slice()
		};
	}

	function usedElsewhere(node, label, option) {
		var found = false;
		Model.eachNode(function (n) {
			var same = n.label === label && (option === undefined || n.value.indexOf(option) !== -1);
			if (n.id !== node.id && same) found = true;
		});
		return found;
	}

	function renameNoteText(blocked, skipped, from) {
		return blocked.map(function (b) {
			return b.to + ' already has a different ' + b.attribute + (b.option ? ' for ' + b.option : '') +
				', so the numbers of ' + b.from + ' stay where they are.';
		}).concat(skipped.length ? ['The formula' + (skipped.length === 1 ? ' of ' : 's of ') + skipped.join(', ') +
			' can\'t be read because of an error, so ' + (skipped.length === 1 ? 'it' : 'they') + ' still use' +
			(skipped.length === 1 ? 's ' : ' ') + from + '.'] : []).join(' ');
	}

	function applyRename(result) {
		NovaDM.CalculationsTab.setState(result.data);
		var note = document.getElementById('f-rename-note');
		note.textContent = renameNoteText(result.blocked, result.skipped || [], rename.label);
		note.hidden = note.textContent === '';
	}

	function optionRenames(node, before) {
		var after = node.value;
		var renames = before.length !== after.length ? [] : before.map(function (from, i) {
			return { from: from, to: after[i] };
		}).filter(function (r) {
			return r.from !== r.to && after.indexOf(r.from) === -1 && before.indexOf(r.to) === -1;
		});
		renames.forEach(function (r) { r.keep = usedElsewhere(node, node.label, r.from); });
		return renames;
	}

	function followLabel(node) {
		if (!rename || rename.nodeId !== node.id) return;
		applyRename(Calculations.renameLabel(rename.data, rename.label, node.label,
			usedElsewhere(node, rename.label)));
	}

	function followOptions(node) {
		if (!rename || rename.nodeId !== node.id) return;
		applyRename(Calculations.renameOptions(rename.data, node.label, optionRenames(node, rename.values)));
	}

	function renameFromMenu(node, label, values) {
		var tab = NovaDM.CalculationsTab;
		var from = node.label;
		var before = node.value;
		node.label = label;
		node.value = values;
		if (!tab) return '';
		var byLabel = Calculations.renameLabel(tab.getState(), from, label, usedElsewhere(node, from));
		var byOptions = Calculations.renameOptions(byLabel.data, label, optionRenames(node, before));
		tab.setState(byOptions.data);
		return renameNoteText(byLabel.blocked.concat(byOptions.blocked), byLabel.skipped, from);
	}

	function hideRenameNote() {
		var note = document.getElementById('f-rename-note');
		if (note) note.hidden = true;
	}

	function treeIsLarge() {
		var count = 0;
		Model.eachNode(function () { count++; });
		return count >= LARGE_TREE_NODES;
	}

	function editSoon(update) {
		var scheduled = pendingEdit !== null;
		pendingEdit = update;
		if (treeIsLarge()) {
			clearTimeout(editTimer);
			editTimer = setTimeout(flushEdit, TYPING_PAUSE_MS);
		} else if (!scheduled) {
			requestAnimationFrame(function () { setTimeout(flushEdit, 0); });
		}
	}

	function flushEdit() {
		clearTimeout(editTimer);
		var update = pendingEdit;
		pendingEdit = null;
		if (update) update();
	}

	function flushEditOnTab(e) {
		if (e.key === 'Tab') flushEdit();
	}

	function finishTyping() {
		flushEdit();
		finishRename();
	}

	function finishRename() {
		rename = null;
		if (mouseIsDown) document.addEventListener('mouseup', hideRenameNote, { once: true });
		else hideRenameNote();
	}

	function renderValueChips(node) {
		var field = document.getElementById('f-value-chips-field');
		field.hidden = !Model.hasOptions(node);
		document.getElementById('f-value-chips').innerHTML = field.hidden ? '' : Render.valueChipsHtml(node);
	}

	function addChildTo(parentNode, kind) {
		if (!Model.canAcceptKind(parentNode, kind, null)) return;
		var child = Model.createNode(kind);
		parentNode.children.push(child);
		parentNode.expanded = true;
		Model.setSelectedId(child.id);
		Render.renderTree();
		renderEditorForm();
	}

	function addParentTo(node, kind) {
		var parent = Model.addParent(node, kind);
		if (!parent) return;
		Model.setSelectedId(parent.id);
		Render.renderTree();
		renderEditorForm();
	}

	function deleteNode(node) {
		if (Model.isRootNode(node) && !confirm('Delete the root node and the entire tree?')) return;
		Model.removeNode(node.id);
		Model.setSelectedId(null);
		Render.renderTree();
		renderEditorForm();
	}

	/* ---------- Subject menu ---------- */

	function subjectListToggleHtml() {
		var active = Subjects.getActiveList();
		return '<span class="note">Subject list</span>' +
			'<div class="toggle-group subject-list-toggle" role="group" aria-label="Subject list">' +
			Subjects.lists().map(function (list) {
				var isActive = list.key === active;
				return '<button type="button" class="toggle-btn' + (isActive ? ' active' : '') + '"' +
					' data-subject-list="' + escapeHtml(list.key) + '" aria-pressed="' + isActive + '"' +
					' title="' + escapeHtml(list.name) + '">' + escapeHtml(list.shortName) + '</button>';
			}).join('') +
			'</div>';
	}

	function menuItemHtml(attribute, value, name, isActive) {
		return '<li><button type="button" class="subject-menu-item' + (isActive ? ' active' : '') + '"' +
			' role="menuitem" ' + attribute + '="' + escapeHtml(value) + '">' + escapeHtml(name) + '</button></li>';
	}

	function menuCategoryHtml(key, name, itemsHtml, isCurrent) {
		return '<li class="subject-menu-category">' +
			'<button type="button" class="subject-menu-item' + (isCurrent ? ' active' : '') + '"' +
			' role="menuitem" aria-haspopup="menu" data-category="' + escapeHtml(key) + '">' +
			'<span>' + escapeHtml(name) + '</span><span aria-hidden="true">›</span></button>' +
			'<ul class="subject-menu-list subject-submenu" role="menu">' + itemsHtml + '</ul>' +
			'</li>';
	}

	function menuNoteHtml(text) {
		return '<div class="subject-menu-lists"><span class="note">' + escapeHtml(text) + '</span></div>';
	}

	function menuListHtml(headHtml, itemsHtml, customText) {
		return headHtml +
			'<ul class="subject-menu-list">' + itemsHtml +
			(itemsHtml ? '<li class="popover-divider" role="separator"></li>' : '') +
			'<li><button type="button" class="subject-menu-item" role="menuitem" data-custom="true">' +
			escapeHtml(customText) + '</button></li>' +
			'</ul>';
	}

	function subjectNames(entries) {
		return entries.map(function (subject) { return subject.name; }).join(' and ');
	}

	function subjectMenuHtml(node) {
		var match = Subjects.find(node.label, node.value);
		var categoriesHtml = Subjects.categories().map(function (category) {
			var isCurrent = !!match && match.category === category;
			var items = category.subjects.map(function (subject) {
				var id = Subjects.subjectId(category, subject);
				return menuItemHtml('data-subject', id, subject.name, isCurrent && match.subject === subject);
			}).join('');
			return menuCategoryHtml(category.key, category.name, items, isCurrent);
		}).join('');
		return menuListHtml('<div class="subject-menu-lists">' + subjectListToggleHtml() + '</div>', categoriesHtml,
			'+ Custom subject');
	}

	function approachMenuHtml(node) {
		var subjectValue = subjectValueAbove(node);
		var type = Aspects.findApproachType(node.label, subjectValue);
		var items = Aspects.APPROACH_TYPES.map(function (t) {
			return menuItemHtml('data-approach-type', t.key, t.name, type === t);
		}).join('');
		var note = subjectValue
			? 'How ' + subjectValue + ' is affected (label: ' + Aspects.typeLabel(subjectValue, '…') + ')'
			: 'How the subject is affected';
		return menuListHtml(menuNoteHtml(note), items, '+ Custom approach');
	}

	function featureItemsHtml(features, node) {
		return features.map(function (f) {
			return menuItemHtml('data-feature', f.label, f.name, f.label === node.label);
		}).join('');
	}

	function featureMenuHtml(node) {
		var approach = nearestAbove(node, 'Approach');
		var entries = Aspects.subjectsFor(subjectValueAbove(node));
		var items = '';
		entries.forEach(function (subject) {
			subject.approaches.forEach(function (a) {
				var isCurrent = (!!approach && approach.label === a.label) ||
					a.features.some(function (f) { return f.label === node.label; });
				var name = entries.length > 1 ? subject.name + ': ' + a.name : a.name;
				items += menuCategoryHtml('features-' + a.label, name, featureItemsHtml(a.features, node), isCurrent);
			});
		});
		var note = items ? 'Features for ' + subjectNames(entries) + ', from the full NovaDM tree'
			: 'No predefined features here';
		return menuListHtml(menuNoteHtml(note), items, '+ Custom feature');
	}

	function menuHtml(node) {
		if (isSubject(node)) return subjectMenuHtml(node);
		return isApproach(node) ? approachMenuHtml(node) : featureMenuHtml(node);
	}

	/** Opens the menu below the button, or above it when there is more room there; it scrolls if neither fits. */
	function openMenu(button, html) {
		var rect = button.getBoundingClientRect();
		var label = formHost.querySelector('label[for="' + button.id + '"]');
		subjectMenu.innerHTML = html;
		subjectMenu.setAttribute('aria-label', label ? label.textContent : '');
		subjectMenu.style.left = rect.left + 'px';
		subjectMenu.style.top = '0px';
		subjectMenu.style.maxHeight = '';
		subjectMenu.style.minWidth = rect.width + 'px';
		subjectMenu.hidden = false;

		var height = subjectMenu.offsetHeight;
		var below = window.innerHeight - rect.bottom - MENU_GAP - SCREEN_MARGIN;
		var above = rect.top - MENU_GAP - SCREEN_MARGIN;
		var opensAbove = height > below && above > below;
		var room = opensAbove ? above : below;
		var shown = Math.min(height, room);
		subjectMenu.style.maxHeight = room + 'px';
		subjectMenu.style.top = (opensAbove ? rect.top - MENU_GAP - shown : rect.bottom + MENU_GAP) + 'px';
		button.setAttribute('aria-expanded', 'true');
	}

	function placeSubmenu(item) {
		var submenu = item.querySelector('.subject-submenu');
		var itemRect = item.getBoundingClientRect();
		var menuRect = subjectMenu.getBoundingClientRect();
		submenu.style.maxHeight = (window.innerHeight - 2 * SCREEN_MARGIN) + 'px';
		var width = submenu.offsetWidth;
		var height = submenu.offsetHeight;
		var fitsRight = menuRect.right + width <= window.innerWidth - SCREEN_MARGIN;
		var top = Math.min(itemRect.top - MENU_GAP - 1, window.innerHeight - SCREEN_MARGIN - height);
		submenu.style.left = (fitsRight ? menuRect.right - MENU_GAP : menuRect.left - width + MENU_GAP) + 'px';
		submenu.style.top = Math.max(SCREEN_MARGIN, top) + 'px';
	}

	function closeMenu() {
		if (subjectMenu.hidden) return;
		subjectMenu.hidden = true;
		subjectMenu.innerHTML = '';
		formHost.querySelectorAll('.subject-picker').forEach(function (button) {
			button.setAttribute('aria-expanded', 'false');
		});
	}

	function openCategory(item) {
		subjectMenu.querySelectorAll('.subject-menu-category').forEach(function (li) {
			li.classList.toggle('open', li === item);
		});
		placeSubmenu(item);
	}

	function choose(node, label, values) {
		var note = renameFromMenu(node, label, values);
		customNodeId = null;
		Render.renderTree();
		renderEditorForm();
		if (note) alert(note);
	}

	function chooseSubject(id) {
		var node = selectedNode();
		if (!node) return;
		Subjects.categories().forEach(function (category) {
			category.subjects.forEach(function (subject) {
				if (Subjects.subjectId(category, subject) === id) choose(node, category.key, [subject.key]);
			});
		});
	}

	function chooseLabel(label) {
		var node = selectedNode();
		if (node) choose(node, label, node.value);
	}

	function chooseApproachType(typeKey) {
		var node = selectedNode();
		if (node) chooseLabel(Aspects.typeLabel(subjectValueAbove(node), typeKey));
	}

	function switchSubjectList(key) {
		if (key === Subjects.getActiveList()) return;
		Subjects.setActiveList(key);
		var node = selectedNode();
		var scrollTop = formHost.scrollTop;
		renderEditorForm();
		var picker = document.getElementById('f-subject');
		if (!node || !picker) return;
		var reopen = function () {
			if (!document.body.contains(picker) || selectedNode() !== node) return;
			openMenu(picker, subjectMenuHtml(node));
			subjectMenu.querySelector('[data-subject-list="' + key + '"]').focus();
		};
		if (formHost.scrollTop === scrollTop) reopen();
		else formHost.addEventListener('scroll', reopen, { once: true });
	}

	function chooseCustom() {
		var node = selectedNode();
		if (!node) return;
		customNodeId = node.id;
		renderEditorForm();
		document.getElementById('f-label').focus();
	}

	subjectMenu.addEventListener('mouseover', function (e) {
		var category = e.target.closest('.subject-menu-category');
		if (category) openCategory(category);
	});

	subjectMenu.addEventListener('focusin', function (e) {
		var category = e.target.closest('.subject-menu-category');
		if (category) openCategory(category);
	});

	subjectMenu.addEventListener('scroll', function () {
		var open = subjectMenu.querySelector('.subject-menu-category.open');
		if (open) placeSubmenu(open);
	});

	subjectMenu.addEventListener('click', function (e) {
		var btn = e.target.closest('button');
		if (!btn) return;
		if (btn.hasAttribute('data-subject-list')) switchSubjectList(btn.getAttribute('data-subject-list'));
		else if (btn.hasAttribute('data-subject')) chooseSubject(btn.getAttribute('data-subject'));
		else if (btn.hasAttribute('data-approach-type')) chooseApproachType(btn.getAttribute('data-approach-type'));
		else if (btn.hasAttribute('data-feature')) chooseLabel(btn.getAttribute('data-feature'));
		else if (btn.hasAttribute('data-custom')) chooseCustom();
		else if (btn.hasAttribute('data-category')) openCategory(btn.parentNode);
	});

	document.addEventListener('click', function (e) {
		if (!e.target.closest('#subject-menu, .subject-picker')) closeMenu();
	}, true);

	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') closeMenu();
	});

	window.addEventListener('resize', closeMenu);

	[['add-and-child', addChildTo, 'AND'], ['add-xor-child', addChildTo, 'XOR'],
		['add-and-parent', addParentTo, 'AND'], ['add-xor-parent', addParentTo, 'XOR']].forEach(function (button) {
		on(button[0], 'click', function () {
			var node = selectedNode();
			if (node) button[1](node, button[2]);
		});
	});

	document.addEventListener('pointerdown', flushEdit, true);
	document.addEventListener('mousedown', function () { mouseIsDown = true; }, true);
	document.addEventListener('mouseup', function () { mouseIsDown = false; }, true);

	document.addEventListener('scroll', function (e) {
		if (!subjectMenu.contains(e.target)) closeMenu();
	}, true);

	return {
		renderEditorForm: renderEditorForm,
		subjectListToggleHtml: subjectListToggleHtml,
		addChildTo: addChildTo,
		deleteNode: deleteNode
	};
})(NovaDM.Model, NovaDM.History, NovaDM.Render, NovaDM.Calculations, NovaDM.Util, NovaDM.Subjects,
	NovaDM.Aspects);
