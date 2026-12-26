'use strict';

(function ($) {
  // Если в системе включено «уменьшить движение», отключаем анимации jQuery.
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $.fx.off = true;
  }

  /* ========== Вспомогательные функции ========== */

  function headerHeight() {
    return $('.header').outerHeight() || 0;
  }

  /** Плавный скролл к элементу по hash (например, "#about"). */
  function scrollToHash(hash) {
    var $target = $(hash);
    if (!$target.length) {
      return;
    }
    var top = Math.max(0, $target.offset().top - headerHeight());
    $('html, body').stop(true).animate({ scrollTop: top }, 600);
    // Адрес с #якорем обновляем, но не ломаем скролл, если браузер запрещает pushState (например, file://).
    try {
      window.history.pushState(null, '', hash);
    } catch (e) {
      /* без обновления адреса */
    }
  }

  /* ========== Симуляция сервера для $.ajax() ==========
     Запросы на /api/feedback не уходят в сеть: транспорт отвечает сам через 1,2 с.
     Адрес почты, оканчивающийся на @fail.test, приводит к ответу 500 (проверка ветки ошибки). */
  $.ajaxTransport('+*', function (options) {
    if (options.url !== '/api/feedback') {
      return undefined; // остальные запросы (например, portfolio.json) идут обычным путём
    }
    var timer;
    return {
      send: function (headers, complete) {
        var payload = {};
        try {
          payload = JSON.parse(options.data);
        } catch (e) {
          payload = {};
        }
        timer = setTimeout(function () {
          if (/@fail\.test$/i.test(payload.email || '')) {
            complete(500, 'Internal Server Error', { text: JSON.stringify({ ok: false }) });
          } else {
            complete(200, 'OK', { text: JSON.stringify({ ok: true, id: Date.now() }) });
          }
        }, 1200);
      },
      abort: function () {
        clearTimeout(timer);
      },
    };
  });

  /* ========== 0. Переключатель светлой / тёмной темы ========== */
  function initTheme() {
    var STORAGE_KEY = 'theme';
    var $html = $('html');
    var $toggle = $('.js-theme-toggle');
    var $icon = $toggle.find('.js-theme-icon');

    // Первичную тему (из localStorage или системной настройки) ставит скрипт в <head>.
    function apply(theme) {
      var isDark = theme === 'dark';
      $html.attr('data-theme', isDark ? 'dark' : 'light');
      $toggle.attr('aria-pressed', String(isDark));
      $icon.text(isDark ? '☀️' : '🌙');
    }

    apply($html.attr('data-theme'));

    $toggle.on('click', function () {
      var next = $html.attr('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {
        /* хранилище недоступно: тема сменится, но не сохранится */
      }
    });
  }

  /* ========== 1. Выпадающее меню ========== */
  function initMenu() {
    var $toggle = $('.js-menu-toggle');
    var $nav = $('.js-menu-panel');

    function closeMenu() {
      if ($nav.is(':visible')) {
        $nav.stop(true, true).slideUp(150);
        $toggle.attr('aria-expanded', 'false');
      }
    }

    $toggle.on('click', function () {
      $nav.stop(true, true);
      var willOpen = $nav.is(':hidden');
      $nav.slideToggle(200);
      $toggle.attr('aria-expanded', String(willOpen));
    });

    // Клик вне меню и клавиша Esc закрывают его.
    $(document).on('click', function (event) {
      if (!$(event.target).closest('.js-menu').length) {
        closeMenu();
      }
    });
    $(document).on('keydown', function (event) {
      if (event.key === 'Escape' && $nav.is(':visible')) {
        closeMenu();
        $toggle.trigger('focus');
      }
    });

    // Все якорные ссылки прокручивают страницу плавно; меню после выбора закрывается.
    $(document).on('click', 'a[href^="#"]:not([data-native-anchor])', function (event) {
      var hash = this.hash;
      if (!hash || hash === '#') {
        return;
      }
      event.preventDefault();
      closeMenu();
      scrollToHash(hash);
    });
  }

  /* ========== 2. Подсветка пункта меню при скролле и кнопка «Вверх» ========== */
  function initScrollEffects() {
    var $links = $('.js-menu-link');
    var $backToTop = $('.js-back-to-top');
    var backToTopVisible = false;
    var ticking = false;

    function updateActiveLink() {
      var scrollTop = $(window).scrollTop();
      var position = scrollTop + headerHeight() + 40;
      var currentId = null;

      $links.each(function () {
        var $section = $(this.hash);
        if ($section.length && $section.offset().top <= position) {
          currentId = this.hash;
        }
      });

      // У самого низа страницы подсвечиваем последний раздел.
      if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 2) {
        currentId = $links.last().attr('href');
      }

      $links.removeClass('menu__link--active').removeAttr('aria-current');
      if (currentId) {
        $links.filter('[href="' + currentId + '"]').addClass('menu__link--active').attr('aria-current', 'true');
      }
    }

    function updateBackToTop() {
      var shouldShow = $(window).scrollTop() > 400;
      if (shouldShow && !backToTopVisible) {
        backToTopVisible = true;
        $backToTop.stop(true, true).fadeIn(200);
      } else if (!shouldShow && backToTopVisible) {
        backToTopVisible = false;
        $backToTop.stop(true, true).fadeOut(200);
      }
    }

    function onScroll() {
      if (ticking) {
        return;
      }
      ticking = true;
      window.requestAnimationFrame(function () {
        updateActiveLink();
        updateBackToTop();
        ticking = false;
      });
    }

    $(window).on('scroll resize', onScroll);
    $backToTop.on('click', function () {
      $('html, body').stop(true).animate({ scrollTop: 0 }, 600);
    });
    updateActiveLink();
    updateBackToTop();
  }

  /* ========== 3. Карусель навыков ========== */
  function initCarousel() {
    var INTERVAL = 4000;
    var $carousel = $('.js-carousel');
    var $track = $carousel.find('.js-carousel-track');
    var $slides = $track.children('.js-carousel-slide');
    var $dots = $('.js-carousel-dots');
    var $pause = $('.js-carousel-pause');
    var count = $slides.length;
    var index = 0;
    var timer = null;
    var userPaused = false;
    var hovered = false;

    function goTo(newIndex) {
      index = (newIndex + count) % count;
      $track.css('transform', 'translateX(' + -100 * index + '%)');
      $slides.each(function (i) {
        $(this).attr('aria-hidden', String(i !== index));
      });
      $dots.children().each(function (i) {
        $(this).toggleClass('carousel__dot--active', i === index).attr('aria-current', i === index ? 'true' : 'false');
      });
    }

    function stop() {
      clearInterval(timer);
      timer = null;
    }

    function start() {
      stop();
      if (!userPaused && !hovered && count > 1) {
        timer = setInterval(function () {
          goTo(index + 1);
        }, INTERVAL);
      }
    }

    $slides.each(function (i) {
      $('<button>', { type: 'button', class: 'carousel__dot', 'aria-label': 'Слайд ' + (i + 1) })
        .on('click', function () {
          goTo(i);
          start();
        })
        .appendTo($dots);
    });

    $('.js-carousel-prev').on('click', function () {
      goTo(index - 1);
      start();
    });
    $('.js-carousel-next').on('click', function () {
      goTo(index + 1);
      start();
    });

    $pause.on('click', function () {
      userPaused = !userPaused;
      $pause
        .text(userPaused ? '▶' : '❚❚')
        .attr('aria-label', userPaused ? 'Включить автопрокрутку' : 'Остановить автопрокрутку');
      start();
    });

    // Пока курсор над каруселью или фокус внутри неё, автопрокрутка стоит.
    $carousel.on('mouseenter focusin', function () {
      hovered = true;
      start();
    });
    $carousel.on('mouseleave focusout', function () {
      hovered = false;
      start();
    });

    goTo(0);
    start();
  }

  /* ========== 4. Модальное окно ========== */
  function initModal() {
    var $modal = $('.js-modal');
    var lastFocused = null;

    function open(project) {
      $('.js-modal-title').text(project.title);
      $('.js-modal-description').text(project.details || project.description);
      $('.js-modal-image').attr({ src: project.image, alt: project.imageAlt || '' });
      $('.js-modal-link').attr('href', project.link);

      var $tags = $('.js-modal-tags').empty();
      $.each(project.tags || [], function (_, tag) {
        $('<li>', { class: 'tags__item', text: tag }).appendTo($tags);
      });

      lastFocused = document.activeElement;
      $('body').addClass('page--modal-open');
      $modal.stop(true, true).fadeIn(200, function () {
        $modal.find('.js-modal-close').trigger('focus');
      });
    }

    function close() {
      $modal.stop(true, true).fadeOut(150, function () {
        $('body').removeClass('page--modal-open');
        if (lastFocused) {
          $(lastFocused).trigger('focus');
        }
      });
    }

    // Закрытие: крестик, клик по затемнённому фону, клавиша Esc.
    $modal.on('click', function (event) {
      if ($(event.target).is('.js-modal') || $(event.target).closest('.js-modal-close').length) {
        close();
      }
    });

    $(document).on('keydown', function (event) {
      if (!$modal.is(':visible')) {
        return;
      }
      if (event.key === 'Escape') {
        close();
      } else if (event.key === 'Tab') {
        // Фокус не уходит за пределы окна.
        var $items = $modal.find('a[href], button');
        var first = $items.first()[0];
        var last = $items.last()[0];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    return { open: open };
  }

  /* ========== 5. Галерея из JSON ========== */
  function initPortfolio(modal) {
    var $grid = $('.js-gallery-grid');
    var $status = $('.js-gallery-status');
    var projects = {};

    function createCard(project) {
      var $card = $('<article>', { class: 'card gallery__item' });
      $('<img>', {
        class: 'card__image',
        src: project.image,
        alt: project.imageAlt || '',
        width: 800,
        height: 500,
        loading: 'lazy',
      }).appendTo($card);

      var $body = $('<div>', { class: 'card__body' }).appendTo($card);
      $('<h3>', { class: 'card__title' }).text(project.title).appendTo($body);
      $('<p>', { class: 'card__text' }).text(project.description).appendTo($body);

      var $tags = $('<ul>', { class: 'tags' }).appendTo($body);
      $.each(project.tags || [], function (_, tag) {
        $('<li>', { class: 'tags__item', text: tag }).appendTo($tags);
      });

      var $actions = $('<div>', { class: 'card__actions' }).appendTo($body);
      $('<button>', {
        type: 'button',
        class: 'button button--outline button--small js-project-open',
        text: 'Подробнее',
        'data-id': project.id,
        'aria-label': 'Подробнее: ' + project.title,
      }).appendTo($actions);
      return $card;
    }

    function render(items) {
      $grid.empty();
      $.each(items, function (i, project) {
        projects[project.id] = project;
        // Карточки плавно появляются одна за другой.
        createCard(project)
          .css('opacity', 0)
          .appendTo($grid)
          .delay(i * 120)
          .fadeTo(400, 1);
      });
    }

    function showError() {
      $status.empty().text('Не удалось загрузить список работ. ');
      $('<button>', { type: 'button', class: 'button button--outline button--small', text: 'Повторить' })
        .on('click', load)
        .appendTo($status);
      $status.show();
    }

    function load() {
      $grid.empty();
      $status.text('Загрузка работ…').show();
      $.getJSON('data/portfolio.json')
        .done(function (items) {
          $status.hide();
          render(items);
        })
        .fail(showError);
    }

    $grid.on('click', '.js-project-open', function () {
      var project = projects[$(this).data('id')];
      if (project) {
        modal.open(project);
      }
    });

    load();
  }

  /* ========== 6. Форма обратной связи ========== */
  function initForm() {
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var $form = $('.js-feedback-form');
    var $submit = $('.js-feedback-submit');
    var $status = $('.js-form-status');

    var rules = {
      name: function (value) {
        return value.trim().length < 2 ? 'Введите имя (не короче 2 символов).' : '';
      },
      email: function (value) {
        var email = value.trim();
        if (!email) {
          return 'Введите email.';
        }
        return EMAIL_RE.test(email) ? '' : 'Введите корректный email, например name@example.com.';
      },
      message: function (value) {
        return value.trim().length < 10 ? 'Сообщение должно быть не короче 10 символов.' : '';
      },
    };

    function validateField($input) {
      var field = $input.attr('name');
      var error = rules[field]($input.val());
      $('#' + field + '-error').text(error);
      $input.toggleClass('form__input--invalid', Boolean(error)).attr('aria-invalid', error ? 'true' : 'false');
      return !error;
    }

    function showStatus(type, text) {
      $status.stop(true, true).hide().removeClass('form__status--success form__status--error').addClass('form__status--' + type).text(text).fadeIn(250);
    }

    $form.find('input, textarea').on('blur', function () {
      validateField($(this));
    });
    $form.find('input, textarea').on('input', function () {
      if ($(this).hasClass('form__input--invalid')) {
        validateField($(this));
      }
    });

    $form.on('submit', function (event) {
      event.preventDefault();
      $status.hide();

      var $fields = $form.find('input, textarea');
      var firstInvalid = null;
      $fields.each(function () {
        if (!validateField($(this)) && !firstInvalid) {
          firstInvalid = this;
        }
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var payload = {
        name: $.trim($('#name').val()),
        email: $.trim($('#email').val()),
        message: $.trim($('#message').val()),
      };

      $submit.prop('disabled', true).text('Отправка…');

      $.ajax({
        url: '/api/feedback',
        method: 'POST',
        contentType: 'application/json',
        dataType: 'json',
        data: JSON.stringify(payload),
      })
        .done(function () {
          showStatus('success', 'Спасибо, ' + payload.name + '! Сообщение отправлено (симуляция).');
          $form[0].reset();
          $fields.removeClass('form__input--invalid').attr('aria-invalid', 'false');
        })
        .fail(function () {
          showStatus('error', 'Не удалось отправить сообщение. Попробуйте ещё раз позже.');
        })
        .always(function () {
          $submit.prop('disabled', false).text('Отправить');
        });
    });
  }

  /* ========== Запуск ========== */
  $(function () {
    initTheme();
    initMenu();
    initScrollEffects();
    initCarousel();
    initForm();
    initPortfolio(initModal());
  });
})(jQuery);
