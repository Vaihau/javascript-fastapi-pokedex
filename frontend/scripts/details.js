import { API_URL } from "./env.js";

const MIN_ID = 1;
const MAX_ID = 493;

const TYPES = {
    normal: "#A8A878", fighting: "#C03028", 
    flying: "#A890F0", poison: "#A040A0", 
    ground: "#E0C068", rock: "#B8A038", 
    bug: "#A8B820", ghost: "#705898", 
    steel: "#B8B8D0", fire: "#F08030", 
    water: "#6890F0", grass: "#78C850", 
    electric: "#F8D030", ice: "#98D8D8",
    psychic: "#F85888", dragon: "#7038F8", 
    dark: "#705848", fairy: "#EE99AC"
};

document.addEventListener('DOMContentLoaded', async () => {
    const pokemonId = parseInt(new URL(window.location.href).searchParams.get('id'), 10);

    if (isNaN(pokemonId) || pokemonId < MIN_ID || pokemonId > MAX_ID) {
        window.location.href = 'index.html';
        return;
    }

    const pokemonName = document.querySelector('h1');
    const pokemonImage = document.getElementById('image');
    const typesContainer = document.getElementById('types-container');
    const arrows = document.getElementsByClassName('arrow');
    const background = document.getElementById('background');
    const pokemonInfo = document.getElementsByClassName('text-info');
    const statNames = document.getElementsByClassName('stats-name');
    const statNumbers = document.getElementsByClassName('stats-number');
    const progressBars = document.getElementsByTagName('progress');
    const flavourText = document.getElementById('flavour');

    const previous = pokemonId === MIN_ID ? MAX_ID : pokemonId - 1;
    const next = pokemonId === MAX_ID ? MIN_ID : pokemonId + 1;

    const rawUrl = new URL(window.location.href);
    const segments = rawUrl.pathname.split("/").filter(segment => segment);
    const langSegment = segments.find(segment => /^[a-z]{2}(-[a-z]{2})?$/i.test(segment));
    const lang = langSegment ? langSegment.split('-')[0].toLowerCase() : 'en';

    rawUrl.search = '';
    arrows[0].href = `${rawUrl.href}?id=${previous}`;
    arrows[1].href = `${rawUrl.href}?id=${next}`;

    loadData();

    async function loadData() {
        const data = await fetchJson(`${API_URL}/pokemon-species/${pokemonId}/${lang}`);
        document.title = data.name;
        pokemonImage.src = data.sprite;
        pokemonName.textContent = data.name;
        flavourText.textContent = data.flavor_text;

        const details = await fetchJson(`${data.details}`);

        details.types.forEach(async type => {
            const typeName = await fetchJson(`${API_URL}/type/${type.type.name}/${lang}`);

            const span = document.createElement('span');
            span.style.background = TYPES[type.type.name] || '#AAA';
            span.textContent = typeName;
            typesContainer.appendChild(span);
        });

        for (let i = 0; i < details.stats.length; i++) {
            progressBars[i].value = details.stats[i].base_stat;
            statNumbers[i].textContent = details.stats[i].base_stat;
        }

        setElementStyle(TYPES[details.types[0].type.name]);

        pokemonInfo[0].textContent = `${details.height / 10} m`;
        pokemonInfo[1].textContent = `${details.weight / 10} kg`;
    }

    async function fetchJson(url) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
    }
    
    function setElementStyle(value) {
        background.style.backgroundColor = value;

        Array.from(statNames).forEach(name => {
            name.style.color = value;
        });

        Array.from(statNumbers).forEach(num => {
            num.style.color = value;
        });

        Array.from(progressBars).forEach(bar => {
            bar.style.accentColor = value;
        });
    }
});