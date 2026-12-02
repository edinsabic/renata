window.NovaDM = window.NovaDM || {};

/**
 * The Generate tree panel: a checklist of the predefined subjects of the subject list in use, filtered by
 * renovation depth, and of the custom subjects under Other, that replaces the tree with one Subject node per
 * checked subject.
 */
NovaDM.TreeGenerator = (function (Model, History, Render, EditorForm, Subjects, Util) {
	'use strict';

	var PANEL_GAP = 6;

	var escapeHtml = Util.escapeHtml;

	var openBtn = document.getElementById('generate-tree-btn');
	var panel = document.getElementById('generator-panel');
	var body = document.getElementById('generator-body');
	var countEl = document.getElementById('generator-count');
	var generateBtn = document.getElementById('generator-generate-btn');
	var viewportTree = panel.parentNode;

	var depth = deepestDepth();
	var checked = {};
	var checkedList = Subjects.getActiveList();
	var checkedCustom = {};
	var addedCustoms = [];
	var customList = [];
	var otherOpen = false;
	var otherNote = '';

	function deepestDepth() {
		var depths = Subjects.depths();
		return depths.length > 0 ? depths[depths.length - 1].key : null;
	}

	function reset() {
		depth = deepestDepth();
		checked = {};
		checkedList = Subjects.getActiveList();
		checkedCustom = {};
		addedCustoms = [];
		customList = [];
		otherOpen = false;
		otherNote = '';
		closePanel();
	}

	function eachSubject(visit) {
		Subjects.categories().forEach(function (category) {
			category.subjects.forEach(function (subject) {
				visit(Subjects.subjectId(category, subject), subject, category);
			});
		});
	}

	function selectedIds() {
		var ids = [];
		eachSubject(function (id, subject) {
			if (checked[id] && Subjects.isInDepth(subject, depth)) ids.push(id);
		});
		return ids;
	}

	/* ---------- Custom subjects ---------- */

	function customSubject(label, values) {
		return { id: 'custom/' + JSON.stringify([label, values]), label: label, value: values.slice() };
	}

	function inListInUse(label, values) {
		var match = Subjects.find(label, values);
		return !!match && match.listKey === Subjects.getActiveList();
	}

	/** Returns the Subject nodes of the tree on screen and of every version that aren't in the list in use. */
	function documentCustoms() {
		var found = [];
		var seen = {};
		var trees = [Model.treeSpecs()].concat(History.getState().snapshots.map(function (s) { return s.tree; }));
		(function walk(nodes) {
			nodes.forEach(function (n) {
				var label = String(n.label || '').trim();
				var values = Model.parseValues(n.value);
				if (n.nodeClass === 'Subject' && (label !== '' || values.length > 0) && !inListInUse(label, values)) {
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

	function customs() {
		var list = documentCustoms();
		var ids = list.map(function (s) { return s.id; });
		addedCustoms.forEach(function (s) {
			if (ids.indexOf(s.id) === -1) list.push({ id: s.id, label: s.label, value: s.value, isAdded: true });
		});
		return list;
	}

	function selectedCustoms() {
		return customList.filter(function (s) { return checkedCustom[s.id]; });
	}

	function customName(subject) {
		var values = subject.value.join('; ');
		if (subject.label && values) return subject.label + ' › ' + values;
		return subject.label || values;
	}

	function addCustom() {
		var label = body.querySelector('[data-gen-custom-input="label"]').value.trim();
		var values = Model.parseValues(body.querySelector('[data-gen-custom-input="value"]').value);
		otherNote = '';
		if (!label && values.length === 0) {
			otherNote = 'Type a label, a value or both.';
		} else if (inListInUse(label, values)) {
			var match = Subjects.find(label, values);
			checked[Subjects.subjectId(match.category, match.subject)] = true;
			otherNote = match.category.name + ' › ' + match.subject.name + ' is in the list above' +
				(Subjects.isInDepth(match.subject, depth)
					? ', so it is now ticked.'
					: ', at a deeper renovation depth.');
		} else {
			var subject = customSubject(label, values);
			var exists = customList.some(function (s) { return s.id === subject.id; });
			if (!exists) addedCustoms.push(subject);
			checkedCustom[subject.id] = true;
		}
		renderBody();
		body.querySelector('[data-gen-custom-input="label"]').focus();
	}

	function removeCustom(id) {
		addedCustoms = addedCustoms.filter(function (s) { return s.id !== id; });
		delete checkedCustom[id];
		renderBody();
	}

	/* ---------- Rendering ---------- */

	function depthsHtml() {
		var depths = Subjects.depths();
		if (depths.length === 0) return '';
		return '<div class="gen-row" role="radiogroup" aria-label="Renovation depth">' +
			'<span class="note">Renovation depth</span>' +
			depths.map(function (d) {
				return '<label class="gen-depth">' +
					'<input type="radio" name="gen-depth" value="' + escapeHtml(d.key) + '"' +
					(d.key === depth ? ' checked' : '') + ' /> ' + escapeHtml(d.name) +
					'</label>';
			}).join('') +
			'</div>';
	}

	function checkboxHtml(attribute, id, name, enabled, isChecked) {
		return '<input type="checkbox" ' + attribute + '="' + escapeHtml(id) + '"' +
			(isChecked && enabled ? ' checked' : '') + (enabled ? '' : ' disabled') + ' />' +
			'<span>' + escapeHtml(name) + '</span>';
	}

	function categoriesHtml() {
		return Subjects.categories().map(function (category) {
			var items = category.subjects.map(function (subject) {
				var id = Subjects.subjectId(category, subject);
				var enabled = Subjects.isInDepth(subject, depth);
				return '<label class="gen-subject' + (enabled ? '' : ' is-disabled') + '">' +
					checkboxHtml('data-gen-subject', id, subject.name, enabled, checked[id]) +
					'</label>';
			}).join('');
			return '<fieldset class="gen-category">' +
				'<legend>' + escapeHtml(category.name) + '</legend>' + items +
				'</fieldset>';
		}).join('');
	}

	function otherHtml() {
		var list = customList;
		var items = list.map(function (subject) {
			var remove = subject.isAdded
				? '<button class="gen-other-remove" type="button" data-gen-remove-custom="' + escapeHtml(subject.id) +
					'" aria-label="Remove ' + escapeHtml(customName(subject)) + '" title="Remove">&times;</button>'
				: '';
			return '<div class="gen-other-item">' +
				'<label class="gen-subject">' +
				checkboxHtml('data-gen-custom', subject.id, customName(subject), true, checkedCustom[subject.id]) +
				'</label>' + remove +
				'</div>';
		}).join('');
		var summary = list.length > 0 ? Util.plural(list.length, 'custom subject') : 'add your own subjects';
		return '<details class="gen-other"' + (otherOpen ? ' open' : '') + '>' +
			'<summary class="gen-other-summary"><strong>Other</strong>' +
			'<span class="note">' + escapeHtml(summary) + '</span></summary>' +
			(items ? '<div class="gen-other-list">' + items + '</div>' : '') +
			'<div class="gen-other-add">' +
				'<input type="text" data-gen-custom-input="label" placeholder="Label, e.g. architectural_element"' +
					' aria-label="Label" title="Label" />' +
				'<input type="text" data-gen-custom-input="value" placeholder="Value / options, e.g. windows"' +
					' aria-label="Value / options" title="Separate several options with ; or ," />' +
				'<button class="btn" type="button" data-gen="add-custom">Add</button>' +
			'</div>' +
			(otherNote ? '<div class="note">' + escapeHtml(otherNote) + '</div>' : '') +
			'</details>';
	}

	function renderBody() {
		if (checkedList !== Subjects.getActiveList()) {
			checked = {};
			checkedList = Subjects.getActiveList();
			depth = deepestDepth();
		}
		customList = customs();
		body.innerHTML =
			'<div class="gen-row">' + EditorForm.subjectListToggleHtml() + '</div>' +
			depthsHtml() +
			'<div class="gen-categories">' + categoriesHtml() + '</div>' +
			otherHtml() +
			'<div class="note">Source: ' + escapeHtml(Subjects.listName()) + '</div>';
		updateCount();
	}

	function switchList(key) {
		if (key === Subjects.getActiveList()) return;
		Subjects.setActiveList(key);
		otherNote = '';
		renderBody();
		EditorForm.renderEditorForm();
	}

	function updateCount() {
		var n = selectedIds().length + selectedCustoms().length;
		countEl.textContent = Util.plural(n, 'subject') + ' selected';
		generateBtn.disabled = n === 0;
	}

	function setAll(value) {
		eachSubject(function (id, subject) {
			if (Subjects.isInDepth(subject, depth)) checked[id] = value;
		});
		customList.forEach(function (subject) { checkedCustom[subject.id] = value; });
		renderBody();
	}

	/** Replaces the tree with the checked subjects; the version history is kept, so this is an unsaved change. */
	function generate() {
		var ids = selectedIds();
		var chosenCustoms = selectedCustoms();
		var n = ids.length + chosenCustoms.length;
		if (n === 0) return;
		var hasTree = Model.root.children.length > 0;
		if (hasTree && !confirm('Replace the current tree with a new tree of ' + Util.plural(n, 'subject') +
			'? You can undo this.')) {
			return;
		}
		var rootId = hasTree ? Model.root.children[0].id : null;
		var versionTrees = History.getState().snapshots.map(function (s) { return s.tree; });
		Model.replaceTree(Subjects.treeSpecs(ids, chosenCustoms, rootId), versionTrees);
		closePanel();
		Render.renderTree();
		EditorForm.renderEditorForm();
		Render.fitTraditionalView();
	}

	/* ---------- Opening and closing ---------- */

	function openPanel() {
		otherNote = '';
		renderBody();
		var top = openBtn.offsetTop + openBtn.offsetHeight + PANEL_GAP;
		panel.style.top = top + 'px';
		panel.style.maxHeight = (viewportTree.clientHeight - top - PANEL_GAP) + 'px';
		panel.hidden = false;
		openBtn.setAttribute('aria-expanded', 'true');
		openBtn.classList.add('is-open');
	}

	function closePanel() {
		panel.hidden = true;
		openBtn.setAttribute('aria-expanded', 'false');
		openBtn.classList.remove('is-open');
	}

	openBtn.addEventListener('click', function () {
		if (panel.hidden) openPanel();
		else closePanel();
	});

	panel.addEventListener('click', function (e) {
		var listBtn = e.target.closest('[data-subject-list]');
		if (listBtn) {
			switchList(listBtn.getAttribute('data-subject-list'));
			return;
		}
		var removeBtn = e.target.closest('[data-gen-remove-custom]');
		if (removeBtn) {
			removeCustom(removeBtn.getAttribute('data-gen-remove-custom'));
			return;
		}
		var btn = e.target.closest('[data-gen]');
		if (!btn || btn.disabled) return;
		var action = btn.getAttribute('data-gen');
		if (action === 'close') closePanel();
		else if (action === 'select-all') setAll(true);
		else if (action === 'clear') setAll(false);
		else if (action === 'add-custom') addCustom();
		else if (action === 'generate') generate();
	});

	panel.addEventListener('change', function (e) {
		var input = e.target;
		if (input.name === 'gen-depth') {
			depth = input.value;
			renderBody();
		} else if (input.hasAttribute('data-gen-subject')) {
			checked[input.getAttribute('data-gen-subject')] = input.checked;
			updateCount();
		} else if (input.hasAttribute('data-gen-custom')) {
			checkedCustom[input.getAttribute('data-gen-custom')] = input.checked;
			updateCount();
		}
	});

	panel.addEventListener('keydown', function (e) {
		if (e.key !== 'Enter' || !e.target.hasAttribute('data-gen-custom-input')) return;
		e.preventDefault();
		addCustom();
	});

	panel.addEventListener('toggle', function (e) {
		if (e.target.classList && e.target.classList.contains('gen-other')) otherOpen = e.target.open;
	}, true);

	document.addEventListener('click', function (e) {
		if (panel.hidden || panel.contains(e.target) || openBtn.contains(e.target)) return;
		if (!e.target.closest('[data-click-for="' + openBtn.id + '"]')) closePanel();
	}, true);

	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !panel.hidden) closePanel();
	});

	return {
		reset: reset
	};
})(NovaDM.Model, NovaDM.History, NovaDM.Render, NovaDM.EditorForm, NovaDM.Subjects, NovaDM.Util);
