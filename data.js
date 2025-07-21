// data.js - Data fetching, processing, and utility functions

// Data fetching and processing
export async function loadData() {
    try {
        const response = await fetch("https://rawcdn.githack.com/akabab/superhero-api/0.2.0/api/all.json");
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return processHeroData(data);
    } catch (error) {
        console.error('Error fetching superhero data:', error);
        throw error;
    }
}

export function processHeroData(heroes) {
    return heroes.map(hero => ({
        id: hero.id,
        icon: hero.images?.md || '',
        name: hero.name || 'Unknown',
        fullName: hero.biography?.fullName || 'Unknown',
        intelligence: hero.powerstats?.intelligence || null,
        strength: hero.powerstats?.strength || null,
        speed: hero.powerstats?.speed || null,
        durability: hero.powerstats?.durability || null,
        power: hero.powerstats?.power || null,
        combat: hero.powerstats?.combat || null,
        race: hero.appearance?.race || 'Unknown',
        gender: hero.appearance?.gender || 'Unknown',
        height: hero.appearance?.height?.[1] || 'Unknown',
        weight: hero.appearance?.weight?.[1] || 'Unknown',
        placeOfBirth: hero.biography?.placeOfBirth || 'Unknown',
        alignment: hero.biography?.alignment || 'Unknown',
        originalData: hero // Keep original data for detail view
    }));
}

// Filtering and search utilities
export function filterHeroes(heroes, searchTerm, searchField, searchOperator) {
    if (!searchTerm) return heroes;

    return heroes.filter(hero => {
        const fieldValue = getFieldValue(hero, searchField);
        const searchValue = searchTerm.toLowerCase();
        const fieldValueLower = fieldValue.toLowerCase();

        switch (searchOperator) {
            case 'include':
                return fieldValueLower.includes(searchValue);
            case 'exclude':
                return !fieldValueLower.includes(searchValue);
            case 'equal':
                return fieldValueLower === searchValue;
            case 'not-equal':
                return fieldValueLower !== searchValue;
            case 'fuzzy':
                return fuzzyMatch(fieldValueLower, searchValue);
            default:
                return fieldValueLower.includes(searchValue);
        }
    });
}

export function getFieldValue(hero, field) {
    switch (field) {
        case 'fullName': return hero.fullName;
        case 'race': return hero.race;
        case 'gender': return hero.gender;
        case 'placeOfBirth': return hero.placeOfBirth;
        case 'alignment': return hero.alignment;
        default: return hero.name;
    }
}

export function fuzzyMatch(text, pattern) {
    const textLen = text.length;
    const patternLen = pattern.length;
    let textIndex = 0;
    let patternIndex = 0;

    while (textIndex < textLen && patternIndex < patternLen) {
        if (text[textIndex] === pattern[patternIndex]) {
            patternIndex++;
        }
        textIndex++;
    }

    return patternIndex === patternLen;
}

// Sorting logic
export function sortHeroes(heroes, sortColumn, sortDirection) {
    return heroes.sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];

        // Handle null values - always sort last
        if (aValue === null || aValue === 'Unknown' || aValue === '') {
            return 1;
        }
        if (bValue === null || bValue === 'Unknown' || bValue === '') {
            return -1;
        }

        let comparison = 0;

        // Special handling for different data types
        if (sortColumn === 'height' || sortColumn === 'weight') {
            comparison = comparePhysicalMeasurements(aValue, bValue);
        } else if (typeof aValue === 'number' && typeof bValue === 'number') {
            comparison = aValue - bValue;
        } else {
            comparison = aValue.toString().localeCompare(bValue.toString());
        }

        return sortDirection === 'asc' ? comparison : -comparison;
    });
}

export function comparePhysicalMeasurements(a, b) {
    const extractNumber = (str) => {
        const match = str.match(/(\d+(?:\.\d+)?)/);
        return match ? parseFloat(match[1]) : 0;
    };

    return extractNumber(a) - extractNumber(b);
} 