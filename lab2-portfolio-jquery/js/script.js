'use strict';

(function ($) {
  // Если в системе включено «уменьшить движение», отключаем анимации jQuery.
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $.fx.off = true;
  }

  /* ========== Вспомогательные функции ========== */

  function headerHeight() {
    return $('.site-header').outerHeight() || 0;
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

  /* ========== 1. Выпадающее меню ========== */
  function initMenu() {
    var $toggle = $('#menu-toggle');
    var $nav = $('#site-nav');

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
      if (!$(event.target).closest('.nav-wrap').length) {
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
    $(document).on('click', 'a[href^="#"]:not(.skip-link)', function (event) {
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
    var $links = $('#site-nav a[href^="#"]');
    var $backToTop = $('#back-to-top');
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

      $links.removeClass('active').removeAttr('aria-current');
      if (currentId) {
        $links.filter('[href="' + currentId + '"]').addClass('active').attr('aria-current', 'true');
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
    var $carousel = $('#skills-carousel');
    var $track = $carousel.find('.carousel-track');
    var $slides = $track.children('.slide');
    var $dots = $('#carousel-dots');
    var $pause = $('#carousel-pause');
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
        $(this).toggleClass('active', i === index).attr('aria-current', i === index ? 'true' : 'false');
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
      $('<button>', { type: 'button', class: 'dot', 'aria-label': 'Слайд ' + (i + 1) })
        .on('click', function () {
          goTo(i);
          start();
        })
        .appendTo($dots);
    });

    $('#carousel-prev').on('click', function () {
      goTo(index - 1);
      start();
    });
    $('#carousel-next').on('click', function () {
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
    var $modal = $('#project-modal');
    var lastFocused = null;

    function open(project) {
      $('#modal-title').text(project.title);
      $('#modal-description').text(project.details || project.description);
      $('#modal-image').attr({ src: project.image, alt: project.imageAlt || '' });
      $('#modal-link').attr('href', project.link);

      var $tags = $('#modal-tags').empty();
      $.each(project.tags || [], function (_, tag) {
        $('<li>', { class: 'tag', text: tag }).appendTo($tags);
      });

      lastFocused = document.activeElement;
      $('body').addClass('modal-open');
      $modal.stop(true, true).fadeIn(200, function () {
        $modal.find('.modal-close').trigger('focus');
      });
    }

    function close() {
      $modal.stop(true, true).fadeOut(150, function () {
        $('body').removeClass('modal-open');
        if (lastFocused) {
          $(lastFocused).trigger('focus');
        }
      });
    }

    // Закрытие: крестик, клик по затемнённому фону, клавиша Esc.
    $modal.on('click', function (event) {
      if ($(event.target).is('.modal') || $(event.target).closest('.modal-close').length) {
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
    var $grid = $('#portfolio-grid');
    var $status = $('#portfolio-status');
    var projects = {};

    function createCard(project) {
      var $card = $('<article>', { class: 'card' });
      $('<img>', {
        src: project.image,
        alt: project.imageAlt || '',
        width: 800,
        height: 500,
        loading: 'lazy',
      }).appendTo($card);

      var $body = $('<div>', { class: 'card-body' }).appendTo($card);
      $('<h3>').text(project.title).appendTo($body);
      $('<p>').text(project.description).appendTo($body);

      var $tags = $('<ul>', { class: 'tags' }).appendTo($body);
      $.each(project.tags || [], function (_, tag) {
        $('<li>', { class: 'tag', text: tag }).appendTo($tags);
      });

      $('<button>', {
        type: 'button',
        class: 'card-button',
        text: 'Подробнее',
        'data-id': project.id,
        'aria-label': 'Подробнее: ' + project.title,
      }).appendTo($body);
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
      $('<button>', { type: 'button', class: 'card-button', text: 'Повторить' })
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

    $grid.on('click', '.card-button', function () {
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
    var $form = $('#feedback-form');
    var $submit = $('#feedback-submit');
    var $status = $('#form-status');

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
      $input.toggleClass('invalid', Boolean(error)).attr('aria-invalid', error ? 'true' : 'false');
      return !error;
    }

    function showStatus(type, text) {
      $status.stop(true, true).hide().removeClass('success error').addClass(type).text(text).fadeIn(250);
    }

    $form.find('input, textarea').on('blur', function () {
      validateField($(this));
    });
    $form.find('input, textarea').on('input', function () {
      if ($(this).hasClass('invalid')) {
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
          $fields.removeClass('invalid').attr('aria-invalid', 'false');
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
    initMenu();
    initScrollEffects();
    initCarousel();
    initForm();
    initPortfolio(initModal());
  });
})(jQuery);
