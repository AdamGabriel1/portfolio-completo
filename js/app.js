/* ============================================================
   Portfólio-template expansível: renderiza as seções ativadas em
   config.json, carregando dados/<id>.json para cada uma.
   Tema claro/escuro com persistência; animações com
   IntersectionObserver; catálogo de certificações com busca,
   filtro por origem e paginação.
   Identificadores em inglês, comentários em português
   ============================================================ */
(function () {
  'use strict';

  var THEME_KEY = 'tema-preferido';

  /* ---------- Tema ---------- */

  function getTheme() {
    try {
      return localStorage.getItem(THEME_KEY)
        || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch (e) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* modo privado */ }
    updateToggleLabel(theme);
  }

  function updateToggleLabel(theme) {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.setAttribute('aria-label', theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
    btn.textContent = theme === 'dark' ? '☀' : '☾';
  }

  function initTheme() {
    updateToggleLabel(getTheme());
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        setTheme(getTheme() === 'dark' ? 'light' : 'dark');
      });
    }
  }

  /* ---------- Utilidades ---------- */

  function el(tag, className, html) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function esc(text) {
    return String(text === null || text === undefined ? '' : text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function initReveal() {
    var elements = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    elements.forEach(function (el) { observer.observe(el); });
  }

  function sectionShell(id, title, subtitle) {
    var section = el('section', 'section reveal');
    section.id = id;
    section.setAttribute('aria-labelledby', id + '-titulo');
    var head = '<h2 class="section-title" id="' + id + '-titulo">' + esc(title) + '</h2>';
    if (subtitle) head += '<p class="section-sub">' + esc(subtitle) + '</p>';
    section.appendChild(el('div', null, head));
    return section;
  }

  /* ---------- Renderizadores por seção ---------- */

  function renderSobre(root, data) {
    var section = sectionShell('sobre', 'Sobre mim', 'Apenas fatos verificados; campos ausentes aparecem como [PREENCHER] até serem completados no JSON.');
    var card = el('div', 'card about-bio');

    var meta = '';
    if (data.formacao) {
      meta += '<p class="fact"><strong>Formação:</strong> ' + esc(data.formacao) + '</p>';
    }
    if (data.cargo_atual) {
      meta += '<p class="fact"><strong>Cargo atual:</strong> ' + esc(data.cargo_atual) + '</p>';
    }
    if (data.localizacao) {
      meta += '<p class="fact"><strong>Localização:</strong> ' + esc(data.localizacao) + '</p>';
    }

    var bio = (data.paragrafos || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    var links = (data.links || []).map(function (l) {
      return '<a class="chip" href="' + esc(l.url) + '" rel="noopener">' + esc(l.rotulo) + '</a>';
    }).join('');

    card.innerHTML = bio + meta + '<div class="about-links">' + links + '</div>';
    section.appendChild(card);
    root.appendChild(section);
  }

  function buildTable(tabela, columns) {
    if (!tabela || !tabela.linhas) return '';
    var head = columns.map(function (c) {
      return '<th scope="col">' + esc(c.label) + '</th>';
    }).join('');
    var body = tabela.linhas.map(function (row) {
      var isNix = /nixos/i.test(row.distribuicao || '');
      var cells = columns.map(function (c) {
        return '<td>' + esc(row[c.key]) + '</td>';
      }).join('');
      return '<tr' + (isNix ? ' class="is-nix"' : '') + '>' + cells + '</tr>';
    }).join('');
    return '<div class="table-wrap"><table>' +
      '<caption>' + esc(tabela.legenda) + '</caption>' +
      '<thead><tr>' + head + '</tr></thead>' +
      '<tbody>' + body + '</tbody></table></div>';
  }

  function renderPesquisa(root, data) {
    var section = sectionShell('pesquisa', 'Pesquisa',
      data.titulo + ' — ' + data.instituicao + ', ' + data.ano);

    var head =
      '<h3>' + esc(data.titulo) + '</h3>' +
      '<p class="post-meta">' +
      '<strong>Autores:</strong> ' + data.autores.map(esc).join(' · ') +
      '&nbsp;&nbsp;<strong>Orientador:</strong> ' + esc(data.orientador) + '</p>' +
      '<p class="post-meta">' + esc(data.instituicao) + ' · ' + esc(data.curso) + ' · ' + esc(String(data.ano)) + '</p>' +
      '<h4>Resumo (PT)</h4><p>' + esc(data.resumo) + '</p>' +
      '<p class="post-meta"><strong>Palavras-chave:</strong> ' + data.palavrasChave.map(esc).join(' · ') + '</p>' +
      '<details><summary><strong>Abstract (EN)</strong></summary>' +
      '<p>' + esc(data.abstract) + '</p>' +
      '<p class="post-meta"><strong>Keywords:</strong> ' + data.keywords.map(esc).join(' · ') + '</p></details>' +
      '<h4>Metodologia</h4><ul class="bullets">' +
      data.metodologia.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' +
      '<h4>Resultados — reduções de tempo (com cálculo)</h4><ul class="calc-list">' +
      data.reducoes.map(function (r) {
        return '<li><span>' + esc(r.rotulo) + '</span> <code>' + esc(r.calculo) +
          '</code> <span class="valor">' + esc(r.valor) + '</span></li>';
      }).join('') + '</ul>';

    var card = el('div', 'card', head);
    card.insertAdjacentHTML('beforeend',
      buildTable(data.tabela3, [
        { key: 'distribuicao', label: 'Distribuição' },
        { key: 'instalacao', label: 'Instalação (min)' },
        { key: 'posInstalacao', label: 'Pós-instalação (min)' },
        { key: 'configuracao', label: 'Configuração (min)' },
        { key: 'total', label: 'Total (min)' }
      ]) +
      buildTable(data.tabela4, [
        { key: 'distribuicao', label: 'Distribuição' },
        { key: 'comandos', label: 'Comandos manuais necessários' }
      ]) +
      buildTable(data.tabela5, [
        { key: 'item', label: 'Item' },
        { key: 'tradicional', label: 'Abordagem tradicional' },
        { key: 'nixos', label: 'Com NixOS' }
      ]) +
      '<div class="link-row">' + data.links.map(function (l) {
        return '<a class="btn btn-ghost" href="' + esc(l.url) + '" rel="noopener">' + esc(l.rotulo) + '</a>';
      }).join('') + '</div>'
    );
    section.appendChild(card);
    root.appendChild(section);
  }

  function renderTimeline(root, data) {
    var section = sectionShell('linha-do-tempo', 'Linha do tempo', 'Formação, certificações relevantes e a pesquisa como marco.');
    var wrap = el('div', 'card');
    var items = (data.eventos || []).map(function (ev) {
      return '<div class="timeline-item">' +
        '<span class="data">' + esc(ev.data) + '</span>' +
        '<h3>' + esc(ev.titulo) + '</h3>' +
        '<p>' + esc(ev.descricao) + '</p></div>';
    }).join('');
    wrap.innerHTML = '<div class="timeline">' + items + '</div>';
    section.appendChild(wrap);
    root.appendChild(section);
  }

  function renderSkills(root, data) {
    var section = sectionShell('skills', 'Skills', 'Agrupadas por tema, com o contexto de aplicação.');
    var grid = el('div', 'skills-grid');
    (data.grupos || []).forEach(function (group) {
      var card = el('div', 'card', '<h3>' + esc(group.nome) + '</h3>');
      card.insertAdjacentHTML('beforeend', group.itens.map(function (item) {
        return '<div class="skill-item"><strong>' + esc(item.nome) + '</strong>' +
          '<span>' + esc(item.contexto) + '</span></div>';
      }).join(''));
      grid.appendChild(card);
    });
    section.appendChild(grid);
    root.appendChild(section);
  }

  function renderProjetos(root, data) {
    var section = sectionShell('projetos', 'Projetos', 'Sem API do GitHub — a lista vive em dados/projetos.json.');
    var sorted = (data.projetos || []).slice().sort(function (a, b) {
      return (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0);
    });
    var grid = el('div', 'grid');
    sorted.forEach(function (p) {
      var card = el('article', 'card project-card span-4');
      card.innerHTML =
        '<h3><a href="' + esc(p.link) + '" rel="noopener">' + esc(p.nome) + '</a>' +
        (p.destaque ? ' <span class="tag">destaque</span>' : '') + '</h3>' +
        '<p>' + esc(p.descricao) + '</p>' +
        '<div class="stack">' + p.stack.map(function (s) {
          return '<span class="tag">' + esc(s) + '</span>';
        }).join('') + '</div>';
      grid.appendChild(card);
    });
    section.appendChild(grid);
    root.appendChild(section);
  }

  /* ---------- Certificações: busca + filtro + paginação ---------- */

  function renderCertificacoes(root, data, options) {
    var perPage = (options && options.itensPorPagina) || 24;
    var fixedOrigin = (options && options.filtroOrigem) || null;
    var all = data.certificados || [];

    var section = sectionShell('certificacoes', 'Certificações',
      '635 certificados (DIO, Cursos e Escola) deduplicados por hash. Os PDFs não são copiados: cada item linka para o arquivo no Pages do portfolio-completo.');
    if (fixedOrigin) {
      section.querySelector('div').innerHTML =
        '<h2 class="section-title" id="certificacoes-titulo">Certificações DIO</h2>' +
        '<p class="section-sub">Instância filtrada pela origem "DIO" via config.json.</p>';
    }

    var origins = fixedOrigin ? [fixedOrigin] : Array.from(new Set(all.map(function (c) { return c.origem; })));

    var toolbar = el('div', 'cert-toolbar');
    toolbar.setAttribute('role', 'search');
    toolbar.innerHTML =
      '<label for="cert-busca">Buscar:</label>' +
      '<input class="cert-search" id="cert-busca" type="search" placeholder="Título, instituição…" aria-controls="cert-lista">' +
      origins.map(function (o) {
        return '<button type="button" class="filter-btn" data-origem="' + esc(o) + '" aria-pressed="false">' + esc(o) + '</button>';
      }).join('') +
      '<button type="button" class="filter-btn" data-origem="" aria-pressed="true">Todas</button>';
    section.appendChild(toolbar);

    var count = el('p', 'cert-count');
    section.appendChild(count);
    var list = el('ul', 'cert-list');
    list.id = 'cert-lista';
    section.appendChild(list);
    var more = el('div', 'load-more');
    section.appendChild(more);
    root.appendChild(section);

    var state = { query: '', origin: fixedOrigin || '', shown: perPage };

    function filtered() {
      var q = state.query.trim().toLowerCase();
      return all.filter(function (c) {
        if (state.origin && c.origem !== state.origin) return false;
        if (!q) return true;
        return (c.titulo + ' ' + c.instituicao).toLowerCase().indexOf(q) !== -1;
      });
    }

    function certItem(c) {
      var li = el('li', 'cert-item');
      var dateTxt = c.data || 'data não registrada';
      li.innerHTML =
        '<strong>' + esc(c.titulo) + '</strong>' +
        '<div class="post-meta"><span class="tag">' + esc(c.origem) + '</span>' +
        '<span>' + esc(c.instituicao) + '</span><span>·</span>' +
        '<span>' + esc(dateTxt) + '</span><span>·</span><span>' + esc(c.tipo) + '</span></div>' +
        '<a class="pdf-link" href="' + esc(c.url_pdf) + '" target="_blank" rel="noopener">Abrir PDF ↗</a>' +
        '<span class="hash" title="Hash SHA-256 do PDF">' + esc(c.hash) + '</span>';
      return li;
    }

    function renderList() {
      var items = filtered();
      var visible = items.slice(0, state.shown);
      list.innerHTML = '';
      var frag = document.createDocumentFragment();
      visible.forEach(function (c) { frag.appendChild(certItem(c)); });
      list.appendChild(frag);
      count.textContent = items.length + ' certificado(s) encontrado(s) — exibindo ' + visible.length;
      if (items.length > state.shown) {
        more.innerHTML = '<button type="button" class="btn btn-ghost" id="btn-more">Carregar mais ' +
          Math.min(perPage, items.length - state.shown) + '</button>';
        document.getElementById('btn-more').addEventListener('click', function () {
          state.shown += perPage;
          renderList();
        });
      } else {
        more.innerHTML = '';
      }
    }

    toolbar.addEventListener('input', function (ev) {
      if (ev.target.id === 'cert-busca') {
        state.query = ev.target.value;
        state.shown = perPage;
        renderList();
      }
    });
    toolbar.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.filter-btn');
      if (!btn) return;
      toolbar.querySelectorAll('.filter-btn').forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
      });
      btn.setAttribute('aria-pressed', 'true');
      state.origin = btn.getAttribute('data-origem');
      state.shown = perPage;
      renderList();
    });

    renderList();
  }

  /* ---------- Orquestração: config.json -> seções ---------- */

  var renderers = {
    'sobre': renderSobre,
    'pesquisa': renderPesquisa,
    'linha-do-tempo': renderTimeline,
    'skills': renderSkills,
    'projetos': renderProjetos,
    'certificacoes': renderCertificacoes
  };

  function fetchJson(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(url + ' -> ' + res.status);
      return res.json();
    });
  }

  function boot() {
    initTheme();
    var root = document.getElementById('secoes');
    if (!root) return; // página 404 não renderiza seções

    fetchJson('config.json').then(function (config) {
      document.title = config.titulo || document.title;
      var active = (config.secoes || []).filter(function (s) { return s.ativo; });

      return Promise.all(active.map(function (sectionConfig) {
        return fetchJson('dados/' + sectionConfig.id + '.json').then(function (data) {
          return { sectionConfig: sectionConfig, data: data };
        });
      })).then(function (loaded) {
        loaded.forEach(function (item) {
          var id = item.sectionConfig.id;
          if (id === 'certificacoes') {
            renderCertificacoes(root, item.data, item.sectionConfig);
          } else if (renderers[id]) {
            renderers[id](root, item.data);
          }
        });
        initReveal();
      });
    }).catch(function (err) {
      root.innerHTML = '<p>Não foi possível carregar as seções (' + esc(String(err.message || err)) +
        '). Abra o site por um servidor local: <code>python3 -m http.server</code>.</p>';
    });
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
