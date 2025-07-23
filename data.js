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

        // Handle null and special missing values - always sort last
        const isMissing = v => v === null || v === 'Unknown' || v === '' || v === '-' || v === '0' || v === '0cm' || v === '0 cm' || v === '0 kg';
        if (isMissing(aValue) && isMissing(bValue)) {
            return 0;
        }
        if (isMissing(aValue)) {
            return 1; // Always sort missing values to the bottom
        }
        if (isMissing(bValue)) {
            return -1; // Always sort missing values to the bottom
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
    const isMissing = v => v === null || v === 'Unknown' || v === '' || v === '-' || v === '0' || v === '0cm' || v === '0 cm' || v === '0 kg';
    if (isMissing(a) || isMissing(b)) {
        return 0; // Let main sort logic handle missing value ordering
    }
    const toNormalized = (str, type) => {
        if (!str) return 0;
        const cleaned = str.replace(/,/g, ''); // Remove commas
        const numMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
        if (!numMatch) return 0;
        let value = parseFloat(numMatch[1]);
        const lower = cleaned.toLowerCase();
        if (type === 'height') {
            if (lower.includes('m') && !lower.includes('cm')) {
                value = value * 100; // meters to centimeters
            }
        } else if (type === 'weight') {
            if ((lower.includes('ton') || lower.includes('tons') || lower.includes(' t')) && !lower.includes('kg')) {
                value = value * 1000; // tons to kilograms
            }
        }
        return value;
    };
    const isHeight = (a.toLowerCase().includes('cm') || a.toLowerCase().includes('m') || b.toLowerCase().includes('cm') || b.toLowerCase().includes('m'));
    if (isHeight) {
        return toNormalized(a, 'height') - toNormalized(b, 'height');
    } else {
        return toNormalized(a, 'weight') - toNormalized(b, 'weight');
    }
} 