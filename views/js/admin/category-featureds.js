(function () {
  'use strict';

  var TYPE_WEIGHTS = [300, 400, 500, 600, 700, 800];

  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
      return;
    }
    document.addEventListener('DOMContentLoaded', fn);
  }

  function clone(data) {
    return JSON.parse(JSON.stringify(data || {}));
  }

  function defaultData() {
    return {
      intro: { title: '', description: '', heading_level: 'h2' },
      items: [],
      appearance: {
        columns: 2,
        intro_title: { font_size: 36, font_weight: 700, color: '#111827', center: false, uppercase: false },
        intro_description: { font_size: 18, font_weight: 400, color: '#4b5563', center: false, uppercase: false },
        box_title: { font_size: 20, font_weight: 700, color: '#1f2937', center: false, uppercase: false },
        box_title_hover: { font_size: 20, font_weight: 700, color: '#111827', center: false, uppercase: false },
        box_content: { font_size: 16, font_weight: 400, color: '#4b5563', center: false, uppercase: false },
        box_background: '#ffffff',
        box_border_color: '#e5e7eb',
        box_border_width: 1,
        box_border_radius: 8,
        badge_background: '#111827',
        badge_color: '#ffffff'
      }
    };
  }

  function ensureData(payload) {
    var merged = defaultData();
    if (!payload || typeof payload !== 'object') {
      return merged;
    }
    merged.intro = Object.assign(merged.intro, payload.intro || {});
    merged.items = Array.isArray(payload.items) ? payload.items : [];
    merged.appearance = Object.assign(merged.appearance, payload.appearance || {});
    if (typeof merged.appearance.columns !== 'number') {
      merged.appearance.columns = parseInt(merged.appearance.columns, 10) || 2;
    }
    if (merged.appearance.columns < 1 || merged.appearance.columns > 4) {
      merged.appearance.columns = 2;
    }
    return merged;
  }

  function getPayloadInput() {
    return document.querySelector('input.dc-category-featureds-payload');
  }

  function parsePayload(input) {
    try {
      return ensureData(JSON.parse(input.value || '{}'));
    } catch (e) {
      return defaultData();
    }
  }

  function selectOptions(values, selected) {
    return values.map(function (v) {
      return '<option value="' + v + '"' + (String(v) === String(selected) ? ' selected' : '') + '>' + v + '</option>';
    }).join('');
  }

  function boolSelect(current) {
    return '' +
      '<option value="0"' + (!current ? ' selected' : '') + '>Nie</option>' +
      '<option value="1"' + (current ? ' selected' : '') + '>Tak</option>';
  }

  function typographyGroup(id, title, values) {
    values = values || {};
    return '' +
      '<div class="dc-featureds-typography-group">' +
      '<h5>' + title + '</h5>' +
      '<div class="form-group"><label>Font size (px)</label><input type="number" min="8" class="form-control" data-path="' + id + '.font_size" value="' + (values.font_size || 16) + '"></div>' +
      '<div class="form-group"><label>Font weight</label><select class="form-control" data-path="' + id + '.font_weight">' + selectOptions(TYPE_WEIGHTS, values.font_weight || 400) + '</select></div>' +
      '<div class="form-group"><label>Kolor</label><input type="color" class="form-control dc-color" data-path="' + id + '.color" value="' + (values.color || '#111111') + '"></div>' +
      '<div class="form-group"><label>Wycentrowanie</label><select class="form-control" data-path="' + id + '.center">' + boolSelect(!!values.center) + '</select></div>' +
      '<div class="form-group"><label>Uppercase</label><select class="form-control" data-path="' + id + '.uppercase">' + boolSelect(!!values.uppercase) + '</select></div>' +
      '</div>';
  }

  function columnsSelect(selected) {
    var opts = [1, 2, 3, 4].map(function (n) {
      return '<option value="' + n + '"' + (n === selected ? ' selected' : '') + '>' + n + '</option>';
    }).join('');
    return '<div class="form-group"><label>Liczba kolumn (desktop)</label><select class="form-control" data-path="appearance.columns">' + opts + '</select></div>';
  }

  function featuredItemRow(item, index, expandedIndex) {
    var isExpanded = expandedIndex === index;
    return '' +
      '<div class="dc-featureds-item card mb-2' + (isExpanded ? ' is-expanded' : '') + '" data-index="' + index + '" draggable="true">' +
      '<div class="dc-featureds-item-head">' +
      '<strong>Featured #' + (index + 1) + '</strong>' +
      '<div class="dc-featureds-item-actions">' +
      '<button type="button" class="dc-featureds-toggle-btn js-dc-toggle-item" aria-expanded="' + (isExpanded ? 'true' : 'false') + '"><span class="dc-featureds-chevron"></span></button>' +
      '<button type="button" class="dc-featureds-remove-btn js-dc-remove-item" title="Usuń" aria-label="Usuń"><span aria-hidden="true">🗑</span></button>' +
      '</div>' +
      '</div>' +
      '<div class="dc-featureds-item-body">' +
      '<div class="card-body">' +
      '<div class="form-group mt-2"><label>Tytuł</label><input type="text" class="form-control js-dc-box-title" value="' + escapeHtml(item.title || '') + '"></div>' +
      '<div class="form-group"><label>Treść</label><textarea class="form-control js-dc-box-content" rows="4">' + escapeHtml(item.content || '') + '</textarea></div>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildFeaturedPanelInner(state) {
    return '' +
      '<div class="alert alert-info mb-3">Zmiany w sekcji Featured zapisują się przy zapisie kategorii.</div>' +
      '<ul class="nav nav-tabs dc-featureds-inner-tabs">' +
      '<li class="nav-item"><a class="nav-link active" href="#" data-tab="intro">Intro</a></li>' +
      '<li class="nav-item"><a class="nav-link" href="#" data-tab="boxes">Featured</a></li>' +
      '<li class="nav-item"><a class="nav-link" href="#" data-tab="appearance">Wygląd</a></li>' +
      '</ul>' +
      '<div class="dc-featureds-tab-content mt-3">' +
      '<div class="dc-tab-panel active" data-panel="intro">' +
      '<div class="form-group"><label>Tytuł sekcji</label><input type="text" class="form-control" data-path="intro.title" value="' + escapeHtml(state.intro.title || '') + '"></div>' +
      '<div class="form-group"><label>Opis sekcji</label><textarea class="form-control" rows="4" data-path="intro.description">' + escapeHtml(state.intro.description || '') + '</textarea></div>' +
      '<div class="form-group"><label>Poziom nagłówka</label><select class="form-control" data-path="intro.heading_level">' +
      '<option value="h1"' + (state.intro.heading_level === 'h1' ? ' selected' : '') + '>H1</option>' +
      '<option value="h2"' + (state.intro.heading_level === 'h2' ? ' selected' : '') + '>H2</option>' +
      '<option value="h3"' + (state.intro.heading_level === 'h3' ? ' selected' : '') + '>H3</option>' +
      '<option value="h4"' + (state.intro.heading_level === 'h4' ? ' selected' : '') + '>H4</option>' +
      '<option value="h5"' + (state.intro.heading_level === 'h5' ? ' selected' : '') + '>H5</option>' +
      '<option value="h6"' + (state.intro.heading_level === 'h6' ? ' selected' : '') + '>H6</option>' +
      '</select></div>' +
      '</div>' +
      '<div class="dc-tab-panel" data-panel="boxes">' +
      '<div class="mb-2"><button type="button" class="btn btn-primary js-dc-add-item">Dodaj box</button></div>' +
      '<div class="js-dc-items"></div>' +
      '</div>' +
      '<div class="dc-tab-panel" data-panel="appearance">' +
      columnsSelect(state.appearance.columns) +
      '<div class="dc-featureds-appearance-grid">' +
      '<div class="dc-featureds-pane"><h4>Intro</h4>' +
      typographyGroup('appearance.intro_title', 'Tytuł', state.appearance.intro_title) +
      typographyGroup('appearance.intro_description', 'Opis', state.appearance.intro_description) +
      '</div>' +
      '<div class="dc-featureds-pane"><h4>Boxy</h4>' +
      typographyGroup('appearance.box_title', 'Tytuł boxa', state.appearance.box_title) +
      typographyGroup('appearance.box_title_hover', 'Tytuł boxa (hover)', state.appearance.box_title_hover) +
      typographyGroup('appearance.box_content', 'Treść', state.appearance.box_content) +
      '<div class="form-group"><label>Tło boxa</label><input type="color" class="form-control dc-color" data-path="appearance.box_background" value="' + state.appearance.box_background + '"></div>' +
      '<div class="form-group"><label>Kolor obramowania</label><input type="color" class="form-control dc-color" data-path="appearance.box_border_color" value="' + state.appearance.box_border_color + '"></div>' +
      '<div class="form-group"><label>Grubość obramowania (px)</label><input type="number" min="0" class="form-control" data-path="appearance.box_border_width" value="' + state.appearance.box_border_width + '"></div>' +
      '<div class="form-group"><label>Border radius (px)</label><input type="number" min="0" class="form-control" data-path="appearance.box_border_radius" value="' + state.appearance.box_border_radius + '"></div>' +
      '<div class="form-group"><label>Kolor tła numerka</label><input type="color" class="form-control dc-color" data-path="appearance.badge_background" value="' + state.appearance.badge_background + '"></div>' +
      '<div class="form-group"><label>Kolor tekstu numerka</label><input type="color" class="form-control dc-color" data-path="appearance.badge_color" value="' + state.appearance.badge_color + '"></div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function setPath(obj, path, value) {
    var parts = path.split('.');
    var current = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]] || typeof current[parts[i]] !== 'object') {
        current[parts[i]] = {};
      }
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
  }

  function readByType(input) {
    if (input.getAttribute('data-path') === 'appearance.columns') {
      var c = parseInt(input.value, 10);
      return c >= 1 && c <= 4 ? c : 2;
    }
    if (input.type === 'number') {
      return parseInt(input.value || '0', 10) || 0;
    }
    if (input.tagName === 'SELECT' && (input.value === '0' || input.value === '1')) {
      return input.value === '1';
    }
    return input.value;
  }

  function renderItems(container, state, expandedIndex) {
    var itemsContainer = container.querySelector('.js-dc-items');
    if (!itemsContainer) {
      return;
    }
    itemsContainer.innerHTML = '';
    state.items.forEach(function (item, index) {
      itemsContainer.insertAdjacentHTML('beforeend', featuredItemRow(item, index, expandedIndex));
    });
    renumberItems(container);
  }

  function renumberItems(container) {
    var nodes = container.querySelectorAll('.js-dc-items .dc-featureds-item');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute('data-index', String(i));
      var title = nodes[i].querySelector('.dc-featureds-item-head strong');
      if (title) {
        title.textContent = 'Featured #' + (i + 1);
      }
    }
  }

  function bindInnerTabs(container) {
    container.querySelectorAll('[data-tab]').forEach(function (tab) {
      tab.addEventListener('click', function (e) {
        e.preventDefault();
        container.querySelectorAll('.dc-featureds-inner-tabs [data-tab]').forEach(function (x) { x.classList.remove('active'); });
        container.querySelectorAll('.dc-featureds-tab-content .dc-tab-panel').forEach(function (x) { x.classList.remove('active'); });
        tab.classList.add('active');
        var panel = container.querySelector('.dc-tab-panel[data-panel="' + tab.getAttribute('data-tab') + '"]');
        if (panel) {
          panel.classList.add('active');
        }
      });
    });
  }

  function bindFeaturedPanel(container, state, payloadInput, getExpanded, setExpanded) {
    function syncPayload() {
      payloadInput.value = JSON.stringify(state);
    }

    bindInnerTabs(container);
    renderItems(container, state, getExpanded());
    syncPayload();

    container.addEventListener('click', function (e) {
      if (e.target.classList.contains('js-dc-add-item')) {
        state.items.push({ title: '', content: '' });
        setExpanded(state.items.length - 1);
        renderItems(container, state, getExpanded());
        syncPayload();
      }
      if (e.target.closest('.js-dc-toggle-item')) {
        var toggleNode = e.target.closest('.dc-featureds-item');
        var toggleIndex = parseInt(toggleNode.getAttribute('data-index'), 10);
        setExpanded(getExpanded() === toggleIndex ? null : toggleIndex);
        renderItems(container, state, getExpanded());
        syncPayload();
      }
      if (e.target.closest('.js-dc-remove-item')) {
        var itemNode = e.target.closest('.dc-featureds-item');
        var index = parseInt(itemNode.getAttribute('data-index'), 10);
        state.items.splice(index, 1);
        if (getExpanded() === index) {
          setExpanded(null);
        } else if (getExpanded() !== null && getExpanded() > index) {
          setExpanded(getExpanded() - 1);
        }
        renderItems(container, state, getExpanded());
        syncPayload();
      }
    });

    var draggedIndex = null;
    container.addEventListener('dragstart', function (e) {
      var itemNode = e.target.closest('.dc-featureds-item');
      if (!itemNode) {
        return;
      }
      draggedIndex = parseInt(itemNode.getAttribute('data-index'), 10);
      itemNode.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(draggedIndex));
    });

    container.addEventListener('dragover', function (e) {
      var targetNode = e.target.closest('.dc-featureds-item');
      if (!targetNode || draggedIndex === null) {
        return;
      }
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      container.querySelectorAll('.dc-featureds-item').forEach(function (node) {
        node.classList.remove('is-drop-target');
      });
      targetNode.classList.add('is-drop-target');
    });

    container.addEventListener('drop', function (e) {
      var targetNode = e.target.closest('.dc-featureds-item');
      if (!targetNode || draggedIndex === null) {
        return;
      }
      e.preventDefault();
      var targetIndex = parseInt(targetNode.getAttribute('data-index'), 10);
      if (targetIndex === draggedIndex) {
        return;
      }
      var movedItem = state.items.splice(draggedIndex, 1)[0];
      state.items.splice(targetIndex, 0, movedItem);
      setExpanded(null);
      renderItems(container, state, getExpanded());
      renumberItems(container);
      syncPayload();
    });

    container.addEventListener('dragend', function () {
      draggedIndex = null;
      container.querySelectorAll('.dc-featureds-item').forEach(function (node) {
        node.classList.remove('is-dragging');
        node.classList.remove('is-drop-target');
      });
    });

    container.addEventListener('input', function (e) {
      if (e.target.classList.contains('js-dc-box-title') || e.target.classList.contains('js-dc-box-content')) {
        var itemNode = e.target.closest('.dc-featureds-item');
        var index = parseInt(itemNode.getAttribute('data-index'), 10);
        state.items[index].title = itemNode.querySelector('.js-dc-box-title').value;
        state.items[index].content = itemNode.querySelector('.js-dc-box-content').value;
        syncPayload();
        return;
      }

      var path = e.target.getAttribute('data-path');
      if (!path) {
        return;
      }
      setPath(state, path, readByType(e.target));
      syncPayload();
    });
  }

  function injectCategoryTabs(payloadInput, state) {
    var formWrapper = document.querySelector('.card .card-body .form-wrapper');
    if (!formWrapper) {
      return null;
    }

    var expandedIndex = null;

    var outerNav = document.createElement('ul');
    outerNav.className = 'nav nav-tabs dc-category-featureds-outer-tabs mb-3';
    outerNav.innerHTML =
      '<li class="nav-item"><a class="nav-link active" href="#" data-outer-tab="main">Kategoria</a></li>' +
      '<li class="nav-item"><a class="nav-link" href="#" data-outer-tab="featured">Featureds</a></li>';

    var mainPanel = document.createElement('div');
    mainPanel.className = 'dc-outer-tab-panel active';
    mainPanel.setAttribute('data-outer-panel', 'main');
    var parent = formWrapper.parentNode;
    parent.insertBefore(outerNav, formWrapper);
    parent.insertBefore(mainPanel, formWrapper);
    mainPanel.appendChild(formWrapper);

    var featuredPanel = document.createElement('div');
    featuredPanel.className = 'dc-outer-tab-panel';
    featuredPanel.setAttribute('data-outer-panel', 'featured');
    featuredPanel.innerHTML = buildFeaturedPanelInner(state);
    parent.insertBefore(featuredPanel, mainPanel.nextSibling);

    bindFeaturedPanel(featuredPanel, state, payloadInput, function () { return expandedIndex; }, function (v) { expandedIndex = v; });

    outerNav.querySelectorAll('[data-outer-tab]').forEach(function (tab) {
      tab.addEventListener('click', function (e) {
        e.preventDefault();
        var name = tab.getAttribute('data-outer-tab');
        outerNav.querySelectorAll('[data-outer-tab]').forEach(function (x) { x.classList.remove('active'); });
        tab.classList.add('active');
        parent.querySelectorAll('.dc-outer-tab-panel').forEach(function (p) {
          var show = p.getAttribute('data-outer-panel') === name;
          p.style.display = show ? 'block' : 'none';
          p.classList.toggle('active', show);
        });
      });
    });

    return featuredPanel;
  }

  ready(function () {
    var payloadInput = getPayloadInput();
    if (!payloadInput) {
      return;
    }

    var source = window.dcCategoryFeaturedsInitialData || parsePayload(payloadInput);
    var state = ensureData(clone(source));
    payloadInput.value = JSON.stringify(state);

    injectCategoryTabs(payloadInput, state);

    var form = payloadInput.closest('form');
    if (form) {
      form.addEventListener('submit', function () {
        payloadInput.value = JSON.stringify(state);
      });
    }
  });
})();
