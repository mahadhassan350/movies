// Movie Details Page - React Style
console.log('\n═══════════════════════════════════════════════════════');
console.log('🎬 Movie Details Page Loading...');
console.log('═══════════════════════════════════════════════════════');
console.log('🔑 TMDB API Key:', CONFIG.tmdbApiKey ? '✅ CONFIGURED' : '❌ MISSING');
console.log('📊 TMDB API Key (first 10 chars):', CONFIG.tmdbApiKey ? CONFIG.tmdbApiKey.substring(0, 10) + '...' : 'N/A');
console.log('🌐 Using TMDB API for all data (movie details, search, etc.)');
console.log('═══════════════════════════════════════════════════════\n');

// Get movie data from URL parameters
const urlParams = new URLSearchParams(window.location.search);
let currentMovie = null;

// Load movie data
try {
    const movieParam = urlParams.get('movie');
    if (movieParam) {
        currentMovie = JSON.parse(decodeURIComponent(movieParam));
        console.log('✅ Movie data loaded:', currentMovie);
        initializePage();
            } else {
        console.error('❌ No movie parameter found');
        alert('No movie data found. Redirecting to home...');
        window.location.href = 'index.html';
        }
    } catch (error) {
    console.error('❌ Error loading movie data:', error);
    alert('Error loading movie. Redirecting to home...');
    window.location.href = 'index.html';
}

// Initialize the page
async function initializePage() {
    // Set page title
    document.title = `${currentMovie.Title} - WatchBox`;
    
    // Load detailed movie data from TMDB
    await loadMovieDetails();
    
    // Setup tabs
    setupTabs();
    
    // Load servers
    loadServers();
}

// Load detailed movie information from TMDB
async function loadMovieDetails() {
    try {
        const tmdbId = currentMovie.tmdbId || currentMovie.id;
        const mediaType = currentMovie.Type === 'series' ? 'tv' : 'movie';
        const response = await fetch(`https://api.themoviedb.org/3/${mediaType}/${tmdbId}?api_key=${CONFIG.tmdbApiKey}&append_to_response=credits,videos,reviews,images,recommendations,similar`);
        const data = await response.json();
        
        console.log('📊 TMDB Data:', data);
        
        // Store full data for tabs
        window.movieData = data;
        window.mediaType = mediaType;
        
        // Update hero section
        updateHeroSection(data);
        
        // Update info section
        updateInfoSection(data);
        
        // Update overview
        updateOverview(data);
        
        // Load tab content
        loadCredits(data);
        loadReviews(data);
        loadImages(data);
        loadVideos(data);
        loadRecommendations(data);
        loadSimilar(data);
        
    } catch (error) {
        console.error('Error loading TMDB details:', error);
        // Fallback to basic data
        updateHeroSectionBasic();
        updateOverviewBasic();
    }
}

// Update hero section with TMDB data - EXACT REACT STYLE
function updateHeroSection(data) {
    // Hero banner background image (BACKDROP) - Large background
    const backdropUrl = data.backdrop_path 
        ? `https://image.tmdb.org/t/p/original${data.backdrop_path}`
        : currentMovie.Poster; // Fallback to poster if no backdrop
    document.getElementById('heroBackdrop').style.backgroundImage = `url('${backdropUrl}')`;
    
    // Left poster (small card) - Small poster on left
    const posterUrl = data.poster_path
        ? `https://image.tmdb.org/t/p/w500${data.poster_path}`
        : currentMovie.Poster;
    document.getElementById('heroPoster').src = posterUrl;
    document.getElementById('heroPoster').alt = 'poster';
    
    // Title
    document.getElementById('heroTitle').textContent = data.title || data.name || currentMovie.Title;
    
    // Tagline
    const tagline = data.tagline || "Experience an unforgettable journey";
    document.getElementById('heroTagline').textContent = `"${tagline}"`;
    
    // Synopsis
    const synopsis = data.overview || currentMovie.Plot || "No synopsis available.";
    document.getElementById('heroSynopsis').textContent = synopsis;
    
    // Rating
    const rating = data.vote_average ? data.vote_average.toFixed(1) : (currentMovie.imdbRating || '7.5');
    document.getElementById('ratingBadge').textContent = rating;
    
    // Genres
    const genreTags = document.getElementById('genreTags');
    if (data.genres && data.genres.length > 0) {
        genreTags.innerHTML = data.genres.slice(0, 4).map(genre => 
            `<span class="genre-tag">${genre.name}</span>`
        ).join('');
    }
    
    // Watch Now button
    document.getElementById('watchNowBtn').addEventListener('click', () => {
        // Store movie data for watch page
        localStorage.setItem('watchMovie', JSON.stringify(currentMovie));
        // Navigate to watch page
        window.location.href = `watch.html?movie=${encodeURIComponent(JSON.stringify(currentMovie))}`;
    });
    
    // Trailer button
    document.getElementById('trailerBtn').addEventListener('click', () => {
        if (data.videos && data.videos.results && data.videos.results.length > 0) {
            const trailer = data.videos.results.find(v => v.type === 'Trailer') || data.videos.results[0];
            window.open(`https://www.youtube.com/watch?v=${trailer.key}`, '_blank');
    } else {
            alert('No trailer available for this title');
        }
    });
}

// Update hero section with basic data (fallback)
function updateHeroSectionBasic() {
    document.getElementById('heroBackdrop').style.backgroundImage = `url('${currentMovie.Poster}')`;
    document.getElementById('heroPoster').src = currentMovie.Poster;
    document.getElementById('heroTitle').textContent = currentMovie.Title;
    document.getElementById('heroTagline').textContent = `"${currentMovie.Year}"`;
    document.getElementById('heroSynopsis').textContent = currentMovie.Plot || 'No synopsis available.';
    document.getElementById('ratingBadge').textContent = currentMovie.imdbRating || '7.5';
    
    // Watch Now button
    document.getElementById('watchNowBtn').addEventListener('click', () => {
        localStorage.setItem('watchMovie', JSON.stringify(currentMovie));
        window.location.href = `watch.html?movie=${encodeURIComponent(JSON.stringify(currentMovie))}`;
    });
}

// Update info section
function updateInfoSection(data) {
    // Release Date
    const releaseDate = data.release_date || data.first_air_date || currentMovie.Year;
    document.getElementById('infoReleaseDate').textContent = releaseDate ? new Date(releaseDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : currentMovie.Year;
    
    // Status
    document.getElementById('infoStatus').textContent = data.status || 'Released';
    
    // Original Title
    document.getElementById('infoOriginalTitle').textContent = data.original_title || data.original_name || currentMovie.Title;
    
    // Runtime
    const runtime = data.runtime || data.episode_run_time?.[0] || null;
    document.getElementById('infoRuntime').textContent = runtime ? `${Math.floor(runtime / 60)}h ${runtime % 60}min` : (currentMovie.Runtime || '-');
    
    // Budget
    const budget = data.budget;
    document.getElementById('infoBudget').textContent = budget && budget > 0 ? `$${budget.toLocaleString()}` : '-';
    
    // Revenue
    const revenue = data.revenue;
    document.getElementById('infoRevenue').textContent = revenue && revenue > 0 ? `$${revenue.toLocaleString()}` : '-';
    
    // Language
    const languages = data.spoken_languages?.map(l => l.english_name).join(', ');
    document.getElementById('infoLanguage').textContent = languages || data.original_language || '-';
    
    // Production Companies
    const production = data.production_companies?.slice(0, 3).map(c => c.name).join(' · ');
    document.getElementById('infoProduction').textContent = production || '-';
}

// Update overview
function updateOverview(data) {
    const overviewText = data.overview || currentMovie.Plot || 'No overview available.';
    document.getElementById('overviewText').textContent = overviewText;
    
    // ALWAYS show the large poster/artwork after servers
    document.getElementById('collectionArt').style.display = 'block';
    
    // Use backdrop if available, otherwise use poster
    const artworkUrl = data.backdrop_path 
        ? `https://image.tmdb.org/t/p/original${data.backdrop_path}`
        : (data.poster_path 
            ? `https://image.tmdb.org/t/p/original${data.poster_path}`
            : currentMovie.Poster);
    document.getElementById('collectionImage').src = artworkUrl;
    
    // Check if part of collection
    if (data.belongs_to_collection) {
        const collection = data.belongs_to_collection;
        document.getElementById('collectionCard').style.display = 'flex';
        document.getElementById('collectionPoster').src = `https://image.tmdb.org/t/p/w200${collection.poster_path}`;
        document.getElementById('collectionTitle').textContent = collection.name;
        document.getElementById('collectionDesc').textContent = `Explore the complete ${collection.name}`;
    }
}

// Update overview with basic data
function updateOverviewBasic() {
    document.getElementById('overviewText').textContent = currentMovie.Plot || 'No overview available.';
    
    // ALWAYS show the large poster/artwork after servers
    document.getElementById('collectionArt').style.display = 'block';
    document.getElementById('collectionImage').src = currentMovie.Poster;
}

// Setup tabs
function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            button.classList.add('active');
            document.getElementById(`tab-${targetTab}`).classList.add('active');
        });
    });
}

// Load servers
function loadServers() {
    const serverGrid = document.getElementById('serverGrid');
    
    const servers = [
        { name: 'VidStreams', key: 'vidstreams' },
        { name: 'Embed2', key: 'embed2' },
        { name: 'VidSrc', key: 'vidsrc' },
        { name: 'VidSrcPro', key: 'vidsrcpro' },
        { name: 'Embed2Skin', key: 'embed2skin' },
        { name: 'MultiEmbed', key: 'multiembed' },
        { name: 'EmbedSu', key: 'embedsu' },
        { name: 'AutoEmbed', key: 'autoembed' },
        { name: 'VidFast', key: 'vidfast' }
    ];
    
    serverGrid.innerHTML = servers.map(server => `
        <div class="server-card" data-server="${server.key}">
            <i class="fas fa-server"></i> ${server.name}
        </div>
    `).join('');
    
    // Add click handlers
    document.querySelectorAll('.server-card').forEach(card => {
        card.addEventListener('click', function() {
            const serverKey = this.getAttribute('data-server');
            // Store movie data and navigate to watch page with selected server
            localStorage.setItem('watchMovie', JSON.stringify(currentMovie));
            window.location.href = `watch.html?movie=${encodeURIComponent(JSON.stringify(currentMovie))}&server=${serverKey}`;
        });
    });
}

// Load Credits Tab
function loadCredits(data) {
    const creditsTab = document.getElementById('tab-credits');
    const cast = data.credits?.cast || [];
    const crew = data.credits?.crew || [];
    
    creditsTab.innerHTML = `
        <div class="overview-section">
            <h3 class="server-title">Cast</h3>
            <div class="credits-grid">
                ${cast.slice(0, 12).map(person => `
                    <div class="credit-card">
                        <img src="${person.profile_path ? `https://image.tmdb.org/t/p/w185${person.profile_path}` : 'https://via.placeholder.com/185x278?text=No+Image'}" 
                             alt="${person.name}" class="credit-image">
                        <div class="credit-info">
                            <div class="credit-name">${person.name}</div>
                            <div class="credit-role">${person.character}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <h3 class="server-title" style="margin-top: 40px;">Crew</h3>
            <div class="crew-grid">
                ${crew.filter(p => ['Director', 'Producer', 'Writer', 'Screenplay'].includes(p.job)).slice(0, 8).map(person => `
                    <div class="crew-item">
                        <div class="crew-name">${person.name}</div>
                        <div class="crew-job">${person.job}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Load Reviews Tab
function loadReviews(data) {
    const reviewsTab = document.getElementById('tab-reviews');
    const reviews = data.reviews?.results || [];
    
    if (reviews.length === 0) {
        reviewsTab.innerHTML = `
            <div class="overview-section">
                <p class="text-secondary">No reviews available yet.</p>
            </div>
        `;
        return;
    }
    
    reviewsTab.innerHTML = `
        <div class="overview-section">
            ${reviews.slice(0, 5).map(review => `
                <div class="review-card">
                    <div class="review-header">
                        <div class="review-author">
                            <strong>${review.author}</strong>
                            ${review.author_details?.rating ? `<span class="review-rating">⭐ ${review.author_details.rating}/10</span>` : ''}
                        </div>
                        <div class="review-date">${new Date(review.created_at).toLocaleDateString()}</div>
                    </div>
                    <div class="review-content">${review.content.substring(0, 500)}${review.content.length > 500 ? '...' : ''}</div>
                </div>
            `).join('')}
        </div>
    `;
}

// Load Images Tab
function loadImages(data) {
    const imagesTab = document.getElementById('tab-images');
    const backdrops = data.images?.backdrops || [];
    const posters = data.images?.posters || [];
    
    imagesTab.innerHTML = `
        <div class="overview-section">
            <h3 class="server-title">Backdrops</h3>
            <div class="images-grid">
                ${backdrops.slice(0, 12).map(image => `
                    <div class="image-card" onclick="window.open('https://image.tmdb.org/t/p/original${image.file_path}', '_blank')">
                        <img src="https://image.tmdb.org/t/p/w500${image.file_path}" alt="Backdrop">
                    </div>
                `).join('')}
            </div>
            
            <h3 class="server-title" style="margin-top: 40px;">Posters</h3>
            <div class="images-grid">
                ${posters.slice(0, 12).map(image => `
                    <div class="image-card" onclick="window.open('https://image.tmdb.org/t/p/original${image.file_path}', '_blank')">
                        <img src="https://image.tmdb.org/t/p/w342${image.file_path}" alt="Poster">
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Load Videos Tab
function loadVideos(data) {
    const videosTab = document.getElementById('tab-videos');
    const videos = data.videos?.results || [];
    
    if (videos.length === 0) {
        videosTab.innerHTML = `
            <div class="overview-section">
                <p class="text-secondary">No videos available.</p>
            </div>
        `;
        return;
    }
    
    videosTab.innerHTML = `
        <div class="overview-section">
            <div class="videos-grid">
                ${videos.slice(0, 12).map(video => `
                    <div class="video-card" onclick="window.open('https://www.youtube.com/watch?v=${video.key}', '_blank')">
                        <img src="https://img.youtube.com/vi/${video.key}/hqdefault.jpg" alt="${video.name}">
                        <div class="video-overlay">
                            <i class="fas fa-play-circle"></i>
                        </div>
                        <div class="video-info">
                            <div class="video-title">${video.name}</div>
                            <div class="video-type">${video.type}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Load Recommendations Tab
function loadRecommendations(data) {
    const recommendationsTab = document.getElementById('tab-recommendations');
    const recommendations = data.recommendations?.results || [];
    
    if (recommendations.length === 0) {
        recommendationsTab.innerHTML = `
            <div class="overview-section">
                <p class="text-secondary">No recommendations available.</p>
            </div>
        `;
        return;
    }
    
    recommendationsTab.innerHTML = `
        <div class="overview-section">
            <div class="movie-grid">
                ${recommendations.slice(0, 12).map(movie => createMovieCard(movie)).join('')}
            </div>
        </div>
    `;
}

// Load Similar Tab
function loadSimilar(data) {
    const similarTab = document.getElementById('tab-similar');
    const similar = data.similar?.results || [];
    
    if (similar.length === 0) {
        similarTab.innerHTML = `
            <div class="overview-section">
                <p class="text-secondary">No similar titles available.</p>
            </div>
        `;
        return;
    }
    
    similarTab.innerHTML = `
        <div class="overview-section">
            <div class="movie-grid">
                ${similar.slice(0, 12).map(movie => createMovieCard(movie)).join('')}
            </div>
        </div>
    `;
}

// Create movie card HTML
function createMovieCard(movie) {
    const title = movie.title || movie.name;
    const year = (movie.release_date || movie.first_air_date || '').substring(0, 4);
    const poster = movie.poster_path ? `https://image.tmdb.org/t/p/w342${movie.poster_path}` : 'https://via.placeholder.com/342x513?text=No+Poster';
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
    
    const movieData = {
        id: movie.id,
        tmdbId: movie.id,
        Title: title,
        Year: year,
        Poster: poster,
        Plot: movie.overview,
        imdbRating: rating,
        Type: movie.media_type || window.mediaType
    };
    
    return `
        <div class="movie-card" onclick='window.location.href="movie-details.html?movie=${encodeURIComponent(JSON.stringify(movieData))}"'>
            <img src="${poster}" alt="${title}" class="movie-poster">
            <div class="movie-info">
                <div class="movie-title">${title}</div>
                <div class="movie-meta">
                    <span class="movie-rating">⭐ ${rating}</span>
                    <span>${year}</span>
                </div>
            </div>
            <div class="movie-hover-overlay">
                <i class="fas fa-play-circle"></i>
                <span>Play Me</span>
            </div>
        </div>
    `;
}

// ============================================
//  SEARCH FUNCTIONALITY
// ============================================

let searchTimeout;

function setupSearch() {
    console.log('🔧 setupSearch called');
    
    const searchInput = document.getElementById('searchInput');
    const searchDropdown = document.getElementById('searchDropdown');
    const searchResults = document.getElementById('searchDropdownResults');
    const searchViewAll = document.getElementById('searchViewAll');
    
    console.log('📋 Search elements:', {
        searchInput: searchInput ? 'Found' : 'NOT FOUND',
        searchDropdown: searchDropdown ? 'Found' : 'NOT FOUND',
        searchResults: searchResults ? 'Found' : 'NOT FOUND',
        searchViewAll: searchViewAll ? 'Found' : 'NOT FOUND'
    });
    
    if (!searchInput) {
        console.error('❌ Search input not found!');
        return;
    }
    
    console.log('✅ Attaching search input listener...');
    
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        console.log('⌨️ Search input changed:', query);
        
        clearTimeout(searchTimeout);
        
        if (query.length < 2) {
            if (searchDropdown) {
                searchDropdown.style.display = 'none';
            }
            return;
        }
        
        searchTimeout = setTimeout(() => {
            console.log('🔍 Performing search for:', query);
            performSearch(query);
        }, 300);
    });
    
    // Hide dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            if (searchDropdown) {
                searchDropdown.style.display = 'none';
            }
        }
    });
    
    console.log('✅ Search setup complete!');
}

async function performSearch(query) {
    console.log('\n🔍 ========== SEARCH INITIATED ==========');
    console.log('🔍 performSearch called with:', query);
    console.log('🌐 Using TMDB API: https://api.themoviedb.org/3/search/multi');
    
    const searchResults = document.getElementById('searchDropdownResults');
    const searchDropdown = document.getElementById('searchDropdown');
    const searchViewAll = document.getElementById('searchViewAll');
    
    if (!searchResults || !searchDropdown) {
        console.error('❌ Search elements not found in performSearch');
        return;
    }
    
    searchResults.innerHTML = '<div style="padding: 16px; text-align: center; color: var(--text-secondary);">🔍 Searching TMDB...</div>';
    searchDropdown.style.display = 'block';
    
    const apiUrl = `https://api.themoviedb.org/3/search/multi?api_key=${CONFIG.tmdbApiKey}&query=${encodeURIComponent(query)}&page=1`;
    console.log('📡 API Call URL:', apiUrl.replace(CONFIG.tmdbApiKey, 'API_KEY_HIDDEN'));
    console.log('📡 Fetching from TMDB API...');
    
    try {
        const response = await fetch(apiUrl);
        console.log('📥 Response status:', response.status, response.statusText);
        
        const data = await response.json();
        
        console.log('✅ TMDB API Response received!');
        console.log('📊 Total results from TMDB:', data.results ? data.results.length : 0);
        console.log('📦 Sample result:', data.results && data.results[0] ? data.results[0].title || data.results[0].name : 'N/A');
        
        if (data.results && data.results.length > 0) {
            const results = data.results.slice(0, 5);
            searchResults.innerHTML = '';
            
            results.forEach(item => {
                const resultItem = document.createElement('div');
                resultItem.className = 'search-dropdown-item';
                
                const poster = item.poster_path 
                    ? `https://image.tmdb.org/t/p/w92${item.poster_path}`
                    : 'https://via.placeholder.com/92x138?text=No+Image';
                
                const title = item.title || item.name || 'Unknown';
                const year = (item.release_date || item.first_air_date || '').substring(0, 4);
                const type = item.media_type === 'tv' ? 'TV Show' : 'Movie';
                const rating = item.vote_average ? item.vote_average.toFixed(1) : 'N/A';
                
                resultItem.innerHTML = `
                    <img src="${poster}" alt="${title}" class="search-dropdown-img">
                    <div class="search-dropdown-info">
                        <h4 class="search-dropdown-title">${title}</h4>
                        <p class="search-dropdown-meta">${type} • ${year} • ⭐ ${rating}</p>
                    </div>
                `;
                
                resultItem.addEventListener('click', () => {
                    const movieData = {
                        id: item.id,
                        tmdbId: item.id,
                        Title: title,
                        Year: year,
                        Poster: poster.replace('w92', 'original'),
                        Type: item.media_type === 'tv' ? 'series' : 'movie',
                        imdbRating: rating,
                        Plot: item.overview || 'No description available.'
                    };
                    window.location.href = `movie-details.html?movie=${encodeURIComponent(JSON.stringify(movieData))}`;
                });
                
                searchResults.appendChild(resultItem);
            });
            
            searchViewAll.style.display = 'block';
        } else {
            searchResults.innerHTML = '<div style="padding: 16px; text-align: center; color: var(--text-secondary);">No results found</div>';
            searchViewAll.style.display = 'none';
        }
    } catch (error) {
        console.error('Search error:', error);
        searchResults.innerHTML = '<div style="padding: 16px; text-align: center; color: var(--text-secondary);">Error searching. Try again.</div>';
        searchViewAll.style.display = 'none';
    }
}

// Initialize search - call it directly and also with a delay as backup
console.log('🔍 Initializing search functionality...');
setupSearch();

// Also call it after a delay to ensure DOM is ready
setTimeout(() => {
    console.log('🔍 Re-initializing search (delayed)...');
    setupSearch();
}, 500);

console.log('✅ Movie Details Page Initialized');
