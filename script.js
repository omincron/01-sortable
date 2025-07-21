// Superhero Database - Villain's Revenge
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

        this.initializeEventListeners();
        this.loadData();
        this.handleURLState();
    }

    // Data fetching and loading
    async loadData() {
        const tableBody = document.getElementById('hero-table-body');
        tableBody.innerHTML = '<tr><td colspan="15" class="loading">Loading superhero intelligence data...</td></tr>';

        try {
            const response = await fetch("https://rawcdn.githack.com/akabab/superhero-api/0.2.0/api/all.json");
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            this.heroes = this.processHeroData(data);
            this.filteredHeroes = [...this.heroes];
            this.sortData();
            this.displayData();
        } catch (error) {
            console.error('Error fetching superhero data:', error);
            tableBody.innerHTML = '<tr><td colspan="15" style="color: #ff4757; text-align: center; padding: 50px;">Error loading data. Please refresh the page.</td></tr>';
        }
    }

    processHeroData(heroes) {
        return heroes.map(hero => ({
            id: hero.id,
            icon: hero.images?.xs || '',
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

    // Event listeners
    initializeEventListeners() {
        // Search functionality
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.searchTerm = e.target.value;
            this.filterAndDisplay();
            this.updateURL();
        });

        document.getElementById('search-field').addEventListener('change', (e) => {
            this.searchField = e.target.value;
            this.filterAndDisplay();
            this.updateURL();
        });

        document.getElementById('search-operator').addEventListener('change', (e) => {
            this.searchOperator = e.target.value;
            this.filterAndDisplay();
            this.updateURL();
        });

        // Pagination
        document.getElementById('page-size').addEventListener('change', (e) => {
            this.pageSize = e.target.value === 'all' ? this.filteredHeroes.length : parseInt(e.target.value);
            this.currentPage = 1;
            this.displayData();
            this.updateURL();
        });

        document.getElementById('prev-page').addEventListener('click', () => {
            if (this.currentPage > 1) {
                this.currentPage--;
                this.displayData();
                this.updateURL();
            }
        });

        document.getElementById('next-page').addEventListener('click', () => {
            const totalPages = Math.ceil(this.filteredHeroes.length / this.pageSize);
            if (this.currentPage < totalPages) {
                this.currentPage++;
                this.displayData();
                this.updateURL();
            }
        });

        // Column sorting
        document.querySelectorAll('th.sortable').forEach(th => {
            th.addEventListener('click', () => {
                const column = th.dataset.column;
                if (this.sortColumn === column) {
                    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
                } else {
                    this.sortColumn = column;
                    this.sortDirection = 'asc';
                }
                this.sortData();
                this.displayData();
                this.updateSortingUI();
                this.updateURL();
            });
        });

        // Modal functionality
        const modal = document.getElementById('hero-modal');
        const closeBtn = document.querySelector('.close');

        function showModal() {
            modal.classList.remove('hidden');
        }

        function hideModal() {
            modal.classList.add('hidden');
        }

        closeBtn.addEventListener('click', hideModal);

        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                hideModal();
            }
        });

        // URL state handling
        window.addEventListener('popstate', () => {
            this.handleURLState();
        });
    }

    // Filtering logic
    filterAndDisplay() {
        this.filteredHeroes = this.heroes.filter(hero => {
            if (!this.searchTerm) return true;

            const fieldValue = this.getFieldValue(hero, this.searchField);
            const searchValue = this.searchTerm.toLowerCase();
            const fieldValueLower = fieldValue.toLowerCase();

            switch (this.searchOperator) {
                case 'include':
                    return fieldValueLower.includes(searchValue);
                case 'exclude':
                    return !fieldValueLower.includes(searchValue);
                case 'equal':
                    return fieldValueLower === searchValue;
                case 'not-equal':
                    return fieldValueLower !== searchValue;
                case 'fuzzy':
                    return this.fuzzyMatch(fieldValueLower, searchValue);
                default:
                    return fieldValueLower.includes(searchValue);
            }
        });

        this.currentPage = 1;
        this.sortData();
        this.displayData();
    }

    getFieldValue(hero, field) {
        switch (field) {
            case 'fullName': return hero.fullName;
            case 'race': return hero.race;
            case 'gender': return hero.gender;
            case 'placeOfBirth': return hero.placeOfBirth;
            case 'alignment': return hero.alignment;
            default: return hero.name;
        }
    }

    fuzzyMatch(text, pattern) {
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
    sortData() {
        this.filteredHeroes.sort((a, b) => {
            const aValue = a[this.sortColumn];
            const bValue = b[this.sortColumn];

            // Handle null values - always sort last
            if (aValue === null || aValue === 'Unknown' || aValue === '') {
                return 1;
            }
            if (bValue === null || bValue === 'Unknown' || bValue === '') {
                return -1;
            }

            let comparison = 0;

            // Special handling for different data types
            if (this.sortColumn === 'height' || this.sortColumn === 'weight') {
                comparison = this.comparePhysicalMeasurements(aValue, bValue);
            } else if (typeof aValue === 'number' && typeof bValue === 'number') {
                comparison = aValue - bValue;
            } else {
                comparison = aValue.toString().localeCompare(bValue.toString());
            }

            return this.sortDirection === 'asc' ? comparison : -comparison;
        });
    }

    comparePhysicalMeasurements(a, b) {
        const extractNumber = (str) => {
            const match = str.match(/(\d+(?:\.\d+)?)/);
            return match ? parseFloat(match[1]) : 0;
        };

        return extractNumber(a) - extractNumber(b);
    }

    // Display logic
    displayData() {
        const tableBody = document.getElementById('hero-table-body');
        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = Math.min(startIndex + this.pageSize, this.filteredHeroes.length);
        const heroesToShow = this.filteredHeroes.slice(startIndex, endIndex);

        if (heroesToShow.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="15" style="text-align: center; padding: 30px; color: #ff6b6b;">No heroes match your search criteria. Even villains need data!</td></tr>';
        } else {
            tableBody.innerHTML = heroesToShow.map(hero => this.createTableRow(hero)).join('');
        }

        this.updatePaginationControls();
        this.updateResultsInfo();

        // Add click listeners to hero rows
        document.querySelectorAll('.hero-row').forEach(row => {
            row.addEventListener('click', () => {
                const heroId = parseInt(row.dataset.heroId);
                this.showHeroDetails(heroId);
            });
        });
    }

    createTableRow(hero) {
        const alignmentClass = hero.alignment === 'good' ? 'alignment-good' : 
                              hero.alignment === 'bad' ? 'alignment-bad' : 'alignment-neutral';

        return `
            <tr class="hero-row" data-hero-id="${hero.id}">
                <td><img src="${hero.icon}" alt="${hero.name}" class="hero-icon" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><rect width=%2240%22 height=%2240%22 fill=%22%23666%22/><text x=%2220%22 y=%2225%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2212%22>?</text></svg>'"></td>
                <td class="hero-name">${hero.name}</td>
                <td>${hero.fullName}</td>
                <td><span class="powerstat ${hero.intelligence === null ? 'null' : ''}">${hero.intelligence ?? 'N/A'}</span></td>
                <td><span class="powerstat ${hero.strength === null ? 'null' : ''}">${hero.strength ?? 'N/A'}</span></td>
                <td><span class="powerstat ${hero.speed === null ? 'null' : ''}">${hero.speed ?? 'N/A'}</span></td>
                <td><span class="powerstat ${hero.durability === null ? 'null' : ''}">${hero.durability ?? 'N/A'}</span></td>
                <td><span class="powerstat ${hero.power === null ? 'null' : ''}">${hero.power ?? 'N/A'}</span></td>
                <td><span class="powerstat ${hero.combat === null ? 'null' : ''}">${hero.combat ?? 'N/A'}</span></td>
                <td>${hero.race}</td>
                <td>${hero.gender}</td>
                <td>${hero.height}</td>
                <td>${hero.weight}</td>
                <td>${hero.placeOfBirth}</td>
                <td class="${alignmentClass}">${hero.alignment}</td>
            </tr>
        `;
    }

    updatePaginationControls() {
        const totalPages = Math.ceil(this.filteredHeroes.length / this.pageSize);
        
        document.getElementById('prev-page').disabled = this.currentPage <= 1;
        document.getElementById('next-page').disabled = this.currentPage >= totalPages;
        document.getElementById('page-info').textContent = `Page ${this.currentPage} of ${totalPages}`;
    }

    updateResultsInfo() {
        const total = this.filteredHeroes.length;
        const start = (this.currentPage - 1) * this.pageSize + 1;
        const end = Math.min(this.currentPage * this.pageSize, total);
        
        document.getElementById('results-count').textContent = 
            `Showing ${start}-${end} of ${total} heroes`;
    }

    updateSortingUI() {
        // Remove active class from all headers
        document.querySelectorAll('th.sortable').forEach(th => {
            th.classList.remove('active', 'asc', 'desc');
            th.textContent = th.textContent.replace(/ [↑↓]$/, '');
        });

        // Add active class to current sort column
        const activeHeader = document.querySelector(`th[data-column="${this.sortColumn}"]`);
        if (activeHeader) {
            activeHeader.classList.add('active', this.sortDirection);
            const arrow = this.sortDirection === 'asc' ? ' ↑' : ' ↓';
            activeHeader.textContent = activeHeader.textContent + arrow;
        }
    }

    // Hero detail view
    showHeroDetails(heroId) {
        const hero = this.heroes.find(h => h.id === heroId);
        if (!hero) return;

        const modal = document.getElementById('hero-modal');
        const detailsContainer = document.getElementById('hero-details');

        detailsContainer.innerHTML = this.createHeroDetailHTML(hero);
        showModal(); // Use the new showModal function
        this.updateURL(heroId);
    }

    createHeroDetailHTML(hero) {
        const data = hero.originalData;
        const largeImage = data.images?.lg || data.images?.md || hero.icon;

        return `
            <div class="hero-detail-header">
                <img src="${largeImage}" alt="${hero.name}" class="hero-detail-image" 
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 200%22><rect width=%22200%22 height=%22200%22 fill=%22%23666%22/><text x=%22100%22 y=%22105%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2224%22>No Image</text></svg>'">
                <div class="hero-detail-info">
                    <h2>${hero.name}</h2>
                    <p><strong>Full Name:</strong> ${hero.fullName}</p>
                    <p><strong>Alignment:</strong> <span class="alignment-${hero.alignment}">${hero.alignment}</span></p>
                </div>
            </div>

            <div class="hero-detail-section">
                <h3>Power Statistics</h3>
                <div class="detail-grid">
                    <div class="detail-item"><span class="detail-label">Intelligence:</span> ${hero.intelligence ?? 'N/A'}</div>
                    <div class="detail-item"><span class="detail-label">Strength:</span> ${hero.strength ?? 'N/A'}</div>
                    <div class="detail-item"><span class="detail-label">Speed:</span> ${hero.speed ?? 'N/A'}</div>
                    <div class="detail-item"><span class="detail-label">Durability:</span> ${hero.durability ?? 'N/A'}</div>
                    <div class="detail-item"><span class="detail-label">Power:</span> ${hero.power ?? 'N/A'}</div>
                    <div class="detail-item"><span class="detail-label">Combat:</span> ${hero.combat ?? 'N/A'}</div>
                </div>
            </div>

            <div class="hero-detail-section">
                <h3>Physical Appearance</h3>
                <div class="detail-grid">
                    <div class="detail-item"><span class="detail-label">Race:</span> ${hero.race}</div>
                    <div class="detail-item"><span class="detail-label">Gender:</span> ${hero.gender}</div>
                    <div class="detail-item"><span class="detail-label">Height:</span> ${hero.height}</div>
                    <div class="detail-item"><span class="detail-label">Weight:</span> ${hero.weight}</div>
                    <div class="detail-item"><span class="detail-label">Eye Color:</span> ${data.appearance?.eyeColor || 'Unknown'}</div>
                    <div class="detail-item"><span class="detail-label">Hair Color:</span> ${data.appearance?.hairColor || 'Unknown'}</div>
                </div>
            </div>

            <div class="hero-detail-section">
                <h3>Biography</h3>
                <div class="detail-grid">
                    <div class="detail-item"><span class="detail-label">Full Name:</span> ${data.biography?.fullName || 'Unknown'}</div>
                    <div class="detail-item"><span class="detail-label">Alter Egos:</span> ${data.biography?.alterEgos || 'No alter egos found'}</div>
                    <div class="detail-item"><span class="detail-label">Place of Birth:</span> ${hero.placeOfBirth}</div>
                    <div class="detail-item"><span class="detail-label">First Appearance:</span> ${data.biography?.firstAppearance || 'Unknown'}</div>
                    <div class="detail-item"><span class="detail-label">Publisher:</span> ${data.biography?.publisher || 'Unknown'}</div>
                    <div class="detail-item"><span class="detail-label">Alignment:</span> ${hero.alignment}</div>
                </div>
            </div>

            <div class="hero-detail-section">
                <h3>Work & Connections</h3>
                <div class="detail-grid">
                    <div class="detail-item"><span class="detail-label">Occupation:</span> ${data.work?.occupation || 'Unknown'}</div>
                    <div class="detail-item"><span class="detail-label">Base:</span> ${data.work?.base || 'Unknown'}</div>
                    <div class="detail-item"><span class="detail-label">Group Affiliation:</span> ${data.connections?.groupAffiliation || 'Unknown'}</div>
                    <div class="detail-item"><span class="detail-label">Relatives:</span> ${data.connections?.relatives || 'Unknown'}</div>
                </div>
            </div>
        `;
    }

    // URL state management
    updateURL(heroId = null) {
        const params = new URLSearchParams();
        
        if (this.searchTerm) params.set('search', this.searchTerm);
        if (this.searchField !== 'name') params.set('field', this.searchField);
        if (this.searchOperator !== 'include') params.set('operator', this.searchOperator);
        if (this.sortColumn !== 'name') params.set('sort', this.sortColumn);
        if (this.sortDirection !== 'asc') params.set('dir', this.sortDirection);
        if (this.pageSize !== 20) params.set('size', this.pageSize.toString());
        if (this.currentPage !== 1) params.set('page', this.currentPage.toString());
        if (heroId) params.set('hero', heroId.toString());

        const newURL = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
        window.history.replaceState({}, '', newURL);
    }

    handleURLState() {
        const params = new URLSearchParams(window.location.search);
        
        // Restore search state
        if (params.has('search')) {
            this.searchTerm = params.get('search');
            document.getElementById('search-input').value = this.searchTerm;
        }
        
        if (params.has('field')) {
            this.searchField = params.get('field');
            document.getElementById('search-field').value = this.searchField;
        }
        
        if (params.has('operator')) {
            this.searchOperator = params.get('operator');
            document.getElementById('search-operator').value = this.searchOperator;
        }

        // Restore sorting state
        if (params.has('sort')) {
            this.sortColumn = params.get('sort');
        }
        
        if (params.has('dir')) {
            this.sortDirection = params.get('dir');
        }

        // Restore pagination state
        if (params.has('size')) {
            this.pageSize = params.get('size') === 'all' ? this.filteredHeroes.length : parseInt(params.get('size'));
            document.getElementById('page-size').value = params.get('size');
        }
        
        if (params.has('page')) {
            this.currentPage = parseInt(params.get('page'));
        }

        // Show hero detail if specified
        if (params.has('hero')) {
            const heroId = parseInt(params.get('hero'));
            setTimeout(() => this.showHeroDetails(heroId), 100);
        }

        // Apply filters and display
        this.filterAndDisplay();
        this.updateSortingUI();
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SuperheroDatabase();
}); 