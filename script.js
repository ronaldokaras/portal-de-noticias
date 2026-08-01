(function() {
    // Modo escuro
    const btnModo = document.getElementById('toggle-modo-escuro');
    const body = document.body;
    if (localStorage.getItem('modoEscuro') === 'true') {
        body.classList.add('dark-mode');
        btnModo.textContent = '☀️';
    }
    btnModo.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        const escuroAtivo = body.classList.contains('dark-mode');
        localStorage.setItem('modoEscuro', escuroAtivo);
        btnModo.textContent = escuroAtivo ? '☀️' : '🌙';
    });

    // Menu mobile
    const menuToggle = document.getElementById('menu-toggle');
    const navContainer = document.getElementById('nav-container');
    menuToggle.addEventListener('click', () => {
        const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !expanded);
        navContainer.classList.toggle('aberto');
        menuToggle.textContent = !expanded ? 'Fechar' : 'Menu';
    });

    // Scroll suave dos links do menu
    function configurarScrollSuave(links) {
        links.forEach(link => {
            link.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const destino = document.querySelector(href);
                    if (destino) {
                        destino.scrollIntoView({ behavior: 'smooth' });
                        destino.setAttribute('tabindex', '-1');
                        destino.focus({ preventScroll: true });
                    }
                    navContainer.classList.remove('aberto');
                    menuToggle.setAttribute('aria-expanded', 'false');
                    menuToggle.textContent = 'Menu';
                }
            });
        });
    }
    configurarScrollSuave(document.querySelectorAll('.nav-link'));

    // Voltar ao topo
    const btnTopo = document.getElementById('voltar-topo');
    btnTopo.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    window.addEventListener('scroll', () => {
        btnTopo.style.display = window.scrollY > 500 ? 'flex' : 'none';
    }, { passive: true });
    btnTopo.style.display = 'none';

    // Filtro por categoria (oculta seções inteiras)
    const filtroCategoria = document.getElementById('filtro-categoria');
    const campoBusca = document.getElementById('campo-busca');
    const secoes = document.querySelectorAll('section[data-secao]');

    function aplicarFiltro() {
        const categoria = filtroCategoria.value;
        const termo = campoBusca.value.toLowerCase().trim();

        secoes.forEach(secao => {
            const secaoId = secao.getAttribute('data-secao');
            const sempreVisivel = (secaoId === 'destaques' || secaoId === 'comunidade');
            
            let mostrar = true;

            if (!sempreVisivel && categoria) {
                if (categoria === 'gratuito') {
                    const cards = secao.querySelectorAll('article');
                    const temGratuito = Array.from(cards).some(card => card.classList.contains('gratuito'));
                    mostrar = temGratuito;
                } else {
                    const cards = secao.querySelectorAll('article');
                    const temCategoria = Array.from(cards).some(card => {
                        const cat = card.getAttribute('data-categoria') || '';
                        return cat.includes(categoria);
                    });
                    mostrar = temCategoria;
                }
            }

            if (mostrar && termo) {
                const cards = secao.querySelectorAll('article');
                const temTexto = Array.from(cards).some(card => {
                    return card.textContent.toLowerCase().includes(termo);
                });
                mostrar = temTexto;
            }

            secao.style.display = mostrar ? '' : 'none';
        });
    }

    filtroCategoria.addEventListener('change', aplicarFiltro);
    campoBusca.addEventListener('input', aplicarFiltro);

    // Eventos da comunidade (localStorage)
    const containerComunidade = document.getElementById('container-comunidade');
    const secaoComunidade = document.getElementById('eventos-comunidade');
    const btnOrdenar = document.getElementById('btn-ordenar');
    const ordenarIcone = document.getElementById('ordenar-icone');

    const CHAVE_STORAGE = 'eventos_comunidade';
    const CHAVE_FAVORITOS = 'eventos_favoritos';
    let ordemAscendente = true;

    function carregarEventosComunidade() {
        const dados = localStorage.getItem(CHAVE_STORAGE);
        if (dados) {
            try {
                const eventos = JSON.parse(dados);
                containerComunidade.innerHTML = '';
                eventos.forEach(ev => {
                    const card = criarCardEvento(ev);
                    containerComunidade.appendChild(card);
                });
                atualizarVisibilidade();
                aplicarOrdenacao();
            } catch (e) { console.error('Erro ao carregar eventos:', e); }
        }
    }

    function criarCardEvento(dados) {
        const article = document.createElement('article');
        article.className = `card-horizontal categoria-${dados.categoria}`;
        if (dados.gratuito) article.classList.add('gratuito');
        article.setAttribute('data-categoria', dados.categoria + (dados.gratuito ? ' gratuito' : ''));
        article.setAttribute('data-id', dados.id || '');

        const coresGradiente = {
            festa: '135deg, #ff6f00, #ff8f00',
            passeio: '135deg, #2e7d32, #43a047',
            teatro: '135deg, #4a148c, #7b1fa2',
            cinema: '135deg, #b71c1c, #d32f2f',
            livro: '135deg, #0d47a1, #1565c0'
        };
        const gradiente = coresGradiente[dados.categoria] || '135deg, #607d8b, #90a4ae';
        const icone = { festa: '🪩', passeio: '🌳', teatro: '🎭', cinema: '🎬', livro: '📚' }[dados.categoria] || '📌';

        const precoHTML = dados.gratuito ? '<div class="info-precos"><span>Grátis</span></div>' : (dados.preco ? `<div class="info-precos"><span>${dados.preco}</span></div>` : '');
        const infoHTML = [];
        if (dados.data) infoHTML.push(`<time datetime="${dados.data}">${dados.dataFormatada || dados.data}</time>`);
        if (dados.horario) infoHTML.push(`<span>${dados.horario}</span>`);
        if (dados.local) infoHTML.push(`<span>${dados.local}</span>`);

        const favoritos = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS)) || [];
        const isFav = favoritos.includes(dados.id);
        const favClass = isFav ? 'ativo' : '';

        const botaoComprar = dados.gratuito ? '' : `<button class="btn-comprar">Comprar entrada</button>`;

        article.innerHTML = `
            <div class="card-img-pequena" style="background: linear-gradient(${gradiente});" aria-hidden="true">${icone}</div>
            <div class="card-conteudo">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <span class="card-categoria ${dados.categoria}">${dados.categoria.charAt(0).toUpperCase() + dados.categoria.slice(1)}</span>
                    <button class="favorito-btn ${favClass}" data-id="${dados.id}" aria-label="Favoritar evento" title="Favoritar">❤️</button>
                </div>
                <h3>${dados.titulo}</h3>
                ${dados.descricao ? `<p>${dados.descricao}</p>` : ''}
                ${precoHTML}
                <div class="card-info">${infoHTML.join('')}</div>
                ${botaoComprar}
            </div>
        `;
        return article;
    }

    document.addEventListener('click', function(e) {
        if (e.target.closest('.favorito-btn')) {
            const btn = e.target.closest('.favorito-btn');
            const id = btn.getAttribute('data-id');
            toggleFavorito(id, btn);
            e.stopPropagation();
            return;
        }
        const card = e.target.closest('article[data-categoria]');
        if (card) abrirDetalhes(card);
    });

    function abrirDetalhes(card) {
        let imagemUrl = '';
        const imgDiv = card.querySelector('.card-imagem') || card.querySelector('.card-img-pequena');
        if (imgDiv) {
            const bg = imgDiv.style.backgroundImage;
            if (bg && bg.startsWith('url(')) {
                imagemUrl = bg.slice(4, -1).replace(/["']/g, '');
            }
        }

        const titulo = card.querySelector('h3')?.textContent || '';
        const descricao = card.querySelector('p')?.textContent || '';
        const categoria = card.querySelector('.card-categoria')?.textContent || '';
        const preco = card.querySelector('.info-precos')?.textContent || '';
        const data = card.querySelector('time')?.textContent || card.querySelector('.card-info span')?.textContent || '';
        const local = card.querySelector('.card-info span:last-child')?.textContent || '';
        const horario = card.querySelector('.card-info span:nth-child(2)')?.textContent || '';

        const imgContainer = document.getElementById('detalhes-imagem');
        if (imagemUrl) {
            imgContainer.style.backgroundImage = `url(${imagemUrl})`;
            imgContainer.style.backgroundSize = 'cover';
            imgContainer.style.backgroundPosition = 'center';
            imgContainer.style.height = '300px';
            imgContainer.style.display = 'block';
            imgContainer.textContent = '';
        } else {
            imgContainer.style.backgroundImage = 'none';
            imgContainer.style.height = 'auto';
            imgContainer.style.display = 'flex';
            imgContainer.style.alignItems = 'center';
            imgContainer.style.justifyContent = 'center';
            imgContainer.style.fontSize = '4rem';
            imgContainer.style.color = '#999';
            imgContainer.style.background = '#e0e0e0';
            imgContainer.textContent = '📷';
        }

        document.getElementById('detalhes-conteudo').innerHTML = `
            <h2 id="detalhes-titulo">${titulo}</h2>
            <p><strong>Categoria:</strong> ${categoria}</p>
            ${data ? `<p><strong>Data:</strong> ${data}</p>` : ''}
            ${horario ? `<p><strong>Horário:</strong> ${horario}</p>` : ''}
            ${local ? `<p><strong>Local:</strong> ${local}</p>` : ''}
            <p><strong>Preço:</strong> ${preco || 'Não informado'}</p>
            ${descricao ? `<p><strong>Descrição:</strong> ${descricao}</p>` : ''}
        `;
        document.getElementById('modal-detalhes').hidden = false;
        document.body.style.overflow = 'hidden';
        document.getElementById('fechar-detalhes').focus();
    }

    document.getElementById('fechar-detalhes').addEventListener('click', () => {
        document.getElementById('modal-detalhes').hidden = true;
        document.body.style.overflow = '';
    });

    function toggleFavorito(id, btn) {
        let favoritos = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS)) || [];
        if (favoritos.includes(id)) {
            favoritos = favoritos.filter(f => f !== id);
            btn.classList.remove('ativo');
        } else {
            favoritos.push(id);
            btn.classList.add('ativo');
        }
        localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(favoritos));
    }

    btnOrdenar.addEventListener('click', () => {
        ordemAscendente = !ordemAscendente;
        ordenarIcone.textContent = ordemAscendente ? '↓' : '↑';
        aplicarOrdenacao();
    });

    function aplicarOrdenacao() {
        const cards = Array.from(containerComunidade.children);
        cards.sort((a, b) => {
            const dataA = a.querySelector('time')?.getAttribute('datetime') || '';
            const dataB = b.querySelector('time')?.getAttribute('datetime') || '';
            return ordemAscendente ? dataA.localeCompare(dataB) : dataB.localeCompare(dataA);
        });
        cards.forEach(card => containerComunidade.appendChild(card));
    }

    function atualizarVisibilidade() {
        secaoComunidade.style.display = containerComunidade.children.length === 0 ? 'none' : '';
    }

    new MutationObserver(atualizarVisibilidade).observe(containerComunidade, { childList: true });
    carregarEventosComunidade();

    // Aplicar filtro inicial
    aplicarFiltro();
})();