// events.js - All event listeners and handlers

import { hideModal } from './ui.js';

// Initialize all event listeners
export function initializeEventListeners(app) {
    // Search functionality
    document.getElementById('search-input').addEventListener('input', (e) => {
        app.searchTerm = e.target.value;
        app.filterAndDisplay();
        app.updateURL();
    });

    document.getElementById('search-field').addEventListener('change', (e) => {
        app.searchField = e.target.value;
        app.filterAndDisplay();
        app.updateURL();
    });

    document.getElementById('search-operator').addEventListener('change', (e) => {
        app.searchOperator = e.target.value;
        app.filterAndDisplay();
        app.updateURL();
    });

    // Pagination
    document.getElementById('page-size').addEventListener('change', (e) => {
        app.pageSize = e.target.value === 'all' ? app.filteredHeroes.length : parseInt(e.target.value);
        app.currentPage = 1;
        app.displayData();
        app.updateURL();
    });

    document.getElementById('prev-page').addEventListener('click', () => {
        if (app.currentPage > 1) {
            app.currentPage--;
            app.displayData();
            app.updateURL();
        }
    });

    document.getElementById('next-page').addEventListener('click', () => {
        const totalPages = Math.ceil(app.filteredHeroes.length / app.pageSize);
        if (app.currentPage < totalPages) {
            app.currentPage++;
            app.displayData();
            app.updateURL();
        }
    });

    // Column sorting
    document.querySelectorAll('th.sortable').forEach(th => {
        th.addEventListener('click', () => {
            const column = th.dataset.column;
            if (app.sortColumn === column) {
                app.sortDirection = app.sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                app.sortColumn = column;
                app.sortDirection = 'asc';
            }
            app.sortData();
            app.displayData();
            app.updateSortingUI();
            app.updateURL();
        });
    });

    // Modal functionality
    const modal = document.getElementById('hero-modal');
    const closeBtn = document.querySelector('.close');

    closeBtn.addEventListener('click', () => hideModal());
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideModal();
        }
    });

    // URL state handling
    window.addEventListener('popstate', () => {
        app.handleURLState();
    });
}

// URL state management
export function updateURL(searchTerm, searchField, searchOperator, sortColumn, sortDirection, pageSize, currentPage, heroId = null) {
    const params = new URLSearchParams();
    
    if (searchTerm) params.set('search', searchTerm);
    if (searchField !== 'name') params.set('field', searchField);
    if (searchOperator !== 'include') params.set('operator', searchOperator);
    if (sortColumn !== 'name') params.set('sort', sortColumn);
    if (sortDirection !== 'asc') params.set('dir', sortDirection);
    if (pageSize !== 20) params.set('size', pageSize.toString());
    if (currentPage !== 1) params.set('page', currentPage.toString());
    if (heroId) params.set('hero', heroId.toString());

    const newURL = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
    window.history.replaceState({}, '', newURL);
}

export function handleURLState(app) {
    const params = new URLSearchParams(window.location.search);
    
    // Restore search state
    if (params.has('search')) {
        app.searchTerm = params.get('search');
        document.getElementById('search-input').value = app.searchTerm;
    }
    
    if (params.has('field')) {
        app.searchField = params.get('field');
        document.getElementById('search-field').value = app.searchField;
    }
    
    if (params.has('operator')) {
        app.searchOperator = params.get('operator');
        document.getElementById('search-operator').value = app.searchOperator;
    }

    // Restore sorting state
    if (params.has('sort')) {
        app.sortColumn = params.get('sort');
    }
    
    if (params.has('dir')) {
        app.sortDirection = params.get('dir');
    }

    // Restore pagination state
    if (params.has('size')) {
        app.pageSize = params.get('size') === 'all' ? app.filteredHeroes.length : parseInt(params.get('size'));
        document.getElementById('page-size').value = params.get('size');
    }
    
    if (params.has('page')) {
        app.currentPage = parseInt(params.get('page'));
    }

    // Show hero detail if specified
    if (params.has('hero')) {
        const heroId = parseInt(params.get('hero'));
        setTimeout(() => app.showHeroDetails(heroId), 100);
    }

    // Apply filters and display
    app.filterAndDisplay();
    app.updateSortingUI();
} 