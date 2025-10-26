// Watch Page - Republica Style
// Simplified and clean implementation

// Global Variables
let currentMovie = null;
let selectedServer = 'vidsrc';
let currentSeason = 1;
let currentEpisode = 1;

// Get movie data from URL or localStorage
const urlParams = new URLSearchParams(window.location.search);
console.log('🔍 Initializing watch page...');

const storedMovieData = localStorage.getItem('watchMovie');

if (storedMovieData) {
    try {
        currentMovie = JSON.parse(storedMovieData);
        console.log('✅ Movie loaded:', currentMovie.Title);
        initializePage();
    } catch (error) {
        console.error('❌ Error loading movie:', error);
        const movieDataJson = urlParams.get('movie');
        if (movieDataJson) {
            try {
                currentMovie = JSON.parse(decodeURIComponent(movieDataJson));
                initializePage();
            } catch (e) {
                console.error('❌ URL fallback failed:', e);
                alert('Error loading video. Please try again.');
                window.location.href = 'index.html';
            }
        } else {
            alert('No video selected. Please select a movie first.');
            window.location.href = 'index.html';
        }
    }
} else {
    const movieDataJson = urlParams.get('movie');
    if (movieDataJson) {
        try {
            currentMovie = JSON.parse(decodeURIComponent(movieDataJson));
            localStorage.setItem('watchMovie', JSON.stringify(currentMovie));
            initializePage();
        } catch (error) {
            console.error('❌ Error parsing URL data:', error);
            alert('Error loading video. Please try again.');
            window.location.href = 'index.html';
        }
    } else {
        console.error('❌ No movie data found');
        alert('No video selected. Please select a movie first.');
        window.location.href = 'index.html';
    }
}

// Initialize the watch page
async function initializePage() {
    document.title = `Watch ${currentMovie.Title} - WatchBox`;
    
    // Enrich movie data from TMDB
    await enrichMovieData();
    
    // Load servers
    loadServersDropdown();
    
    // Load episodes if TV show
    if (currentMovie.type === 'tv' || currentMovie.Type === 'series') {
        await loadEpisodesRepublica();
    }
    
    // Load collection if available
    await loadCollectionData();
    
    // Setup episode search
    setupEpisodeSearch();
    
    // Start playing the video
    playVideo(selectedServer, currentSeason, currentEpisode);
}

// Enrich movie data from TMDB API
async function enrichMovieData() {
    try {
        const tmdbId = currentMovie.tmdbId || currentMovie.id;
        if (!tmdbId) {
            console.warn('⚠️ No TMDB ID available');
            return;
        }
        
        const mediaType = (currentMovie.type === 'tv' || currentMovie.Type === 'series') ? 'tv' : 'movie';
        const response = await fetch(`https://api.themoviedb.org/3/${mediaType}/${tmdbId}?api_key=${CONFIG.tmdbApiKey}&append_to_response=credits,videos,external_ids`);
        
        if (response.ok) {
            const data = await response.json();
            
            // Enrich current movie object
            currentMovie.imdbId = currentMovie.imdbId || data.external_ids?.imdb_id;
            currentMovie.imdbID = currentMovie.imdbID || data.external_ids?.imdb_id;
            currentMovie.tmdbId = tmdbId;
            currentMovie.Plot = currentMovie.Plot || data.overview;
            currentMovie.Genre = currentMovie.Genre || data.genres?.map(g => g.name).join(', ');
            currentMovie.Runtime = currentMovie.Runtime || (data.runtime ? `${data.runtime} min` : '');
            currentMovie.Released = currentMovie.Released || data.release_date || data.first_air_date;
            currentMovie.imdbRating = currentMovie.imdbRating || (data.vote_average ? data.vote_average.toFixed(1) : 'N/A');
            
            // Store enriched data
            localStorage.setItem('watchMovie', JSON.stringify(currentMovie));
            
            console.log('✅ Movie enriched from TMDB');
            console.log('📊 IMDB ID:', currentMovie.imdbId);
            console.log('📊 TMDB ID:', currentMovie.tmdbId);
        }
    } catch (error) {
        console.error('❌ Error enriching movie data:', error);
    }
}

// Play video function
function playVideo(serverKey, season = 1, episode = 1) {
    console.log(`🎬 Playing video - Server: ${serverKey}, Season: ${season}, Episode: ${episode}`);
    
    const videoPlayer = document.getElementById('videoPlayer');
    if (!videoPlayer) {
        console.error('❌ Video player not found');
        return;
    }
    
    selectedServer = serverKey;
    currentSeason = season;
    currentEpisode = episode;
    
    const server = CONFIG.streamingServers[serverKey];
    if (!server) {
        console.error('❌ Server not found:', serverKey);
        return;
    }
    
    let videoUrl = '';
    const mediaType = currentMovie.type === 'tv' || currentMovie.Type === 'series' ? 'tv' : 'movie';
    
    if (mediaType === 'movie') {
        // Movie playback
        if (server.needsImdb) {
            const imdbId = currentMovie.imdbId || currentMovie.imdbID;
            if (!imdbId) {
                console.error('❌ IMDB ID required but not available');
                return;
            }
            videoUrl = server.movie(imdbId);
    } else {
            const tmdbId = currentMovie.tmdbId || currentMovie.id;
            if (!tmdbId) {
                console.error('❌ TMDB ID required but not available');
                return;
            }
            videoUrl = server.movie(tmdbId);
        }
    } else {
        // TV show playback
        if (server.needsImdb) {
            const imdbId = currentMovie.imdbId || currentMovie.imdbID;
            if (!imdbId) {
                console.error('❌ IMDB ID required but not available');
            return;
        }
            videoUrl = server.series(imdbId, season, episode);
        } else {
        const tmdbId = currentMovie.tmdbId || currentMovie.id;
            if (!tmdbId) {
                console.error('❌ TMDB ID required but not available');
                return;
            }
            videoUrl = server.series(tmdbId, season, episode);
        }
    }
    
    console.log('📺 Loading video URL:', videoUrl);
    videoPlayer.src = videoUrl;
}

// Load servers into dropdown
function loadServersDropdown() {
    console.log('🎮 Loading servers dropdown...');
    
    const serverSelect = document.getElementById('serverSelectDropdown');
    if (!serverSelect) {
        console.error('❌ Server select dropdown not found');
        return;
    }
    
    // Check if CONFIG is available
    if (typeof CONFIG === 'undefined' || !CONFIG.streamingServers) {
        console.error('❌ CONFIG not available');
        serverSelect.innerHTML = '<option>Error: Config not loaded</option>';
        return;
    }
    
    console.log('✅ CONFIG available with', Object.keys(CONFIG.streamingServers).length, 'servers');
    
    const mainServers = [
        { key: 'vidsrc', primary: true },
        { key: 'multiembed' },
        { key: 'vidstreams' },
        { key: 'vidsrcpro' },
        { key: 'embed2' },
        { key: 'embed2skin' },
        { key: 'embedsu' },
        { key: 'autoembed' },
        { key: 'vidfast' }
    ];
    
    serverSelect.innerHTML = '';
    let loadedCount = 0;
    
    mainServers.forEach(serverInfo => {
        const server = CONFIG.streamingServers[serverInfo.key];
        if (server) {
            const option = document.createElement('option');
            option.value = serverInfo.key;
            option.textContent = server.name + (serverInfo.primary ? ' ⭐ (Default)' : '');
            if (serverInfo.key === selectedServer) {
                option.selected = true;
            }
            serverSelect.appendChild(option);
            loadedCount++;
        }
    });
    
    console.log(`✅ ${loadedCount} servers loaded`);
    
    // Handle server change
    serverSelect.addEventListener('change', (e) => {
        const newServer = e.target.value;
        console.log(`🔄 Switching to server: ${newServer}`);
        selectedServer = newServer;
        playVideo(newServer, currentSeason, currentEpisode);
    });
}

// Load episodes in Republica style
async function loadEpisodesRepublica() {
    console.log('📺 Loading episodes...');
    
    const episodesSection = document.getElementById('episodesSection');
    const episodesListRepublica = document.getElementById('episodesListRepublica');
    const episodesCount = document.getElementById('episodesCount');
    const seasonSelectDropdown = document.getElementById('seasonSelectDropdown');
    const episodeSelectDropdown = document.getElementById('episodeSelectDropdown');
    
    if (!episodesSection || !episodesListRepublica) {
        console.error('❌ Episodes section not found');
        return;
    }
    
    // Show sections for TV shows
    episodesSection.style.display = 'block';
    seasonSelectDropdown.style.display = 'block';
    episodeSelectDropdown.style.display = 'block';
    
    const tmdbId = currentMovie.tmdbId || currentMovie.id;
    if (!tmdbId) {
        console.error('❌ No TMDB ID for episodes');
        return;
    }
    
    try {
        // Load current season
        const response = await fetch(`https://api.themoviedb.org/3/tv/${tmdbId}/season/${currentSeason}?api_key=${CONFIG.tmdbApiKey}`);
        const data = await response.json();
        
        if (data.episodes && data.episodes.length > 0) {
            episodesCount.textContent = data.episodes.length;
            episodesListRepublica.innerHTML = '';
            
            // Populate season dropdown
            const tvResponse = await fetch(`https://api.themoviedb.org/3/tv/${tmdbId}?api_key=${CONFIG.tmdbApiKey}`);
            const tvData = await tvResponse.json();
            
            if (tvData.number_of_seasons) {
                seasonSelectDropdown.innerHTML = '';
                for (let i = 1; i <= tvData.number_of_seasons; i++) {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = `Season ${i}`;
                    if (i === currentSeason) option.selected = true;
                    seasonSelectDropdown.appendChild(option);
                }
                
                seasonSelectDropdown.addEventListener('change', (e) => {
        currentSeason = parseInt(e.target.value);
                    loadEpisodesRepublica();
                });
            }
            
            // Populate episode quick selector
            episodeSelectDropdown.innerHTML = '';
            data.episodes.forEach(ep => {
                const option = document.createElement('option');
                option.value = ep.episode_number;
                option.textContent = `Episode ${ep.episode_number}: ${ep.name || 'Episode ' + ep.episode_number}`;
                if (ep.episode_number === currentEpisode) option.selected = true;
                episodeSelectDropdown.appendChild(option);
            });
            
            episodeSelectDropdown.addEventListener('change', (e) => {
                currentEpisode = parseInt(e.target.value);
                playVideo(selectedServer, currentSeason, currentEpisode);
                
                // Update active state
                document.querySelectorAll('.episode-card-republica').forEach(card => {
                    card.classList.remove('active');
                });
                const activeCard = document.querySelector(`.episode-card-republica[data-episode="${currentEpisode}"]`);
                if (activeCard) activeCard.classList.add('active');
            });
            
            // Create episode cards
            data.episodes.forEach(ep => {
                const card = document.createElement('article');
                card.className = `episode-card-republica ${ep.episode_number === currentEpisode ? 'active' : ''}`;
                card.dataset.episode = ep.episode_number;
                
                const thumbnailUrl = ep.still_path ? 
                    `https://image.tmdb.org/t/p/w300${ep.still_path}` : 
                    'https://via.placeholder.com/300x169?text=No+Image';
                
                card.innerHTML = `
                    <div class="episode-thumbnail-republica" style="background-image: url('${thumbnailUrl}')"></div>
                    <div class="episode-content-republica">
                        <div class="episode-header-republica">
                            <span class="episode-number-badge">EP ${ep.episode_number}</span>
                            <h4 class="episode-title-republica">${ep.name || `Episode ${ep.episode_number}`}</h4>
                        </div>
                        <p class="episode-description-republica">${ep.overview || 'No description available.'}</p>
                    </div>
                    <div class="episode-meta-republica">
                        ${ep.vote_average > 0 ? `
                            <div class="episode-rating-republica">
                                <span>⭐</span>
                                <span>${ep.vote_average.toFixed(1)}</span>
                            </div>
                        ` : ''}
                        ${ep.runtime ? `
                            <div class="episode-duration-republica">
                                <span>⏱</span>
                                <span>${ep.runtime} min</span>
                            </div>
                        ` : ''}
                    </div>
                `;
                
                card.addEventListener('click', () => {
                    currentEpisode = ep.episode_number;
                    playVideo(selectedServer, currentSeason, currentEpisode);
                    
                    // Update active state
                    document.querySelectorAll('.episode-card-republica').forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    
                    // Update episode dropdown
                    if (episodeSelectDropdown) {
                        episodeSelectDropdown.value = ep.episode_number;
                    }
                    
                    // Scroll to top
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });
                
                episodesListRepublica.appendChild(card);
            });
            
            console.log(`✅ Loaded ${data.episodes.length} episodes`);
        }
    } catch (error) {
        console.error('❌ Error loading episodes:', error);
    }
}

// Load collection data
async function loadCollectionData() {
    console.log('🎞️ Loading collection...');
    
    const collectionSection = document.getElementById('collectionSection');
    if (!collectionSection) return;
    
    const tmdbId = currentMovie.tmdbId || currentMovie.id;
    const mediaType = (currentMovie.type === 'tv' || currentMovie.Type === 'series') ? 'tv' : 'movie';
    
    if (!tmdbId || mediaType === 'tv') return; // Collections only for movies
    
    try {
        const response = await fetch(`https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${CONFIG.tmdbApiKey}`);
        const data = await response.json();
        
        if (data.belongs_to_collection) {
            const collection = data.belongs_to_collection;
            collectionSection.style.display = 'block';
            
            const collectionImage = document.getElementById('collectionImage');
            const collectionName = document.getElementById('collectionName');
            const collectionDescription = document.getElementById('collectionDescription');
            
            if (collection.backdrop_path) {
                collectionImage.style.backgroundImage = `linear-gradient(90deg, rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('https://image.tmdb.org/t/p/w780${collection.backdrop_path}')`;
            }
            
            collectionName.textContent = collection.name;
            
            // Fetch collection details
            const collectionResponse = await fetch(`https://api.themoviedb.org/3/collection/${collection.id}?api_key=${CONFIG.tmdbApiKey}`);
            const collectionData = await collectionResponse.json();
            
            if (collectionData.parts && collectionData.parts.length > 0) {
                const movieTitles = collectionData.parts.map(m => m.title).slice(0, 3).join(', ');
                collectionDescription.textContent = `Includes: ${movieTitles}${collectionData.parts.length > 3 ? '...' : ''}`;
            }
            
            console.log('✅ Collection loaded:', collection.name);
        }
    } catch (error) {
        console.error('❌ Error loading collection:', error);
    }
}

// Setup episode search
function setupEpisodeSearch() {
    const episodesSearch = document.getElementById('episodesSearch');
    if (!episodesSearch) return;
    
    episodesSearch.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const episodeCards = document.querySelectorAll('.episode-card-republica');
        
        episodeCards.forEach(card => {
            const title = card.querySelector('.episode-title-republica')?.textContent.toLowerCase() || '';
            const description = card.querySelector('.episode-description-republica')?.textContent.toLowerCase() || '';
            
            if (title.includes(searchTerm) || description.includes(searchTerm)) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

console.log('✅ Watch page script loaded');
