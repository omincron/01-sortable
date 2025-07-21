// main.js - Main application entry point and controller

import { loadData, filterHeroes, sortHeroes } from './data.js';
import { displayData, showLoadingState, showErrorState, updateSortingUI, showHeroDetails } from './ui.js';
import { initializeEventListeners, updateURL, handleURLState } from './events.js';

// Main application class
class SuperheroDatabase {
    constructor() {
        this.heroes = [];
        this.filteredHeroes = [];
        this.currentPage = 1;
        this.pageSize = 20;
        this.sortColumn = 'name';
        this.sortDirection = 'asc';
        this.searchField = 'name';
        this.searchOperator = 'include';
        this.searchTerm = '';

        this.initialize();
    }

    async initialize() {
        initializeEventListeners(this);
        await this.loadData();
        this.handleURLState();
    }

    // Data management
    async loadData() {
        showLoadingState();
        try {
            this.heroes = await loadData();
            this.filteredHeroes = [...this.heroes];
            this.sortData();
            this.displayData();
        } catch (error) {
            showErrorState();
        }
    }

    // Filtering and display
    filterAndDisplay() {
        this.filteredHeroes = filterHeroes(this.heroes, this.searchTerm, this.searchField, this.searchOperator);
        this.currentPage = 1;
        this.sortData();
        this.displayData();
    }

    sortData() {
        this.filteredHeroes = sortHeroes(this.filteredHeroes, this.sortColumn, this.sortDirection);
    }

    displayData() {
        displayData(this.filteredHeroes, this.currentPage, this.pageSize, (heroId) => this.showHeroDetails(heroId));
    }

    updateSortingUI() {
        updateSortingUI(this.sortColumn, this.sortDirection);
    }

    // Hero detail view
    showHeroDetails(heroId) {
        const hero = this.heroes.find(h => h.id === heroId);
        if (!hero) return;

        showHeroDetails(hero);
        this.updateURL(heroId);
    }

    // URL state management
    updateURL(heroId = null) {
        updateURL(
            this.searchTerm,
            this.searchField,
            this.searchOperator,
            this.sortColumn,
            this.sortDirection,
            this.pageSize,
            this.currentPage,
            heroId
        );
    }

    handleURLState() {
        handleURLState(this);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SuperheroDatabase();
}); 