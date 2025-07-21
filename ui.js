// ui.js - All DOM manipulation and rendering functions

// Display logic
export function displayData(filteredHeroes, currentPage, pageSize, onHeroClick) {
    const tableBody = document.getElementById('hero-table-body');
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, filteredHeroes.length);
    const heroesToShow = filteredHeroes.slice(startIndex, endIndex);

    if (heroesToShow.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="15" style="text-align: center; padding: 30px; color: #ff6b6b;">No heroes match your search criteria. Even villains need data!</td></tr>';
    } else {
        tableBody.innerHTML = heroesToShow.map((hero, idx) =>
            createTableRow(hero, idx === heroesToShow.length - 1)
        ).join('');
    }

    updatePaginationControls(currentPage, filteredHeroes.length, pageSize);
    updateResultsInfo(currentPage, pageSize, filteredHeroes.length);

    // Add click listeners to hero rows
    document.querySelectorAll('.hero-row').forEach(row => {
        row.addEventListener('click', () => {
            const heroId = parseInt(row.dataset.heroId);
            onHeroClick(heroId);
        });
    });
}

export function showLoadingState() {
    const tableBody = document.getElementById('hero-table-body');
    tableBody.innerHTML = '<tr><td colspan="15" class="loading">Loading superhero intelligence data...</td></tr>';
}

export function showErrorState() {
    const tableBody = document.getElementById('hero-table-body');
    tableBody.innerHTML = '<tr><td colspan="15" style="color: #ff4757; text-align: center; padding: 50px;">Error loading data. Please refresh the page.</td></tr>';
}

export function createTableRow(hero, isLastRow = false) {
    const alignmentClass = hero.alignment === 'good' ? 'alignment-good' : 
                          hero.alignment === 'bad' ? 'alignment-bad' : 'alignment-neutral';
    const cellBorder = isLastRow ? '' : 'border-b border-black';
    return `
        <tr class="hero-row" data-hero-id="${hero.id}">
            <td class="border-r border-black ${cellBorder}"><img src="${hero.icon}" alt="${hero.name}" class="hero-icon" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><rect width=%2240%22 height=%2240%22 fill=%22%23666%22/><text x=%2220%22 y=%2225%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2212%22>?<\/text><\/svg>'"></td>
            <td class="hero-name border-r border-black ${cellBorder}">${hero.name}</td>
            <td class="border-r border-black ${cellBorder}">${hero.fullName}</td>
            <td class="border-r border-black ${cellBorder}"><span class="powerstat ${hero.intelligence === null ? 'null' : ''}">${hero.intelligence ?? 'N/A'}</span></td>
            <td class="border-r border-black ${cellBorder}"><span class="powerstat ${hero.strength === null ? 'null' : ''}">${hero.strength ?? 'N/A'}</span></td>
            <td class="border-r border-black ${cellBorder}"><span class="powerstat ${hero.speed === null ? 'null' : ''}">${hero.speed ?? 'N/A'}</span></td>
            <td class="border-r border-black ${cellBorder}"><span class="powerstat ${hero.durability === null ? 'null' : ''}">${hero.durability ?? 'N/A'}</span></td>
            <td class="border-r border-black ${cellBorder}"><span class="powerstat ${hero.power === null ? 'null' : ''}">${hero.power ?? 'N/A'}</span></td>
            <td class="border-r border-black ${cellBorder}"><span class="powerstat ${hero.combat === null ? 'null' : ''}">${hero.combat ?? 'N/A'}</span></td>
            <td class="border-r border-black ${cellBorder}">${hero.race}</td>
            <td class="border-r border-black ${cellBorder}">${hero.gender}</td>
            <td class="border-r border-black ${cellBorder}">${hero.height}</td>
            <td class="border-r border-black ${cellBorder}">${hero.weight}</td>
            <td class="border-r border-black ${cellBorder}">${hero.placeOfBirth}</td>
            <td class="${alignmentClass} ${cellBorder}">${hero.alignment}</td>
        </tr>
    `;
}

export function updatePaginationControls(currentPage, totalItems, pageSize) {
    const totalPages = Math.ceil(totalItems / pageSize);
    
    document.getElementById('prev-page').disabled = currentPage <= 1;
    document.getElementById('next-page').disabled = currentPage >= totalPages;
    document.getElementById('page-info').textContent = `Page ${currentPage} of ${totalPages}`;
}

export function updateResultsInfo(currentPage, pageSize, totalItems) {
    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalItems);
    
    document.getElementById('results-count').textContent = 
        `Showing ${start}-${end} of ${totalItems} heroes`;
}

export function updateSortingUI(sortColumn, sortDirection) {
    // Remove active class from all headers
    document.querySelectorAll('th.sortable').forEach(th => {
        th.classList.remove('active', 'asc', 'desc');
        th.textContent = th.textContent.replace(/ [↑↓]$/, '');
    });

    // Add active class to current sort column
    const activeHeader = document.querySelector(`th[data-column="${sortColumn}"]`);
    if (activeHeader) {
        activeHeader.classList.add('active', sortDirection);
        const arrow = sortDirection === 'asc' ? ' ↑' : ' ↓';
        activeHeader.textContent = activeHeader.textContent + arrow;
    }
}

// Modal functions
export function showModal() {
    const modal = document.getElementById('hero-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

export function hideModal() {
    const modal = document.getElementById('hero-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

export function showHeroDetails(hero) {
    const modal = document.getElementById('hero-modal');
    const detailsContainer = document.getElementById('hero-details');

    detailsContainer.innerHTML = createHeroDetailHTML(hero);
    showModal();
}

export function createHeroDetailHTML(hero) {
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