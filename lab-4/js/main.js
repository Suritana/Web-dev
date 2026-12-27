(function () {
  'use strict';

  var STORAGE_KEY = 'todo-tasks';
  var THEME_KEY = 'theme';

  /* ---------- Элементы (только js-хуки: стили можно менять, не ломая скрипт) ---------- */
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  var els = {
    list: $('.js-task-list'),
    template: $('.js-task-template'),
    search: $('.js-search'),
    addButton: $('.js-add-task'),
    dialog: $('.js-task-dialog'),
    form: $('.js-task-form'),
    dialogTitle: $('.js-dialog-title'),
    titleInput: $('.js-title-input'),
    titleError: $('.js-title-error'),
    cancel: $('.js-close-dialog'),
    empty: $('.js-empty'),
    summary: $('.js-summary'),
    status: $('.js-status'),
    themeToggle: $('.js-theme-toggle'),
  };

  /* ---------- Хранилище ---------- */
  function loadTasks() {
    try {
      var data = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
      if (!Array.isArray(data)) {
        return [];
      }
      var seen = {};
      var result = [];
      data.forEach(function (item) {
        var valid =
          item &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          item.title.trim() !== '' &&
          !seen[item.id];
        if (valid) {
          seen[item.id] = true;
          result.push({ id: item.id, title: item.title, done: item.done === true });
        }
      });
      return result;
    } catch (e) {
      return []; // пусто, повреждённый JSON или недоступное хранилище: стартуем с пустого списка
    }
  }

  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      /* хранилище недоступно или переполнено: приложение продолжает работать без сохранения */
    }
  }

  /* ---------- Состояние ---------- */
  var tasks = loadTasks();
  var query = '';
  var editingId = null; // null — создаём новую задачу
  var opener = null; // кнопка, открывшая окно

  function createId() {
    // crypto.randomUUID() доступен не везде (например, по http://192.168.x.x), поэтому свой генератор
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function domId(taskId) {
    return 'task-' + taskId.replace(/[^a-zA-Z0-9_-]/g, '_');
  }

  function findTask(id) {
    return tasks.filter(function (task) {
      return task.id === id;
    })[0];
  }

  function matches(task) {
    return task.title.toLocaleLowerCase().indexOf(query.trim().toLocaleLowerCase()) !== -1;
  }

  /** Видимые задачи: сначала невыполненные, затем выполненные (порядок внутри групп сохраняется). */
  function visibleTasks() {
    var found = tasks.filter(matches);
    return found
      .filter(function (task) {
        return !task.done;
      })
      .concat(
        found.filter(function (task) {
          return task.done;
        }),
      );
  }

  /* ---------- Озвучивание изменений (aria-live) ---------- */
  var announceTimer = null;
  function announce(message) {
    els.status.textContent = '';
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(function () {
      els.status.textContent = message;
    }, 60);
  }

  /* ---------- Отрисовка ---------- */
  function createItem(task) {
    var item = els.template.content.firstElementChild.cloneNode(true);
    var base = domId(task.id);
    var checkbox = $('.js-task-checkbox', item);
    var title = $('.js-task-title', item);
    var editButton = $('.js-task-edit', item);
    var deleteButton = $('.js-task-delete', item);

    item.dataset.id = task.id;
    item.dataset.done = String(task.done);

    checkbox.id = base + '-done';
    checkbox.checked = task.done;

    title.id = base + '-title';
    title.htmlFor = checkbox.id;
    title.textContent = task.title; // textContent: пользовательский ввод не становится разметкой

    // Имя кнопки = её скрытый текст + название задачи; при переименовании обновляется само
    editButton.id = base + '-edit';
    editButton.setAttribute('aria-labelledby', editButton.id + ' ' + title.id);
    deleteButton.id = base + '-delete';
    deleteButton.setAttribute('aria-labelledby', deleteButton.id + ' ' + title.id);
    return item;
  }

  function focusPart(focus) {
    var item = Array.prototype.filter.call(els.list.children, function (el) {
      return el.dataset.id === focus.id;
    })[0];
    var target = item && $(focus.part === 'edit' ? '.js-task-edit' : '.js-task-checkbox', item);
    if (target) {
      target.focus();
    }
    return Boolean(target);
  }

  function render(focus) {
    var items = visibleTasks();
    var doneCount = tasks.filter(function (task) {
      return task.done;
    }).length;

    els.list.replaceChildren.apply(els.list, items.map(createItem));
    els.empty.hidden = items.length > 0;
    els.empty.textContent = tasks.length === 0 ? 'Задач пока нет. Добавьте первую!' : 'Ничего не найдено.';
    els.summary.textContent = 'Выполнено ' + doneCount + ' из ' + tasks.length;

    if (focus) {
      focusPart(focus);
    }
  }

  /* ---------- Диалог добавления и редактирования ---------- */
  function showError(message) {
    els.titleError.textContent = message;
    els.titleInput.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function openDialog(taskId, trigger) {
    var task = taskId ? findTask(taskId) : null;
    editingId = task ? task.id : null;
    opener = trigger;
    els.dialogTitle.textContent = task ? 'Редактировать задачу' : 'Новая задача';
    els.titleInput.value = task ? task.title : '';
    showError('');
    els.dialog.showModal();
    els.titleInput.focus(); // фокус в поле названия при открытии
  }

  els.form.addEventListener('submit', function (event) {
    event.preventDefault();
    var title = els.titleInput.value.trim();
    if (title === '') {
      showError('Введите название задачи.');
      els.titleInput.focus();
      return;
    }

    if (editingId) {
      var task = findTask(editingId);
      task.title = title;
      saveTasks();
      els.dialog.close();
      render({ id: task.id, part: 'edit' }); // список перерисован: возвращаем фокус на «Редактировать»
      announce('Задача переименована');
    } else {
      var created = { id: createId(), title: title, done: false };
      tasks.push(created);
      if (!matches(created)) {
        query = '';
        els.search.value = '';
      }
      saveTasks();
      els.dialog.close(); // фокус вернётся на кнопку «Добавить задачу»
      render();
      announce('Задача добавлена');
    }
  });

  els.cancel.addEventListener('click', function () {
    els.dialog.close();
  });

  // Клик по затемнённому фону закрывает окно
  els.dialog.addEventListener('click', function (event) {
    if (event.target === els.dialog) {
      els.dialog.close();
    }
  });

  // Запасной возврат фокуса (если браузер не сделал это сам); Esc закрывает окно нативно
  els.dialog.addEventListener('close', function () {
    if (opener && opener.isConnected) {
      opener.focus();
    }
    opener = null;
  });

  els.addButton.addEventListener('click', function () {
    openDialog(null, els.addButton);
  });

  /* ---------- Действия над задачами ---------- */
  function deleteTask(taskId) {
    var items = Array.prototype.slice.call(els.list.children); // в списке только видимые (с учётом поиска)
    var index = items.findIndex(function (el) {
      return el.dataset.id === taskId;
    });
    var neighbour = items[index + 1] || items[index - 1] || null;

    tasks = tasks.filter(function (task) {
      return task.id !== taskId;
    });
    saveTasks();
    render(neighbour ? { id: neighbour.dataset.id, part: 'checkbox' } : null);
    if (!neighbour) {
      els.addButton.focus(); // видимых задач не осталось
    }
    announce('Задача удалена');
  }

  els.list.addEventListener('click', function (event) {
    var item = event.target.closest('[data-task]');
    if (!item) {
      return;
    }
    if (event.target.closest('.js-task-delete')) {
      deleteTask(item.dataset.id);
    } else if (event.target.closest('.js-task-edit')) {
      openDialog(item.dataset.id, event.target.closest('.js-task-edit'));
    }
  });

  els.list.addEventListener('change', function (event) {
    var checkbox = event.target.closest('.js-task-checkbox');
    var item = checkbox && checkbox.closest('[data-task]');
    if (!item) {
      return;
    }
    var task = findTask(item.dataset.id);
    task.done = checkbox.checked;
    saveTasks();
    render({ id: task.id, part: 'checkbox' }); // задача переехала в другое место: фокус не теряем
    announce(task.done ? 'Задача выполнена' : 'Задача снова активна');
  });

  /* ---------- Поиск ---------- */
  var searchTimer = null;
  els.search.addEventListener('input', function () {
    query = els.search.value;
    render();
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(function () {
      announce('Найдено задач: ' + visibleTasks().length);
    }, 500);
  });

  /* ---------- Тема (если на странице есть переключатель) ---------- */
  function initTheme() {
    var toggle = els.themeToggle;
    if (!toggle) {
      return;
    }
    var root = document.documentElement;
    var icon = $('.js-theme-icon', toggle);

    // Первичную тему (localStorage или системная настройка) ставит скрипт в <head>
    function apply(theme) {
      var isDark = theme === 'dark';
      root.dataset.theme = isDark ? 'dark' : 'light';
      toggle.setAttribute('aria-pressed', String(isDark));
      if (icon) {
        icon.textContent = isDark ? '☀️' : '🌙';
      }
    }

    apply(root.dataset.theme);
    toggle.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply(next);
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        /* тема сменится, но не сохранится */
      }
    });
  }

  initTheme();
  render();
})();
