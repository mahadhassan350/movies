// API Configuration
const TMDB_API_KEY = CONFIG.tmdbApiKey;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/original'; // HD QUALITY IMAGES!
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';
const OMDB_API_KEY = CONFIG.omdbApiKey;
const OMDB_BASE_URL = 'https://www.omdbapi.com/';

// Verify configuration with detailed logging
console.log('\n═══════════════════════════════════════════════════════');
console.log('🎬 WatchBox - API Configuration');
console.log('═══════════════════════════════════════════════════════');
console.log('🔑 TMDB API Key:', TMDB_API_KEY ? '✅ CONFIGURED' : '❌ MISSING');
console.log('📊 TMDB API Key (first 10 chars):', TMDB_API_KEY ? TMDB_API_KEY.substring(0, 10) + '...' : 'N/A');
console.log('🌐 TMDB Base URL:', TMDB_BASE_URL);
console.log('🖼️ Image Base URL:', TMDB_IMAGE_BASE);
console.log('🎨 Backdrop Base URL:', TMDB_BACKDROP_BASE);
console.log('═══════════════════════════════════════════════════════\n');

// Helper function to generate video URL
function getVideoUrl(imdbId, type, tmdbId = null) {
    const server = CONFIG.streamingServers[CONFIG.defaultServer];
    
    // Fix: If imdbId is a fallback like "tmdb755898", extract the TMDB ID
    let actualId = imdbId;
    if (imdbId && imdbId.startsWith('tmdb')) {
        // Extract numeric ID from "tmdb755898" → "755898"
        actualId = imdbId.replace('tmdb', '');
        console.log(`🔄 Converting fallback ID "${imdbId}" to "${actualId}" for ${server.name}`);
    }
    
    // Check if server needs IMDB ID or TMDB ID
    if (server.needsImdb === false) {
        // Server uses TMDB ID (like VidStreams, VidSrc)
        // Use the extracted ID (without "tmdb" prefix)
        if (type === 'series') {
            return server.series(actualId, CONFIG.defaultSeason, CONFIG.defaultEpisode);
        }
        return server.movie(actualId);
    } else {
        // Server uses IMDB ID
        // Only use if it's a real IMDB ID (starts with "tt")
        if (actualId && actualId.startsWith('tt')) {
            if (type === 'series') {
                return server.series(actualId, CONFIG.defaultSeason, CONFIG.defaultEpisode);
            }
            return server.movie(actualId);
        } else {
            // If no valid IMDB ID, fallback to vidstreams with TMDB ID
            console.warn(`⚠️ ${server.name} needs IMDB ID but none available. Using VidStreams as fallback.`);
            const fallbackServer = CONFIG.streamingServers.vidstreams;
            if (type === 'series') {
                return fallbackServer.series(actualId, CONFIG.defaultSeason, CONFIG.defaultEpisode);
            }
            return fallbackServer.movie(actualId);
        }
    }
}

// Movie and TV Show Data with TMDB IDs (more reliable)
const movieData = {
    trending: [
        { id: 1, tmdbId: 66732, imdbId: "tt4574334", type: "tv" }, // Stranger Things
        { id: 2, tmdbId: 71912, imdbId: "tt5180504", type: "tv" }, // The Witcher
        { id: 3, tmdbId: 71446, imdbId: "tt6468322", type: "tv" }, // Money Heist
        { id: 4, tmdbId: 105971, imdbId: "tt8740790", type: "tv" }, // Bridgerton
        { id: 5, tmdbId: 1399, imdbId: "tt0944947", type: "tv" }  // Game of Thrones
    ],
    popular: [
        { id: 6, tmdbId: 299534, imdbId: "tt4154756", type: "movie" },   // Avengers Endgame
        { id: 7, tmdbId: 603, imdbId: "tt0133093", type: "movie" },   // The Matrix
        { id: 8, tmdbId: 155, imdbId: "tt0468569", type: "movie" },   // The Dark Knight
        { id: 9, tmdbId: 550, imdbId: "tt0137523", type: "movie" },   // Fight Club
        { id: 10, tmdbId: 27205, imdbId: "tt1375666", type: "movie" }   // Inception
    ],
    tvShows: [
        { id: 11, tmdbId: 69050, imdbId: "tt5071412", type: "tv" }, // Ozark
        { id: 12, tmdbId: 70523, imdbId: "tt5753856", type: "tv" }, // Dark
        { id: 13, tmdbId: 87739, imdbId: "tt10048342", type: "tv" }, // The Queen's Gambit
        { id: 14, tmdbId: 96677, imdbId: "tt2531336", type: "tv" }, // Lupin
        { id: 15, tmdbId: 93405, imdbId: "tt10919420", type: "tv" }  // Squid Game
    ],
    action: [
        { id: 16, tmdbId: 245891, imdbId: "tt2911666", type: "movie" },   // John Wick
        { id: 17, tmdbId: 76341, imdbId: "tt1392190", type: "movie" },   // Mad Max: Fury Road
        { id: 18, tmdbId: 94329, imdbId: "tt1899353", type: "movie" },   // The Raid
        { id: 19, tmdbId: 49049, imdbId: "tt1343727", type: "movie" },   // Dredd
        { id: 20, tmdbId: 341013, imdbId: "tt2406566", type: "movie" }    // Atomic Blonde
    ],
    newPopular: [
        { id: 21, tmdbId: 119051, imdbId: "tt15398776", type: "tv" }, // Wednesday
        { id: 22, tmdbId: 76479, imdbId: "tt1190634", type: "tv" }, // The Boys
        { id: 23, tmdbId: 94605, imdbId: "tt11126994", type: "tv" }, // Arcane
        { id: 24, tmdbId: 872585, imdbId: "tt15398776", type: "movie" }, // Oppenheimer
        { id: 25, tmdbId: 4786824, imdbId: "tt4786824", type: "tv" }  // The Crown
    ]
};

// Add video URLs dynamically
Object.keys(movieData).forEach(category => {
    movieData[category].forEach(item => {
        item.videoUrl = getVideoUrl(item.imdbId, item.type === 'tv' ? 'series' : 'movie');
    });
});

// Cache for IMDB data
let imdbCache = {};
let currentFilter = 'all';
let myList = JSON.parse(localStorage.getItem('myList') || '[]');

// DOM Elements
const searchInput = document.getElementById('searchInput');
const trendingMovies = document.getElementById('trendingMovies');
const popularMovies = document.getElementById('popularMovies');
const tvShows = document.getElementById('tvShows');
const actionMovies = document.getElementById('actionMovies');
const movieModal = document.getElementById('movieModal');
const videoModal = document.getElementById('videoModal');
const videoPlayer = document.getElementById('videoPlayer');
const heroTitle = document.getElementById('heroTitle');
const heroDescription = document.getElementById('heroDescription');

// Fetch movie/TV data from TMDB API (Primary)
async function fetchTMDBData(tmdbId, type) {
    const cacheKey = `tmdb_${tmdbId}`;
    if (imdbCache[cacheKey]) {
        return imdbCache[cacheKey];
    }
    
    try {
        const endpoint = type === 'tv' ? 'tv' : 'movie';
        // Use append_to_response to get ALL data in ONE API call (much faster!)
        const response = await fetch(`${TMDB_BASE_URL}/${endpoint}/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=external_ids,videos,credits,similar,recommendations`);
        const data = await response.json();
        
        if (data && data.id) {
            // Convert TMDB format to our unified format
            const unifiedData = {
                Title: data.title || data.name,
                Year: (data.release_date || data.first_air_date || '').substring(0, 4),
                Rated: data.adult ? 'R' : 'PG-13',
                Runtime: type === 'tv' ? `${data.episode_run_time?.[0] || 45} min` : `${data.runtime} min`,
                Genre: data.genres?.map(g => g.name).join(', ') || '',
                Plot: data.overview || 'No description available.',
                Poster: data.poster_path ? `${TMDB_IMAGE_BASE}${data.poster_path}` : 'N/A',
                Backdrop: data.backdrop_path ? `${TMDB_BACKDROP_BASE}${data.backdrop_path}` : '',
                imdbRating: (data.vote_average || 0).toFixed(1),
                imdbID: data.external_ids?.imdb_id || data.imdb_id || '',
                Type: type === 'tv' ? 'series' : 'movie',
                tmdbId: tmdbId,
                Videos: data.videos?.results || [],
                Cast: data.credits?.cast?.slice(0, 5) || [],
                Similar: data.similar?.results || [],
                Recommendations: data.recommendations?.results || []
            };
            
            imdbCache[cacheKey] = unifiedData;
            console.log('✅ Fetched from TMDB with full data:', unifiedData.Title);
            return unifiedData;
        }
    } catch (error) {
        console.error('Error fetching TMDB data:', error);
    }
    
    return null;
}

// Fetch movie data from OMDB API (Fallback)
async function fetchOMDBData(imdbId) {
    if (imdbCache[imdbId]) {
        return imdbCache[imdbId];
    }
    
    try {
        const response = await fetch(`${OMDB_BASE_URL}?i=${imdbId}&apikey=${OMDB_API_KEY}&plot=full`);
        const data = await response.json();
        
        if (data.Response === "True") {
            imdbCache[imdbId] = data;
            console.log('✅ Fetched from OMDB:', data.Title);
            return data;
        } else {
            console.warn(`OMDB API returned error for ${imdbId}:`, data.Error);
        }
    } catch (error) {
        console.error('Error fetching OMDB data:', error);
    }
    
    return null;
}

// Universal fetch function - tries OMDB first (we have a working key), then TMDB
async function fetchMovieData(item) {
    let data = null;
    
    // Try OMDB first (we have a working key)
    if (item.imdbId) {
        data = await fetchOMDBData(item.imdbId);
    }
    
    // Fallback to TMDB if OMDB fails
    if (!data && item.tmdbId) {
        data = await fetchTMDBData(item.tmdbId, item.type);
    }
    
    return data;
}

// Helper function to create featured box HTML
function createFeaturedBoxHTML(item, badgeText = 'Trending Now') {
    const title = item.title || item.name;
    const overview = item.overview || 'Discover an amazing story...';
    const truncatedOverview = overview.length > 85 ? overview.substring(0, 85) + '...' : overview;
    const imageUrl = `https://image.tmdb.org/t/p/original${item.backdrop_path || item.poster_path}`;
    
    const movieData = {
        id: item.id,
        tmdbId: item.id,
        Title: title,
        Year: item.release_date?.split('-')[0] || item.first_air_date?.split('-')[0] || 'N/A',
        Poster: `https://image.tmdb.org/t/p/original${item.poster_path}`,
        Plot: item.overview,
        imdbRating: item.vote_average?.toFixed(1) || 'N/A',
        Type: item.media_type === 'tv' ? 'series' : 'movie'
    };
    
    return `
        <div class="featured-box" onclick='navigateToDetails(${JSON.stringify(movieData).replace(/'/g, "&apos;")})'>
            <img src="${imageUrl}" alt="${title}" class="featured-box-image">
            <div class="featured-box-content">
                <span class="featured-box-badge">${badgeText}</span>
                <h3 class="featured-box-title">${title}</h3>
                <p class="featured-box-description">${truncatedOverview}</p>
                <div class="featured-box-buttons">
                    <button class="btn-details" onclick="event.stopPropagation()">Details</button>
                    <button class="btn-watch">
                        <i class="fas fa-play"></i> Watch
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Load First 2 Big Boxes (Top)
async function loadFeaturedBoxes1() {
    const featuredGrid1 = document.getElementById('featuredGrid1');
    if (!featuredGrid1) return;
    
    try {
        const response = await fetch(`${TMDB_BASE_URL}/trending/all/day?api_key=${TMDB_API_KEY}&page=1`);
        const data = await response.json();
        
        // Get first 2 items
        const featured = data.results.slice(0, 2);
        featuredGrid1.innerHTML = featured.map(item => createFeaturedBoxHTML(item, 'Trending Now')).join('');
    } catch (error) {
        console.error('Error loading featured boxes 1:', error);
    }
}

// Load Second 2 Big Boxes
async function loadFeaturedBoxes2() {
    const featuredGrid2 = document.getElementById('featuredGrid2');
    if (!featuredGrid2) return;
    
    try {
        const response = await fetch(`${TMDB_BASE_URL}/trending/all/day?api_key=${TMDB_API_KEY}&page=1`);
        const data = await response.json();
        
        // Get items 3-4
        const featured = data.results.slice(2, 4);
        featuredGrid2.innerHTML = featured.map(item => createFeaturedBoxHTML(item, 'Trending Now')).join('');
    } catch (error) {
        console.error('Error loading featured boxes 2:', error);
    }
}

// Load Third 2 Big Boxes (After small grids)
async function loadFeaturedBoxes3() {
    const featuredGrid3 = document.getElementById('featuredGrid3');
    if (!featuredGrid3) return;
    
    try {
        const response = await fetch(`${TMDB_BASE_URL}/trending/all/week?api_key=${TMDB_API_KEY}&page=1`);
        const data = await response.json();
        
        // Get items 5-6
        const featured = data.results.slice(4, 6);
        featuredGrid3.innerHTML = featured.map(item => createFeaturedBoxHTML(item, 'Featured')).join('');
    } catch (error) {
        console.error('Error loading featured boxes 3:', error);
    }
}

// ============================================
// REACT LAYOUT - Load Medium Posters & Fullscreen Features
// ============================================

async function loadMediumPosters1() {
    const container = document.getElementById('mediumPosters1');
    if (!container) return;
    
    try {
        const response = await fetch(`${TMDB_BASE_URL}/trending/all/week?api_key=${TMDB_API_KEY}`);
        const data = await response.json();
        const movies = data.results.slice(0, 10); // Get first 10 movies
        
        container.innerHTML = movies.map(movie => {
            const movieData = {
                id: movie.id,
                tmdbId: movie.id,
                Title: movie.title || movie.name,
                Year: (movie.release_date || movie.first_air_date || '').split('-')[0],
                Poster: 'https://image.tmdb.org/t/p/original' + movie.poster_path,
                Plot: movie.overview,
                imdbRating: movie.vote_average ? movie.vote_average.toFixed(1) : '7.5'
            };
            return `
                <div class="medium-poster-card" onclick='navigateToDetails(${JSON.stringify(movieData)})'>
                    <img src="https://image.tmdb.org/t/p/original${movie.poster_path}" alt="${movie.title || movie.name}">
                    <div class="medium-poster-info">
                        <h3 class="medium-poster-title">${movie.title || movie.name}</h3>
                        <p class="medium-poster-year">${(movie.release_date || movie.first_air_date || '').split('-')[0]}</p>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading medium posters 1:', error);
    }
}

async function loadMediumPosters2() {
    const container = document.getElementById('mediumPosters2');
    if (!container) return;
    
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}`);
        const data = await response.json();
        const movies = data.results.slice(0, 10); // Get first 10 movies
        
        container.innerHTML = movies.map(movie => {
            const movieData = {
                id: movie.id,
                tmdbId: movie.id,
                Title: movie.title,
                Year: (movie.release_date || '').split('-')[0],
                Poster: 'https://image.tmdb.org/t/p/original' + movie.poster_path,
                Plot: movie.overview,
                imdbRating: movie.vote_average ? movie.vote_average.toFixed(1) : '7.5'
            };
            return `
                <div class="medium-poster-card" onclick='navigateToDetails(${JSON.stringify(movieData)})'>
                    <img src="https://image.tmdb.org/t/p/original${movie.poster_path}" alt="${movie.title}">
                    <div class="medium-poster-info">
                        <h3 class="medium-poster-title">${movie.title}</h3>
                        <p class="medium-poster-year">${(movie.release_date || '').split('-')[0]}</p>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading medium posters 2:', error);
    }
}

async function loadFullscreenPair(pairNumber, startIndex) {
    const container = document.getElementById(`fullscreenPair${pairNumber}`);
    if (!container) return;
    
    try {
        const response = await fetch(`${TMDB_BASE_URL}/trending/movie/week?api_key=${TMDB_API_KEY}`);
        const data = await response.json();
        const movies = data.results.slice(startIndex, startIndex + 2); // Get 2 movies
        
        container.innerHTML = movies.map(movie => {
            const movieData = {
                id: movie.id,
                tmdbId: movie.id,
                Title: movie.title,
                Year: (movie.release_date || '').split('-')[0],
                Poster: 'https://image.tmdb.org/t/p/original' + movie.poster_path,
                Plot: movie.overview,
                imdbRating: movie.vote_average ? movie.vote_average.toFixed(1) : '7.5'
            };
            return `
                <div class="fullscreen-feature-card" onclick='navigateToDetails(${JSON.stringify(movieData)})'>
                    <img src="https://image.tmdb.org/t/p/original${movie.backdrop_path || movie.poster_path}" alt="${movie.title}">
                    <div class="fullscreen-feature-content">
                        <h2 class="fullscreen-feature-title">${movie.title}</h2>
                        <p class="fullscreen-feature-description">${movie.overview || 'Cinematic full-screen section with reduced spacing between its pair — giving a tight, immersive layout.'}</p>
                        <div class="fullscreen-feature-actions">
                            <button class="fullscreen-feature-btn fullscreen-feature-btn-primary">Details →</button>
                            <button class="fullscreen-feature-btn fullscreen-feature-btn-secondary">Watch ►</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error(`Error loading fullscreen pair ${pairNumber}:`, error);
    }
}

// ============================================
//  NAVIGATION FILTERING FUNCTIONALITY
// ============================================

function setupNavigationFilters() {
    console.log('🔧 Setting up navigation filters...');
    const navLinks = document.querySelectorAll('.nav-link[data-filter]');
    
    console.log(`✅ Found ${navLinks.length} navigation links with data-filter`);
    
    if (navLinks.length === 0) {
        console.error('❌ No navigation links found! Check HTML structure.');
        return;
    }
    
    navLinks.forEach((link, index) => {
        const filter = link.getAttribute('data-filter');
        console.log(`📌 Link ${index}: ${link.textContent.trim()} → filter: ${filter}`);
        
        link.addEventListener('click', async (e) => {
            e.preventDefault();
            
            console.log(`\n🔍 ========== FILTER CLICKED: ${filter} ==========`);
            
            // Update active state
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Filter content based on type
            await filterContent(filter);
        });
    });
    
    console.log('✅ Navigation filters setup complete!');
}

async function filterContent(filter) {
    console.log(`🎯 filterContent called with: ${filter}`);
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Show loading state
    const sections = document.querySelectorAll('.movies-section, .small-grid-section, .fullscreen-pair, .medium-posters-section');
    console.log(`📊 Found ${sections.length} sections to update`);
    
    sections.forEach(section => {
        section.style.opacity = '0.5';
    });
    
    try {
        console.log(`🚀 Executing filter: ${filter}`);
        switch(filter) {
            case 'movie':
                console.log('📽️ Loading movies...');
                await loadMovies();
                break;
            case 'tv':
                console.log('📺 Loading TV shows...');
                await loadTVShows();
                break;
            case 'trending':
                console.log('🔥 Loading trending...');
                await loadTrending();
                break;
            case 'asian':
                console.log('🌏 Loading Asian dramas...');
                await loadAsianDrama();
                break;
            default:
                console.error(`❌ Unknown filter: ${filter}`);
        }
        console.log(`✅ Filter ${filter} completed successfully`);
    } catch (error) {
        console.error(`❌ Error filtering content (${filter}):`, error);
        alert(`Error loading ${filter} content. Please check console.`);
    } finally {
        sections.forEach(section => {
            section.style.opacity = '1';
        });
    }
}

async function loadMovies() {
    console.log('🎬 Loading movies...');
    // Reload existing movie sections
    loadMediumPosters1();
    loadFullscreenPair(1, 10);
    loadFullscreenPair(2, 12);
    loadMediumPosters2();
}

async function loadTVShows() {
    console.log('📺 Loading TV shows...');
    
    try {
        // Fetch popular TV shows from TMDB
        const response = await fetch(`https://api.themoviedb.org/3/tv/popular?api_key=${TMDB_API_KEY}&page=1`);
        const data = await response.json();
        
        console.log('✅ TV Shows data received:', data.results.length, 'shows');
        
        if (data.results && data.results.length > 0) {
            // Update ALL sections with TV shows
            const allSections = document.querySelectorAll('.movies-grid, .small-posters-grid');
            console.log('📊 Found', allSections.length, 'grid sections');
            
            let showIndex = 0;
            allSections.forEach((grid, index) => {
                grid.innerHTML = '';
                const showsToDisplay = data.results.slice(showIndex, showIndex + 8);
                console.log(`📺 Updating section ${index} with ${showsToDisplay.length} TV shows`);
                
                showsToDisplay.forEach(show => {
                    const movieData = {
                        id: show.id,
                        tmdbId: show.id,
                        Title: show.name || show.original_name,
                        Year: show.first_air_date ? show.first_air_date.substring(0, 4) : 'N/A',
                        Poster: show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Image',
                        Type: 'series',
                        imdbRating: show.vote_average ? show.vote_average.toFixed(1) : 'N/A',
                        Plot: show.overview || 'No description available.',
                        type: 'tv'
                    };
                    
                    const card = createMovieCard(movieData);
                    grid.appendChild(card);
                });
                
                showIndex += 8;
            });
            
            console.log('✅ TV shows loaded successfully');
        }
    } catch (error) {
        console.error('❌ Error loading TV shows:', error);
        alert('Error loading TV shows. Check console for details.');
    }
}

async function loadTrending() {
    console.log('🔥 Loading trending content...');
    
    try {
        const response = await fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${TMDB_API_KEY}`);
        const data = await response.json();
        
        console.log('✅ Trending data received:', data.results.length, 'items');
        
        if (data.results && data.results.length > 0) {
            // Update ALL sections with trending content
            const allSections = document.querySelectorAll('.movies-grid, .small-posters-grid');
            console.log('📊 Found', allSections.length, 'grid sections');
            
            let itemIndex = 0;
            allSections.forEach((grid, index) => {
                grid.innerHTML = '';
                const itemsToDisplay = data.results.slice(itemIndex, itemIndex + 8);
                console.log(`🔥 Updating section ${index} with ${itemsToDisplay.length} trending items`);
                
                itemsToDisplay.forEach(item => {
                    const movieData = {
                        id: item.id,
                        tmdbId: item.id,
                        Title: item.title || item.name || item.original_title || item.original_name,
                        Year: (item.release_date || item.first_air_date || '').substring(0, 4) || 'N/A',
                        Poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Image',
                        Type: item.media_type === 'tv' ? 'series' : 'movie',
                        imdbRating: item.vote_average ? item.vote_average.toFixed(1) : 'N/A',
                        Plot: item.overview || 'No description available.',
                        type: item.media_type
                    };
                    
                    const card = createMovieCard(movieData, true); // Show trending badge
                    grid.appendChild(card);
                });
                
                itemIndex += 8;
            });
            
            console.log('✅ Trending content loaded successfully');
        }
    } catch (error) {
        console.error('❌ Error loading trending:', error);
        alert('Error loading trending content. Check console for details.');
    }
}

async function loadAsianDrama() {
    console.log('🌏 Loading Asian dramas...');
    
    try {
        // Fetch Korean origin TV shows (most reliable method)
        const koreaResponse = await fetch(`https://api.themoviedb.org/3/discover/tv?api_key=${TMDB_API_KEY}&with_original_language=ko&sort_by=popularity.desc&page=1`);
        const koreaData = await koreaResponse.json();
        
        console.log('✅ Asian drama data received:', koreaData.results.length, 'shows');
        
        if (koreaData.results && koreaData.results.length > 0) {
            // Update ALL sections with Asian dramas
            const allSections = document.querySelectorAll('.movies-grid, .small-posters-grid');
            console.log('📊 Found', allSections.length, 'grid sections');
            
            let showIndex = 0;
            allSections.forEach((grid, index) => {
                grid.innerHTML = '';
                const showsToDisplay = koreaData.results.slice(showIndex, showIndex + 8);
                console.log(`🌏 Updating section ${index} with ${showsToDisplay.length} Asian dramas`);
                
                showsToDisplay.forEach(show => {
                    const movieData = {
                        id: show.id,
                        tmdbId: show.id,
                        Title: show.name || show.original_name,
                        Year: show.first_air_date ? show.first_air_date.substring(0, 4) : 'N/A',
                        Poster: show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Image',
                        Type: 'series',
                        imdbRating: show.vote_average ? show.vote_average.toFixed(1) : 'N/A',
                        Plot: show.overview || 'No description available.',
                        type: 'tv'
                    };
                    
                    const card = createMovieCard(movieData);
                    grid.appendChild(card);
                });
                
                showIndex += 8;
            });
            
            console.log('✅ Asian dramas loaded successfully');
        }
    } catch (error) {
        console.error('❌ Error loading Asian dramas:', error);
        alert('Error loading Asian dramas. Check console for details.');
    }
}

function updateSectionWithTVShows(sectionId, shows) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    
    const grid = section.querySelector('.movies-grid, .small-posters-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    shows.forEach(show => {
        const movieData = {
            id: show.id,
            tmdbId: show.id,
            Title: show.name || show.original_name,
            Year: show.first_air_date ? show.first_air_date.substring(0, 4) : 'N/A',
            Poster: show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Image',
            Type: 'series',
            imdbRating: show.vote_average ? show.vote_average.toFixed(1) : 'N/A',
            Plot: show.overview || 'No description available.'
        };
        
        const card = createMovieCard(movieData);
        grid.appendChild(card);
    });
}

function updateSectionWithTrending(sectionId, items) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    
    const grid = section.querySelector('.movies-grid, .small-posters-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    items.forEach(item => {
        const movieData = {
            id: item.id,
            tmdbId: item.id,
            Title: item.title || item.name || item.original_title || item.original_name,
            Year: (item.release_date || item.first_air_date || '').substring(0, 4) || 'N/A',
            Poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Image',
            Type: item.media_type === 'tv' ? 'series' : 'movie',
            imdbRating: item.vote_average ? item.vote_average.toFixed(1) : 'N/A',
            Plot: item.overview || 'No description available.'
        };
        
        const card = createMovieCard(movieData, true); // Show trending badge
        grid.appendChild(card);
    });
}

// Initialize the app - CONSOLIDATED
document.addEventListener('DOMContentLoaded', function() {
    console.log('%c🎬 StreamFlix: App Initializing...', 'color: #A855F7; font-size: 16px; font-weight: bold;');
    console.log('✅ OMDB API Key:', OMDB_API_KEY ? 'Configured' : 'Missing');
    console.log('✅ TMDB API Key:', TMDB_API_KEY ? 'Configured' : 'Missing');
    
    // Setup navigation filters
    setupNavigationFilters();
    
    // Load React Layout Pattern
    console.log('📊 Loading React layout sections...');
    loadMediumPosters1();
    loadFullscreenPair(1, 10); // Movies 10-11
    loadFullscreenPair(2, 12); // Movies 12-13
    loadMediumPosters2();
    loadFullscreenPair(3, 14); // Movies 14-15
    
    // Load movies first
    console.log('📊 Loading movie sections...');
    loadMovies();
    
    // Setup event listeners
    console.log('🎯 Setting up event listeners...');
    setupEventListeners();
    
    // Setup hero carousel - IMPORTANT!
    console.log('🎬 Calling setupHero() for carousel...');
    setupHero().then(() => {
        console.log('%c✅ CAROUSEL SETUP COMPLETE!', 'color: green; font-size: 16px; font-weight: bold;');
    }).catch(error => {
        console.error('%c❌ CAROUSEL SETUP FAILED!', 'color: red; font-size: 16px; font-weight: bold;', error);
    });
    
    // Update my list count
    updateMyListCount();
    
    console.log('%c🚀 StreamFlix: Initialization Complete!', 'color: #A855F7; font-size: 16px; font-weight: bold;');
});

// Fetch trending content from TMDB
async function fetchTrendingFromTMDB() {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/trending/all/week?api_key=${TMDB_API_KEY}`);
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error fetching trending:', error);
        return [];
    }
}

// Fetch popular movies from TMDB
async function fetchPopularMovies() {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=1`);
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error fetching popular movies:', error);
        return [];
    }
}

// Fetch popular TV shows from TMDB
async function fetchPopularTV() {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}&page=1`);
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error fetching popular TV:', error);
        return [];
    }
}

// Fetch latest/now playing movies
async function fetchLatestMovies() {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/now_playing?api_key=${TMDB_API_KEY}&page=1`);
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error fetching latest movies:', error);
        return [];
    }
}

// Convert TMDB result to our format
function convertTMDBToOurFormat(tmdbItem, mediaType = null) {
    const type = mediaType || (tmdbItem.media_type === 'tv' || tmdbItem.first_air_date ? 'tv' : 'movie');
    const imdbId = tmdbItem.external_ids?.imdb_id || `tmdb${tmdbItem.id}`;
    
    return {
        id: tmdbItem.id,
        tmdbId: tmdbItem.id,
        imdbId: imdbId,
        type: type,
        videoUrl: getVideoUrl(imdbId, type),
        Title: tmdbItem.title || tmdbItem.name,
        Year: (tmdbItem.release_date || tmdbItem.first_air_date || '').substring(0, 4),
        Genre: '',
        Plot: tmdbItem.overview || 'No description available.',
        Poster: tmdbItem.poster_path ? `${TMDB_IMAGE_BASE}${tmdbItem.poster_path}` : 'N/A',
        imdbRating: (tmdbItem.vote_average || 0).toFixed(1),
        Runtime: type === 'tv' ? '45 min' : '120 min',
        Type: type === 'tv' ? 'series' : 'movie'
    };
}

// Load movies into sections - NOW WITH REAL DATA FROM TMDB!
async function loadMovies() {
    console.log('StreamFlix: Starting to load all sections from TMDB...');
    showLoading(trendingMovies);
    showLoading(popularMovies);
    showLoading(tvShows);
    showLoading(actionMovies);
    
    try {
        // Load trending (mixed movies and TV)
    console.log('StreamFlix: Loading trending...');
        const trendingData = await fetchTrendingFromTMDB();
        const trendingConverted = trendingData.slice(0, 10).map(item => convertTMDBToOurFormat(item));
        await loadSectionDirect(trendingMovies, trendingConverted);
        
        // Load popular movies
        console.log('StreamFlix: Loading popular movies...');
        const popularData = await fetchPopularMovies();
        const popularConverted = popularData.slice(0, 10).map(item => convertTMDBToOurFormat(item, 'movie'));
        await loadSectionDirect(popularMovies, popularConverted);
        
        // Load popular TV shows
        console.log('StreamFlix: Loading TV shows...');
        const tvData = await fetchPopularTV();
        const tvConverted = tvData.slice(0, 10).map(item => convertTMDBToOurFormat(item, 'tv'));
        await loadSectionDirect(tvShows, tvConverted);
        
        // Load latest/now playing movies
        console.log('StreamFlix: Loading latest movies...');
        const latestData = await fetchLatestMovies();
        const latestConverted = latestData.slice(0, 10).map(item => convertTMDBToOurFormat(item, 'movie'));
        await loadSectionDirect(actionMovies, latestConverted);
        
        console.log('StreamFlix: All sections loaded with real data!');
    } catch (error) {
        console.error('Error loading movies:', error);
        // Fallback to hardcoded data if API fails
    await loadSection(trendingMovies, movieData.trending);
    await loadSection(popularMovies, movieData.popular);
    await loadSection(tvShows, movieData.tvShows);
    await loadSection(actionMovies, movieData.action);
    }
}

// Load movies into a specific section (legacy - with API fetching)
async function loadSection(container, movies) {
    container.innerHTML = '';
    
    let loadedCount = 0;
    
    for (const movie of movies) {
        const movieData = await fetchMovieData(movie);
        if (movieData) {
            const movieCard = createMovieCard({ ...movie, ...movieData });
            container.appendChild(movieCard);
            loadedCount++;
        }
    }
    
    // If no movies loaded, show error message
    if (loadedCount === 0) {
        container.innerHTML = `
            <div class="loading">
                <p style="font-size: 1rem; color: #999;">Unable to load movies. Please check your internet connection.</p>
                <p style="font-size: 0.9rem; color: #666; margin-top: 10px;">APIs might be unavailable. Try refreshing the page.</p>
            </div>
        `;
    }
}

// Load section directly without additional API calls (data already converted)
async function loadSectionDirect(container, movies) {
    container.innerHTML = '';
    
    if (movies.length === 0) {
        container.innerHTML = `
            <div class="loading">
                <p style="font-size: 1rem; color: #999;">Unable to load content. Try refreshing the page.</p>
            </div>
        `;
        return;
    }
    
    movies.forEach(movie => {
        const movieCard = createMovieCard(movie);
        container.appendChild(movieCard);
    });
}

// Create movie card element - Mapple.mov Style
function createMovieCard(movie, showTrendingBadge = false) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    const poster = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster';
    const rating = movie.imdbRating !== 'N/A' ? movie.imdbRating : '0.0';
    
    // Check if movie is in favorites list
    const isFavorite = myList.some(item => item.imdbID === movie.imdbID);
    
    const description = movie.Plot && movie.Plot !== 'N/A' ? movie.Plot : 'No description available';
    
    card.innerHTML = `
        <img src="${poster}" alt="${movie.Title}" class="movie-poster">
        ${showTrendingBadge ? '<div class="trending-badge">Trending Now</div>' : ''}
        <div class="favorite-icon ${isFavorite ? 'active' : ''}" data-imdb="${movie.imdbID}">
            <i class="fa${isFavorite ? 's' : 'r'} fa-heart"></i>
        </div>
        <div class="movie-info">
            <h3 class="movie-title">${movie.Title}</h3>
            <div class="movie-meta">
                <span class="movie-rating">${rating}</span>
                <span class="movie-year">${movie.Year}</span>
            </div>
        </div>
        <div class="movie-hover-overlay">
            <div class="movie-hover-title">${movie.Title}</div>
            <div class="movie-hover-rating">
                <i class="fas fa-star"></i>
                <span>${rating}/10</span>
            </div>
            <div class="movie-hover-description">${description}</div>
            <div class="movie-hover-buttons">
                <button class="movie-hover-btn movie-hover-btn-play">
                    <i class="fas fa-play"></i> Watch
                </button>
                <button class="movie-hover-btn movie-hover-btn-info">
                    <i class="fas fa-info-circle"></i> Info
                </button>
            </div>
        </div>
    `;
    
    // Handle favorite icon click
    const favoriteIcon = card.querySelector('.favorite-icon');
    favoriteIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(movie, favoriteIcon);
    });
    
    // Handle Watch button click in hover overlay
    const watchBtn = card.querySelector('.movie-hover-btn-play');
    if (watchBtn) {
        watchBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            // Store in localStorage and navigate to watch page
            localStorage.setItem('watchMovie', JSON.stringify(movie));
            window.location.href = `watch.html`;
        });
    }
    
    // Handle Info button click in hover overlay
    const infoBtn = card.querySelector('.movie-hover-btn-info');
    if (infoBtn) {
        infoBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            // Navigate to details page
            window.location.href = `movie-details.html?movie=${encodeURIComponent(JSON.stringify(movie))}`;
        });
    }
    
    // Handle card click to navigate to details
    card.addEventListener('click', () => navigateToDetails(movie));
    
    return card;
}

// Toggle favorite status
function toggleFavorite(movie, iconElement) {
    const index = myList.findIndex(item => item.imdbID === movie.imdbID);
    
    if (index > -1) {
        // Remove from favorites
        myList.splice(index, 1);
        iconElement.classList.remove('active');
        iconElement.querySelector('i').className = 'far fa-heart';
    } else {
        // Add to favorites
        myList.push(movie);
        iconElement.classList.add('active');
        iconElement.querySelector('i').className = 'fas fa-heart';
    }
    
    // Save to localStorage
    localStorage.setItem('myList', JSON.stringify(myList));
}

// Navigate to movie details page - UNIFIED FUNCTION
function navigateToDetails(movieOrId, typeParam) {
    // Handle two cases: called with movie object OR called with (id, type)
    if (typeof movieOrId === 'object') {
        // Called with movie object (from movie cards)
        const movie = movieOrId;
        const movieData = {
            id: movie.id,
            tmdbId: movie.tmdbId,
            imdbId: movie.imdbId || movie.imdbID,
            type: movie.type,
            Title: movie.Title,
            Year: movie.Year,
            Poster: movie.Poster,
            Plot: movie.Plot,
            Genre: movie.Genre,
            Runtime: movie.Runtime,
            imdbRating: movie.imdbRating,
            videoUrl: movie.videoUrl
        };
        
        console.log('📍 Navigating to details:', movieData.Title);
        
        // Encode and navigate
        const movieDataJson = encodeURIComponent(JSON.stringify(movieData));
        window.location.href = `movie-details.html?movie=${movieDataJson}`;
    } else {
        // Called with (tmdbId, type) from carousel
        const tmdbId = movieOrId;
        const type = typeParam;
        
        console.log('📍 Fetching data for TMDB ID:', tmdbId, 'Type:', type);
        
        // Fetch the item data and navigate
        fetchTMDBData(tmdbId, type).then(movieData => {
            if (movieData) {
                localStorage.setItem('currentMovie', JSON.stringify(movieData));
                const movieDataJson = encodeURIComponent(JSON.stringify(movieData));
                window.location.href = `movie-details.html?movie=${movieDataJson}`;
            } else {
                console.error('❌ Failed to fetch movie data');
                alert('Failed to load movie details. Please try again.');
            }
        }).catch(error => {
            console.error('❌ Error navigating:', error);
            alert('Error loading movie details. Please try again.');
        });
    }
}

// Open movie modal
function openMovieModal(movie) {
    const modal = document.getElementById('movieModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalPoster = document.getElementById('modalPoster');
    const modalYear = document.getElementById('modalYear');
    const modalRating = document.getElementById('modalRating');
    const modalDuration = document.getElementById('modalDuration');
    const modalDescription = document.getElementById('modalDescription');
    const modalGenres = document.getElementById('modalGenres');
    
    const poster = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/800x400?text=No+Poster';
    const rating = movie.imdbRating !== 'N/A' ? movie.imdbRating : '0.0';
    
    modalTitle.textContent = movie.Title;
    modalPoster.src = poster;
    modalYear.textContent = movie.Year;
    modalRating.textContent = `⭐ ${rating}`;
    modalDuration.textContent = movie.Runtime;
    modalDescription.textContent = movie.Plot;
    
    // Update genres
    modalGenres.innerHTML = '';
    const genres = movie.Genre ? movie.Genre.split(', ') : [];
    genres.forEach(genre => {
        const genreTag = document.createElement('span');
        genreTag.className = 'genre-tag';
        genreTag.textContent = genre;
        modalGenres.appendChild(genreTag);
    });
    
    // Store current movie data
    modal.dataset.movieId = movie.id;
    modal.dataset.imdbId = movie.imdbID;
    modal.dataset.videoUrl = movie.videoUrl;
    
    // Update Add to List button
    const addBtn = modal.querySelector('.btn-add');
    if (myList.includes(movie.imdbID)) {
        addBtn.innerHTML = '<i class="fas fa-check"></i> In My List';
        addBtn.classList.add('in-list');
    } else {
        addBtn.innerHTML = '<i class="fas fa-plus"></i> Add to List';
        addBtn.classList.remove('in-list');
    }
    
    modal.style.display = 'block';
}

// Debounce function for search optimization
let searchTimeout;
function debounceSearch(query) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        console.log('⏱️ Debounce triggered, searching for:', query);
        handleSearch({ target: { value: query } });
    }, 300); // Wait 300ms after user stops typing
}

// Setup event listeners
function setupEventListeners() {
    console.log('✅ Setting up event listeners...');
    
    // Search functionality with debouncing for better performance
    searchInput.addEventListener('input', (e) => {
        console.log('⌨️ Search input:', e.target.value);
        debounceSearch(e.target.value);
    });
    
    // Modal close buttons
    document.querySelector('.close').addEventListener('click', closeModal);
    document.querySelector('.video-close').addEventListener('click', closeVideoModal);
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === movieModal) {
            closeModal();
        }
        if (e.target === videoModal) {
            closeVideoModal();
        }
    });
    
    // Play buttons
    document.addEventListener('click', async (e) => {
        if (e.target.closest('.btn-play')) {
            const modal = e.target.closest('.modal');
            const heroBtn = e.target.closest('.hero');
            
            if (modal) {
                const videoUrl = modal.dataset.videoUrl;
                if (videoUrl) {
                    openVideoPlayer(videoUrl);
                }
            } else if (heroBtn) {
                // Hero play button - navigate to first trending movie details
                const firstMovie = movieData.trending[0];
                const fetchedData = await fetchMovieData(firstMovie);
                if (fetchedData) {
                    navigateToDetails({ ...firstMovie, ...fetchedData });
                }
            }
        }
    });
    
    // Add to List button
    document.addEventListener('click', (e) => {
        if (e.target.closest('.btn-add')) {
            const modal = e.target.closest('.modal');
            if (modal) {
                const imdbId = modal.dataset.imdbId;
                toggleMyList(imdbId, e.target.closest('.btn-add'));
            }
        }
    });
    
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all links
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            const text = link.textContent.trim();
            handleNavigation(text);
        });
    });
    
    // Navbar scroll effect
    window.addEventListener('scroll', handleNavbarScroll);
    
    // More Info button
    document.querySelector('.hero .btn-info').addEventListener('click', async () => {
        const firstMovie = movieData.trending[0];
        const fetchedData = await fetchMovieData(firstMovie);
        if (fetchedData) {
            navigateToDetails({ ...firstMovie, ...fetchedData });
        }
    });
}

// Handle navigation
async function handleNavigation(section) {
    const mainContent = document.querySelector('.main-content');
    
    if (section === 'Home') {
        currentFilter = 'all';
        loadMovies();
    } else if (section === 'Movies') {
        currentFilter = 'movies';
        await filterContent('movie');
    } else if (section === 'TV Shows') {
        currentFilter = 'series';
        await filterContent('series');
    } else if (section === 'New & Popular') {
        currentFilter = 'new';
        await showNewPopular();
    } else if (section === 'My List') {
        currentFilter = 'mylist';
        await showMyList();
    }
    
    // Scroll to content
    mainContent.scrollIntoView({ behavior: 'smooth' });
}

// Filter content by type
async function filterContent(type) {
    const allMovies = [
        ...movieData.trending,
        ...movieData.popular,
        ...movieData.tvShows,
        ...movieData.action
    ];
    
    const filtered = allMovies.filter(m => m.type === type);
    
    // Clear all sections
    trendingMovies.innerHTML = '';
    popularMovies.innerHTML = '';
    tvShows.innerHTML = '';
    actionMovies.innerHTML = '';
    
    // Show filtered results
    showLoading(trendingMovies);
    await loadSection(trendingMovies, filtered);
    
    // Update section title
    const sectionTitle = document.querySelector('.content-section .section-title');
    sectionTitle.textContent = type === 'movie' ? 'Movies' : 'TV Shows';
}

// Show New & Popular
async function showNewPopular() {
    trendingMovies.innerHTML = '';
    popularMovies.innerHTML = '';
    tvShows.innerHTML = '';
    actionMovies.innerHTML = '';
    
    showLoading(trendingMovies);
    await loadSection(trendingMovies, movieData.newPopular);
    
    const sectionTitle = document.querySelector('.content-section .section-title');
    sectionTitle.textContent = 'New & Popular';
}

// Show My List
async function showMyList() {
    trendingMovies.innerHTML = '';
    popularMovies.innerHTML = '';
    tvShows.innerHTML = '';
    actionMovies.innerHTML = '';
    
    if (myList.length === 0) {
        trendingMovies.innerHTML = '<div class="loading">Your list is empty. Add some movies and shows!</div>';
        return;
    }
    
    const allMovies = [
        ...movieData.trending,
        ...movieData.popular,
        ...movieData.tvShows,
        ...movieData.action,
        ...movieData.newPopular
    ];
    
    const myListMovies = allMovies.filter(m => myList.includes(m.imdbId));
    
    showLoading(trendingMovies);
    await loadSection(trendingMovies, myListMovies);
    
    const sectionTitle = document.querySelector('.content-section .section-title');
    sectionTitle.textContent = 'My List';
}

// Toggle My List
function toggleMyList(imdbId, button) {
    const index = myList.indexOf(imdbId);
    
    if (index > -1) {
        myList.splice(index, 1);
        button.innerHTML = '<i class="fas fa-plus"></i> Add to List';
        button.classList.remove('in-list');
    } else {
        myList.push(imdbId);
        button.innerHTML = '<i class="fas fa-check"></i> In My List';
        button.classList.add('in-list');
    }
    
    localStorage.setItem('myList', JSON.stringify(myList));
    updateMyListCount();
}

// Update My List count
function updateMyListCount() {
    const myListLink = Array.from(document.querySelectorAll('.nav-link'))
        .find(link => link.textContent.includes('My List'));
    
    if (myListLink && myList.length > 0) {
        myListLink.innerHTML = `My List <span style="background: #e50914; padding: 2px 8px; border-radius: 10px; font-size: 0.8em; margin-left: 5px;">${myList.length}</span>`;
    }
}

// Search TMDB API for any movie or TV show (Primary)
async function searchTMDB(query) {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}`);
        const data = await response.json();
        
        if (data && data.results) {
            console.log(`TMDB Search found ${data.results.length} results`);
            return data.results.filter(item => item.media_type === 'movie' || item.media_type === 'tv');
        }
    } catch (error) {
        console.error('Error searching TMDB:', error);
    }
    
    return [];
}

// Search OMDB API for any movie or TV show (Fallback)
async function searchOMDB(query) {
    try {
        const response = await fetch(`${OMDB_BASE_URL}?s=${encodeURIComponent(query)}&apikey=${OMDB_API_KEY}`);
        const data = await response.json();
        
        if (data.Response === "True" && data.Search) {
            console.log(`OMDB Search found ${data.Search.length} results`);
            return data.Search;
        }
    } catch (error) {
        console.error('Error searching OMDB:', error);
    }
    
    return [];
}

// Handle search - Now searches ALL movies and TV shows using TMDB!
async function handleSearch(e) {
    const query = e.target.value.trim();
    const searchDropdown = document.getElementById('searchDropdown');
    const searchDropdownResults = document.getElementById('searchDropdownResults');
    const searchViewAll = document.getElementById('searchViewAll');
    
    if (query.length < 2) {
        // Hide dropdown if query too short
        if (searchDropdown) {
            searchDropdown.style.display = 'none';
        }
        return;
    }
    
    console.log('\n🔍 ========== HOMEPAGE SEARCH ==========');
    console.log('🔍 Searching for:', query);
    console.log('🌐 Using TMDB API:', TMDB_BASE_URL);
    
    try {
        // Search TMDB
        const apiUrl = `${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=1`;
        console.log('📡 API URL:', apiUrl.replace(TMDB_API_KEY, 'API_KEY_HIDDEN'));
        console.log('📡 Calling TMDB API...');
        
        const response = await fetch(apiUrl);
        console.log('📥 Response status:', response.status, response.statusText);
        
        const data = await response.json();
        
        console.log('✅ TMDB API Response received!');
        console.log('📦 Total TMDB Results:', data.results ? data.results.length : 0);
        
        if (searchDropdown && data && data.results && data.results.length > 0) {
            const validResults = data.results.filter(r => r.media_type === 'movie' || r.media_type === 'tv');
            
            // Show dropdown
            searchDropdown.style.display = 'block';
            searchDropdownResults.innerHTML = '';
            
            // Show first 5 results
            const previewResults = validResults.slice(0, 5);
            
            for (const result of previewResults) {
                const type = result.media_type === 'tv' ? 'tv' : 'movie';
                
                // Get external IDs for IMDB
                let imdbId = '';
                try {
                    const externalResp = await fetch(`${TMDB_BASE_URL}/${type}/${result.id}/external_ids?api_key=${TMDB_API_KEY}`);
                    const externalData = await externalResp.json();
                    imdbId = externalData.imdb_id || '';
                } catch (err) {
                    console.log('Could not fetch external IDs');
                }
                
                const movie = convertTMDBToOurFormat(result, type);
                if (imdbId) movie.imdbId = imdbId;
                
                // Create dropdown item
                const item = createSearchDropdownItem(movie);
                searchDropdownResults.appendChild(item);
            }
            
            // Show "View All" button if more than 5 results
            if (validResults.length > 5) {
                searchViewAll.style.display = 'flex';
                searchViewAll.onclick = () => {
                    window.location.href = `search-results.html?q=${encodeURIComponent(query)}`;
                };
            } else {
                searchViewAll.style.display = 'none';
            }
        } else if (searchDropdown) {
            // No results
            searchDropdown.style.display = 'block';
            searchDropdownResults.innerHTML = '<div class="search-no-results">No results found</div>';
            searchViewAll.style.display = 'none';
        }
    } catch (error) {
        console.error('❌ Search error:', error);
        if (searchDropdown) {
            searchDropdown.style.display = 'block';
            searchDropdownResults.innerHTML = '<div class="search-no-results">Search failed. Please try again.</div>';
            searchViewAll.style.display = 'none';
        }
    }
}

// Create search dropdown item
function createSearchDropdownItem(movie) {
    const item = document.createElement('div');
    item.className = 'search-dropdown-item';
    
    const poster = movie.Poster && movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/92x138?text=No+Image';
    const type = movie.type === 'tv' ? 'TV Show' : 'Movie';
    const typeIcon = movie.type === 'tv' ? '📺' : '🎬';
    
    item.innerHTML = `
        <img src="${poster}" alt="${movie.Title}" class="search-dropdown-poster" onerror="this.src='https://via.placeholder.com/92x138?text=No+Image'">
        <div class="search-dropdown-info">
            <h4 class="search-dropdown-title">${movie.Title}</h4>
            <div class="search-dropdown-meta">
                <span class="search-dropdown-type">${typeIcon} ${type}</span>
                <span class="search-dropdown-year">${movie.Year || 'N/A'}</span>
                ${movie.imdbRating ? `<span class="search-dropdown-rating">⭐ ${movie.imdbRating}</span>` : ''}
            </div>
        </div>
    `;
    
    // Make item clickable
    item.addEventListener('click', () => {
        navigateToDetails(movie);
        // Hide dropdown
        const searchDropdown = document.getElementById('searchDropdown');
        if (searchDropdown) {
            searchDropdown.style.display = 'none';
        }
    });
    
    return item;
}

// Handle click outside search to close dropdown
document.addEventListener('click', (e) => {
    const searchContainer = document.querySelector('.search-container');
    const searchDropdown = document.getElementById('searchDropdown');
    
    if (searchContainer && searchDropdown && !searchContainer.contains(e.target)) {
        searchDropdown.style.display = 'none';
    }
});

// OLD SEARCH CODE BELOW - KEEPING FOR REFERENCE BUT NOT USED
async function handleSearchOld(e) {
    const query = e.target.value.trim();
    
    if (query.length < 2) {
        if (currentFilter === 'all') {
            loadMovies();
        }
        return;
    }
    
    console.log('🔍 Searching for:', query);
    
    // Clear all sections and show loading
    trendingMovies.innerHTML = '';
    popularMovies.innerHTML = '';
    tvShows.innerHTML = '';
    actionMovies.innerHTML = '';
    
    showLoading(trendingMovies);
    
    const sectionTitle = document.querySelector('.content-section .section-title');
    sectionTitle.textContent = `Searching for "${query}"...`;
    
    const combinedResults = [];
    
    try {
        // Search TMDB (we have a working key now!)
        console.log('📡 Calling TMDB API...');
        const response = await fetch(`${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=1`);
        const data = await response.json();
        
        console.log('📦 TMDB Results:', data);
        
        if (data && data.results && data.results.length > 0) {
            // Process results
            for (const result of data.results.slice(0, 20)) {
                if (result.media_type !== 'movie' && result.media_type !== 'tv') continue;
                
        const type = result.media_type === 'tv' ? 'tv' : 'movie';
        
                // Get external IDs to find IMDB ID - Important for streaming!
                let imdbId = '';
                try {
                    const externalResp = await fetch(`${TMDB_BASE_URL}/${type}/${result.id}/external_ids?api_key=${TMDB_API_KEY}`);
                    const externalData = await externalResp.json();
                    imdbId = externalData.imdb_id || '';
                    
                    // If no IMDB ID, log it for debugging
                    if (!imdbId) {
                        console.warn(`⚠️ No IMDB ID for: ${result.title || result.name} (TMDB: ${result.id})`);
                        // Use TMDB ID as fallback
                        imdbId = `tmdb${result.id}`;
                    } else {
                        console.log(`✅ Found IMDB ID: ${imdbId} for ${result.title || result.name}`);
                    }
                } catch (err) {
                    console.error('❌ Error fetching external IDs:', err);
                    imdbId = `tmdb${result.id}`;
                }
                
                combinedResults.push({
                    id: result.id,
                    tmdbId: result.id,
                    imdbId: imdbId,
                    type: type,
                    videoUrl: getVideoUrl(imdbId, type),
            Title: result.title || result.name,
            Year: (result.release_date || result.first_air_date || '').substring(0, 4),
                    Genre: '',
                    Plot: result.overview || 'Click for more details',
            Poster: result.poster_path ? `${TMDB_IMAGE_BASE}${result.poster_path}` : 'N/A',
            imdbRating: (result.vote_average || 0).toFixed(1),
                    Runtime: type === 'tv' ? '45 min' : '120 min',
                    Type: type === 'tv' ? 'series' : 'movie'
                });
            }
            
            console.log('✅ Processed', combinedResults.length, 'results');
        }
    } catch (error) {
        console.error('❌ Search error:', error);
        
        // Fallback to OMDB if TMDB fails
        try {
            const omdbResults = await searchOMDB(query);
            if (omdbResults && omdbResults.length > 0) {
                for (const result of omdbResults.slice(0, 20)) {
                    const type = result.Type === 'series' ? 'tv' : 'movie';
        combinedResults.push({
            id: Date.now() + Math.random(),
                        tmdbId: null,
                        imdbId: result.imdbID,
            type: type,
                        videoUrl: getVideoUrl(result.imdbID, type),
                        Title: result.Title,
                        Year: result.Year,
                        Genre: '',
                        Plot: 'Click for more details',
                        Poster: result.Poster,
                        imdbRating: 'N/A',
                        Runtime: type === 'tv' ? '45 min' : '120 min',
                        Type: result.Type
                    });
                }
            }
        } catch (omdbError) {
            console.error('❌ OMDB fallback also failed:', omdbError);
        }
    }
    
    // Display results
    trendingMovies.innerHTML = '';
    
    if (combinedResults.length > 0) {
        console.log('🎬 Displaying', combinedResults.length, 'movies/shows');
        combinedResults.forEach(movie => {
            const movieCard = createMovieCard(movie);
            trendingMovies.appendChild(movieCard);
        });
        
        sectionTitle.textContent = `Search Results for "${query}" (${combinedResults.length} found)`;
    } else {
        console.log('❌ No results found');
        trendingMovies.innerHTML = `
            <div class="loading">
                <p style="font-size: 1.2rem; margin-bottom: 10px;">No results found for "${query}"</p>
                <p style="font-size: 0.9rem; color: #999;">Try: "Avatar", "Inception", "Breaking Bad", "Titanic"</p>
            </div>
        `;
        sectionTitle.textContent = 'Search Results';
    }
}

// Close modal
function closeModal() {
    movieModal.style.display = 'none';
}

// Close video modal
function closeVideoModal() {
    videoModal.style.display = 'none';
    videoPlayer.src = '';
}

// Open video player
function openVideoPlayer(videoUrl) {
    videoPlayer.src = videoUrl;
    videoModal.style.display = 'block';
    closeModal();
}

// Handle navbar scroll
function handleNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
}

// Carousel State
let currentSlideIndex = 0;
let carouselItems = [];
let carouselInterval = null;

// Setup hero carousel with top trending content
async function setupHero() {
    console.log('🎬 Setting up hero carousel...');
    try {
        const trendingData = await fetchTrendingFromTMDB();
        console.log('📊 Trending data received:', trendingData?.length, 'items');
        
        if (trendingData && trendingData.length > 0) {
            // Get top 7 trending items
            carouselItems = trendingData.slice(0, 7);
            console.log('✅ Creating carousel with', carouselItems.length, 'slides');
            await createCarouselSlides(carouselItems);
            setupCarouselControls();
            startAutoSlide();
            console.log('✅ Carousel setup complete!');
        } else {
            console.warn('⚠️ No trending data, creating fallback');
            createFallbackSlide();
        }
    } catch (error) {
        console.error('❌ Error setting up hero carousel:', error);
        // Create fallback slide
        createFallbackSlide();
    }
}

// Create carousel slides
async function createCarouselSlides(items) {
    const carouselContainer = document.getElementById('carouselContainer');
    const carouselDots = document.getElementById('carouselDots');
    
    carouselContainer.innerHTML = '';
    carouselDots.innerHTML = '';
    
    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const type = item.media_type || 'movie';
        
        // Fetch full details for better data
        const details = await fetchTMDBData(item.id, type);
        
        // Create slide
        const slide = document.createElement('div');
        slide.className = 'carousel-slide';
        
        // Set background image with proper URL
        const backdropUrl = item.backdrop_path ? 
            `${TMDB_BACKDROP_BASE}${item.backdrop_path}` : 
            (details?.Backdrop || 'https://via.placeholder.com/1920x1080?text=No+Image');
        
        slide.style.backgroundImage = `url('${backdropUrl}')`;
        slide.style.cursor = 'pointer';
        
        console.log(`🎬 Carousel slide ${i + 1}: ${item.title || item.name}`);
        console.log(`📷 Backdrop URL: ${backdropUrl}`);
        
        // Make entire slide clickable
        slide.addEventListener('click', (e) => {
            // Don't trigger if clicking on buttons or play overlay
            if (!e.target.closest('.btn') && !e.target.closest('.carousel-play-overlay')) {
                navigateToDetails(item.id, type);
            }
        });
        
        // No content - just show the backdrop image (clean slider)
        slide.innerHTML = '';
        
        carouselContainer.appendChild(slide);
        
        console.log(`✅ Slide ${i + 1}: ${item.title || item.name}`);
        console.log(`   Backdrop: ${backdropUrl}`);
        
        // Create dot
        const dot = document.createElement('span');
        dot.className = `carousel-dot ${i === 0 ? 'active' : ''}`;
        dot.onclick = () => goToSlide(i);
        carouselDots.appendChild(dot);
        
        // Preload image
        const img = new Image();
        img.src = backdropUrl;
        img.onload = () => console.log(`✅ Image loaded for: ${item.title || item.name}`);
        img.onerror = () => console.error(`❌ Failed to load image for: ${item.title || item.name}`);
    }
    
    console.log(`✅ Created ${items.length} carousel slides with hover play buttons`);
}

// Setup carousel controls
function setupCarouselControls() {
    const prevBtn = document.getElementById('prevSlide');
    const nextBtn = document.getElementById('nextSlide');
    const carouselSection = document.querySelector('.hero-carousel');
    
    if (prevBtn) {
        prevBtn.onclick = () => {
            stopAutoSlide();
            previousSlide();
            startAutoSlide();
        };
    }
    
    if (nextBtn) {
        nextBtn.onclick = () => {
            stopAutoSlide();
            nextSlide();
            startAutoSlide();
        };
    }
    
    // Pause on hover
    if (carouselSection) {
        carouselSection.addEventListener('mouseenter', () => {
            console.log('⏸️ Carousel paused on hover');
            stopAutoSlide();
        });
        
        carouselSection.addEventListener('mouseleave', () => {
            console.log('▶️ Carousel resumed');
            startAutoSlide();
        });
    }
}

// Navigate to specific slide
function goToSlide(index) {
    currentSlideIndex = index;
    updateCarousel();
    stopAutoSlide();
    startAutoSlide();
}

// Next slide
function nextSlide() {
    currentSlideIndex = (currentSlideIndex + 1) % carouselItems.length;
    updateCarousel();
}

// Previous slide
function previousSlide() {
    currentSlideIndex = (currentSlideIndex - 1 + carouselItems.length) % carouselItems.length;
    updateCarousel();
}

// Update carousel position and dots
function updateCarousel() {
    const carouselContainer = document.getElementById('carouselContainer');
    const dots = document.querySelectorAll('.carousel-dot');
    
    if (carouselContainer) {
        carouselContainer.style.transform = `translateX(-${currentSlideIndex * 100}%)`;
    }
    
    // Update dots
    dots.forEach((dot, index) => {
        if (index === currentSlideIndex) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });
}

// Start auto-slide (every 7 seconds)
function startAutoSlide() {
    if (carouselInterval) {
        clearInterval(carouselInterval);
    }
    carouselInterval = setInterval(() => {
        nextSlide();
    }, 7000); // Change slide every 7 seconds
}

// Stop auto-slide
function stopAutoSlide() {
    if (carouselInterval) {
        clearInterval(carouselInterval);
        carouselInterval = null;
    }
}

// Create fallback slide if API fails
function createFallbackSlide() {
    const carouselContainer = document.getElementById('carouselContainer');
    carouselContainer.innerHTML = `
        <div class="carousel-slide" style="background: linear-gradient(45deg, #1a1a1a, #2d2d2d);">
            <div class="hero-content">
                <h1 class="hero-title">Welcome to StreamFlix</h1>
                <div class="hero-rating">
                    <span class="hero-rating-badge">
                        <i class="fas fa-star"></i>
                        9.5
                    </span>
                    <span class="hero-year">2024</span>
                </div>
                <p class="hero-description">
                    Discover unlimited movies, TV shows, and more. Watch anywhere. Cancel anytime.
                </p>
                <div class="hero-buttons">
                    <button class="btn btn-play" onclick="document.getElementById('searchInput').focus()">
                        <i class="fas fa-search"></i>
                        Explore Now
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Note: navigateToDetails is defined above (line ~363) as a unified function

// Show loading animation
function showLoading(container) {
    container.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            Loading...
        </div>
    `;
}

// Add keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (videoModal.style.display === 'block') {
            closeVideoModal();
        } else if (movieModal.style.display === 'block') {
            closeModal();
        }
    }
});

// Smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// NOTE: Intersection observer and category cards moved to main DOMContentLoaded above
// This prevents duplicate event listeners

// Setup animations when document is ready
function setupAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe movie cards with delay
    setTimeout(() => {
        document.querySelectorAll('.movie-card').forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(card);
        });
    }, 100);
}

// Call setup functions after DOM loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        setupAnimations();
        setupCategoryCards();
    });
} else {
    // DOM already loaded
    setupAnimations();
    setupCategoryCards();
}

// Category Cards Setup
function setupCategoryCards() {
    const categoryCards = document.querySelectorAll('.category-card');
    const categoryScroll = document.querySelector('.category-cards-scroll');
    
    // Add click handlers to category cards
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.getAttribute('data-category');
            handleCategoryClick(category, card);
        });
    });
    
    // Enable smooth horizontal scrolling with mouse drag
    let isDown = false;
    let startX;
    let scrollLeft;
    
    if (categoryScroll) {
        categoryScroll.addEventListener('mousedown', (e) => {
            isDown = true;
            categoryScroll.style.cursor = 'grabbing';
            startX = e.pageX - categoryScroll.offsetLeft;
            scrollLeft = categoryScroll.scrollLeft;
        });
        
        categoryScroll.addEventListener('mouseleave', () => {
            isDown = false;
            categoryScroll.style.cursor = 'grab';
        });
        
        categoryScroll.addEventListener('mouseup', () => {
            isDown = false;
            categoryScroll.style.cursor = 'grab';
        });
        
        categoryScroll.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - categoryScroll.offsetLeft;
            const walk = (x - startX) * 2;
            categoryScroll.scrollLeft = scrollLeft - walk;
        });
        
        // Set initial cursor
        categoryScroll.style.cursor = 'grab';
    }
}

// Handle category card clicks
async function handleCategoryClick(category, cardElement) {
    console.log(`🎯 Category clicked: ${category}`);
    
    // Visual feedback - highlight selected card
    document.querySelectorAll('.category-card').forEach(card => {
        card.classList.remove('active');
    });
    cardElement.classList.add('active');
    
    // Show loading state
    showLoadingState();
    
    // Handle different categories
    switch(category) {
        case 'trending':
            console.log('📊 Loading trending content');
            await loadTrendingContent();
            break;
            
        case 'movies':
            console.log('🎬 Loading movies');
            await loadCategoryContent('movie', 'Popular Movies');
            break;
            
        case 'tv':
            console.log('📺 Loading TV shows');
            await loadCategoryContent('tv', 'Popular TV Shows');
            break;
            
        case 'action':
            console.log('💥 Loading action content');
            await loadGenreContent(28, 'Action Movies'); // Action genre ID
            break;
            
        case 'comedy':
            console.log('😄 Loading comedy content');
            await loadGenreContent(35, 'Comedy Movies'); // Comedy genre ID
            break;
            
        case 'drama':
            console.log('🎭 Loading drama content');
            await loadGenreContent(18, 'Drama Movies'); // Drama genre ID
            break;
            
        case 'scifi':
            console.log('🚀 Loading sci-fi content');
            await loadGenreContent(878, 'Sci-Fi Movies'); // Sci-Fi genre ID
            break;
            
        case 'horror':
            console.log('👻 Loading horror content');
            await loadGenreContent(27, 'Horror Movies'); // Horror genre ID
            break;
    }
    
    // Scroll to content sections after loading
    setTimeout(() => {
        const mainContent = document.querySelector('.main-content');
        if (mainContent) {
            mainContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, 300);
}

// Show loading state
function showLoadingState() {
    const contentSections = document.querySelectorAll('.content-section');
    contentSections.forEach(section => {
        const grid = section.querySelector('.movie-grid');
        if (grid) {
            grid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                    <div class="loading-spinner" style="margin: 0 auto 20px;"></div>
                    <p style="color: var(--text-secondary); font-size: 1.1rem;">Loading content...</p>
                </div>
            `;
        }
    });
}

// Load trending content
async function loadTrendingContent() {
    try {
        // Fetch trending movies and TV shows
        const [trendingResponse, moviesResponse, tvResponse] = await Promise.all([
            fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${CONFIG.tmdbApiKey}`),
            fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${CONFIG.tmdbApiKey}`),
            fetch(`https://api.themoviedb.org/3/tv/popular?api_key=${CONFIG.tmdbApiKey}`)
        ]);
        
        const trendingData = await trendingResponse.json();
        const moviesData = await moviesResponse.json();
        const tvData = await tvResponse.json();
        
        // Update sections
        updateContentSection(0, '🔥 Trending This Week', trendingData.results.slice(0, 12));
        updateContentSection(1, '⭐ Popular Movies', moviesData.results.slice(0, 12));
        updateContentSection(2, '📺 Popular TV Shows', tvData.results.slice(0, 12));
        
        console.log('✅ Trending content loaded');
    } catch (error) {
        console.error('❌ Error loading trending:', error);
    }
}

// Load content by category (movie/tv)
async function loadCategoryContent(type, title) {
    try {
        const endpoint = type === 'movie' ? 
            `https://api.themoviedb.org/3/movie/popular?api_key=${CONFIG.tmdbApiKey}&page=1` :
            `https://api.themoviedb.org/3/tv/popular?api_key=${CONFIG.tmdbApiKey}&page=1`;
        
        const topRatedEndpoint = type === 'movie' ?
            `https://api.themoviedb.org/3/movie/top_rated?api_key=${CONFIG.tmdbApiKey}&page=1` :
            `https://api.themoviedb.org/3/tv/top_rated?api_key=${CONFIG.tmdbApiKey}&page=1`;
        
        const nowPlayingEndpoint = type === 'movie' ?
            `https://api.themoviedb.org/3/movie/now_playing?api_key=${CONFIG.tmdbApiKey}&page=1` :
            `https://api.themoviedb.org/3/tv/on_the_air?api_key=${CONFIG.tmdbApiKey}&page=1`;
        
        const [popularResponse, topRatedResponse, nowPlayingResponse] = await Promise.all([
            fetch(endpoint),
            fetch(topRatedEndpoint),
            fetch(nowPlayingEndpoint)
        ]);
        
        const popularData = await popularResponse.json();
        const topRatedData = await topRatedResponse.json();
        const nowPlayingData = await nowPlayingResponse.json();
        
        // Update all three sections
        const icon = type === 'movie' ? '🎬' : '📺';
        updateContentSection(0, `${icon} Popular ${title}`, popularData.results.slice(0, 12), type);
        updateContentSection(1, `⭐ Top Rated ${title}`, topRatedData.results.slice(0, 12), type);
        updateContentSection(2, `🔥 ${type === 'movie' ? 'Now Playing' : 'On The Air'}`, nowPlayingData.results.slice(0, 12), type);
        
        console.log(`✅ ${title} loaded`);
    } catch (error) {
        console.error('❌ Error loading category:', error);
    }
}

// Load content by genre
async function loadGenreContent(genreId, title) {
    try {
        const [page1Response, page2Response, page3Response] = await Promise.all([
            fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${CONFIG.tmdbApiKey}&with_genres=${genreId}&sort_by=popularity.desc&page=1`),
            fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${CONFIG.tmdbApiKey}&with_genres=${genreId}&sort_by=vote_average.desc&vote_count.gte=1000&page=1`),
            fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${CONFIG.tmdbApiKey}&with_genres=${genreId}&sort_by=release_date.desc&page=1`)
        ]);
        
        const popularData = await page1Response.json();
        const topRatedData = await page2Response.json();
        const latestData = await page3Response.json();
        
        // Update all three sections
        const icon = getGenreIcon(genreId);
        updateContentSection(0, `${icon} Popular ${title}`, popularData.results.slice(0, 12), 'movie');
        updateContentSection(1, `⭐ Top Rated ${title}`, topRatedData.results.slice(0, 12), 'movie');
        updateContentSection(2, `🆕 Latest ${title}`, latestData.results.slice(0, 12), 'movie');
        
        console.log(`✅ ${title} loaded`);
    } catch (error) {
        console.error('❌ Error loading genre:', error);
    }
}

// Update a specific content section
function updateContentSection(index, title, items, type = null) {
    const sections = document.querySelectorAll('.content-section');
    if (!sections[index]) return;
    
    const section = sections[index];
    const titleElement = section.querySelector('.section-title');
    const grid = section.querySelector('.movie-grid');
    
    // Update title
    if (titleElement) {
        titleElement.textContent = title;
    }
    
    // Update content
    if (grid && items) {
        grid.innerHTML = '';
        items.forEach(item => {
            // Determine type if not provided
            const itemType = type || item.media_type || (item.first_air_date ? 'tv' : 'movie');
            const movie = convertTMDBToOurFormat(item, itemType);
            const card = createMovieCard(movie);
            grid.appendChild(card);
        });
    }
}

// Get icon for genre
function getGenreIcon(genreId) {
    const icons = {
        28: '💥',  // Action
        35: '😄',  // Comedy
        18: '🎭',  // Drama
        878: '🚀', // Sci-Fi
        27: '👻'   // Horror
    };
    return icons[genreId] || '🎬';
}