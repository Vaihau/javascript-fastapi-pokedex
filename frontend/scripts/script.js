import { API_URL } from "./env.js";

document.addEventListener('DOMContentLoaded', () => {
    let isOpen = false;
    const isMobile = window.matchMedia('(max-width: 36rem)');
    const lens = document.getElementById('lens');
    const searchContainer = document.getElementById('search-container');
    const image = document.getElementById('image');
    const left = document.getElementById('left');

    const searchBar = document.querySelector('input[name = search-bar]');
    const pokemonList = document.getElementById('pokemon-list');
    const names = document.getElementsByClassName('pokemon-name');
    const links = document.getElementsByClassName('link-details');
    const languageSelect = document.getElementById('language');
    const translations = {
        en: {
            placeholder: 'Search',
            error: 'Unable to load Pokémon. Check that the API is running.',
            noResult: 'No Pokémon found.',
            title: 'Pokédex'
        },
        fr: {
            placeholder: 'Rechercher',
            error: 'Impossible de charger les Pokémon. Vérifiez que l\'API est démarrée.',
            noResult: 'Aucun Pokémon trouvé.',
            title: 'Pokédex'
        },
        ja: {
            placeholder: '検索',
            error: 'ポケモンを読み込めません。APIが実行されているか確認してください。',
            noResult: 'ポケモンが見つかりませんでした。',
            title: 'ポケモン図鑑'
        },
        ko: {
            placeholder: '검색',
            error: '포켓몬을 불러올 수 없습니다. API가 실행 중인지 확인해 주세요.',
            noResult: '포켓몬이 발견되지 않았습니다.',
            title: '포켓몬도감'
        },
    };

    let pokemonCards = []
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage && savedLanguage in translations) {
        languageSelect.value = savedLanguage;
    }
    let selectedLanguage = languageSelect.value;
    setLanguage(localStorage.getItem('language') ?? selectedLanguage);
    const t = () => translations[languageSelect.value] ?? translations.en;

    apply(isMobile)
    isMobile.addEventListener('change', apply)

    languageSelect.addEventListener('change', async () => {
        setLanguage(languageSelect.value);
        localStorage.setItem('language', selectedLanguage);
        searchBar.placeholder = t().placeholder;
        document.title = t().title;
        updateUrl(selectedLanguage);

        const data = await fetchJson(`${API_URL}/pokemon-species`);

        data.map((pokemon, i) => {
            const name = getNameByLanguage(pokemon.names, selectedLanguage);
            names[i].textContent = name;
        });
    });

    searchBar.addEventListener('input', filterPokemon);

    loadPokemon();

    async function loadPokemon() {
        try {
            const data = await fetchJson(`${API_URL}/pokemon-species`);
            renderPokemon(data);
        } catch (error) {
            console.error('Fetch error:', error);
            pokemonList.insertAdjacentHTML('beforeend', `<p>${t().error}</p>`);
        }
    }

    function renderPokemon(data) {
        const html = data.map((pokemon, i) => {
            const id = pokemon.id ?? (i + 1);
            const name = getNameByLanguage(pokemon.names, selectedLanguage);
            const image = pokemon.sprite ?? '';

            return `
                <div class = "pokemon-card" data-id = "${id}">
                    <a class = "link-details" href = "./${selectedLanguage}/details.html?id=${id}" target = "_blank" rel = "noopener noreferrer">
                        <div id = "id-container">
                            <h3>#${id}</h3>
                        </div>
                        <img src = "${image}" width = "200" height = "200" alt = "${name}"/>
                        <h2 class = "pokemon-name">${name}</h2>
                    </a>
                </div>
            `;
        }).join('');

        pokemonList.insertAdjacentHTML('beforeend', html);

        pokemonCards = Array.from(pokemonList.getElementsByClassName('pokemon-card'));

        pokemonCards.forEach(card => {
            card.style.animationDelay = `${Math.random()}s`;
        });
    }

    function filterPokemon() {
        const value = searchBar.value.toLowerCase().trim();
        let visibleCount = 0;

        for (const card of pokemonCards) {
            const matches = card.textContent.toLowerCase().includes(value);
            card.style.display = matches ? '' : 'none';
            if (matches) visibleCount++;
        }

        const noResult = document.getElementById('no-result');
        if(noResult) {
            noResult.style.display = visibleCount === 0 ? '' : 'none';
            noResult.textContent = t.noResult;
        }
    }

    function updateUrl(value) {
        for(let i = 0; i < links.length; i++) {
            links[i].href = `./${value}/details.html?id=${i + 1}`;
        }
    }

    function getNameByLanguage(names, lang) {
        const entry = names.find(n => n.language.name === lang);
        return entry ? entry.name : null;
    }

    async function fetchJson(url) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
    }

    function changeLayout() {
        isOpen = !isOpen;
        searchContainer.style.flex = isOpen ? 1 : 0;
        searchContainer.style.gap = isOpen ? '0.5rem' : '0';
        searchBar.style.width = isOpen ? '100%' : '0';

        image.style.display = isOpen ? 'none' : '';
        left.style.display = isOpen ? 'none' : '';
    }

    function apply(e) {
        if (e.matches) {
            lens.addEventListener('click', changeLayout);
            searchContainer.style.flex = 0;
        } else {
            lens.removeEventListener('click', changeLayout);
            searchContainer.style.flex = 1;
            image.style.display = '';
            left.style.display = '';
        }
    }

    function setLanguage(lang) {
        if (!(lang in translations)) return;

        languageSelect.value = lang;
        document.documentElement.lang = lang;
        selectedLanguage = lang;

        localStorage.setItem('language', lang);
    }
});