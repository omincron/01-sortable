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
        <div class="flex flex-col gap-6 md:flex-row md:gap-8">
            <!-- Left side: image and basic info -->
            <div class="flex flex-col items-center flex-shrink-0 w-60 md:w-60">
                <img src="${largeImage}" alt="${hero.name}" class="w-48 h-48 object-cover rounded-2xl border-4 border-black shadow-lg bg-gray-200 mb-4 md:w-48 md:h-48 sm:w-32 sm:h-32" 
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 200%22><rect width=%22200%22 height=%22200%22 fill=%22%23666%22/><text x=%22100%22 y=%22105%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2224%22>No Image</text></svg>'">
                <h2 class="text-2xl font-bold mb-2 text-center w-full">${hero.name}</h2>
                <p class="mb-1 text-center w-full"><span class="font-semibold">Full Name:</span> ${hero.fullName}</p>
                <p class="text-center w-full"><span class="font-semibold">Alignment:</span> <span class="capitalize">${hero.alignment}</span></p>
            </div>
            <!-- Right side: all other details -->
            <div class="flex-1 min-w-0 flex flex-col gap-4">
                <div>
                    <h3 class="text-lg font-semibold mb-2">Power Statistics</h3>
                    <div class="grid grid-cols-2 gap-2 text-sm">
                        <div><span class="font-medium">Intelligence:</span> ${hero.intelligence ?? 'N/A'}</div>
                        <div><span class="font-medium">Strength:</span> ${hero.strength ?? 'N/A'}</div>
                        <div><span class="font-medium">Speed:</span> ${hero.speed ?? 'N/A'}</div>
                        <div><span class="font-medium">Durability:</span> ${hero.durability ?? 'N/A'}</div>
                        <div><span class="font-medium">Power:</span> ${hero.power ?? 'N/A'}</div>
                        <div><span class="font-medium">Combat:</span> ${hero.combat ?? 'N/A'}</div>
                    </div>
                </div>
                <div>
                    <h3 class="text-lg font-semibold mb-2">Physical Appearance</h3>
                    <div class="grid grid-cols-2 gap-2 text-sm">
                        <div><span class="font-medium">Race:</span> ${hero.race}</div>
                        <div><span class="font-medium">Gender:</span> ${hero.gender}</div>
                        <div><span class="font-medium">Height:</span> ${hero.height}</div>
                        <div><span class="font-medium">Weight:</span> ${hero.weight}</div>
                        <div><span class="font-medium">Eye Color:</span> ${data.appearance?.eyeColor || 'Unknown'}</div>
                        <div><span class="font-medium">Hair Color:</span> ${data.appearance?.hairColor || 'Unknown'}</div>
                    </div>
                </div>
                <div>
                    <h3 class="text-lg font-semibold mb-2">Biography</h3>
                    <div class="grid grid-cols-2 gap-2 text-sm">
                        <div><span class="font-medium">Full Name:</span> ${data.biography?.fullName || 'Unknown'}</div>
                        <div><span class="font-medium">Alter Egos:</span> ${data.biography?.alterEgos || 'No alter egos found'}</div>
                        <div><span class="font-medium">Place of Birth:</span> ${hero.placeOfBirth}</div>
                        <div><span class="font-medium">First Appearance:</span> ${data.biography?.firstAppearance || 'Unknown'}</div>
                        <div><span class="font-medium">Publisher:</span> ${data.biography?.publisher || 'Unknown'}</div>
                        <div><span class="font-medium">Alignment:</span> <span class="capitalize">${hero.alignment}</span></div>
                    </div>
                </div>
                <div>
                    <h3 class="text-lg font-semibold mb-2">Work & Connections</h3>
                    <div class="grid grid-cols-2 gap-2 text-sm">
                        <div><span class="font-medium">Occupation:</span> ${data.work?.occupation || 'Unknown'}</div>
                        <div><span class="font-medium">Base:</span> ${data.work?.base || 'Unknown'}</div>
                        <div><span class="font-medium">Group Affiliation:</span> ${data.connections?.groupAffiliation || 'Unknown'}</div>
                        <div><span class="font-medium">Relatives:</span> ${data.connections?.relatives || 'Unknown'}</div>
                    </div>
                </div>
            </div>
        </div>
    `;
} 