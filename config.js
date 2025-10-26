// Configuration file for WatchBox

// API Configuration
const CONFIG = {
    // TMDB API Key (The Movie Database - Primary API)
    // Get your free API key from: https://www.themoviedb.org/settings/api
    tmdbApiKey: '2ddba283a6fd1c553b6a97875aaa4082', // Working API key
    
    // OMDB API Key (Fallback API)
    // Get your free API key from: http://www.omdbapi.com/apikey.aspx
    omdbApiKey: 'd7aaa96c', // Working API key
    
    // TVMaze API Key (For better TV show streaming)
    // Get your free API key from: https://www.tvmaze.com/dashboard
    tvMazeApiKey: '8GMXJre8Db2xZVjzJPep10VoTHvRiAUD',
    
    // Which API to use primarily (tmdb or omdb)
    primaryApi: 'omdb', // Using OMDB since we have a working key
    
    // Video Streaming Servers
    // You can switch between different embedding servers
    streamingServers: {
        vidstreams: {
            name: 'VidStreams',
            needsImdb: false,  // Uses TMDB ID
            needsTvMaze: true,  // Can also use TVMaze ID
            movie: (id) => `https://vidstreams.net/embed/tmdb${id}/`,
            series: (id, season, episode) => `https://vidstreams.net/embed/tvd${id}/${season}/${episode}/`,
            seriesTvMaze: (tvmazeId, season, episode) => `https://vidstreams.net/embed/tvm${tvmazeId}/${season}/${episode}/`
        },
        embed2: {
            name: '2Embed',
            needsImdb: true,  // Uses IMDB ID
            movie: (id) => `https://www.2embed.cc/embed/${id}`,
            series: (id, season, episode) => `https://www.2embed.cc/embedtv/${id}&s=${season}&e=${episode}`,
            anime: (title, episode) => `https://www.2embed.cc/embedanime/${title}-episode-${episode}`
        },
        embed2skin: {
            name: '2Embed Skin',
            needsImdb: true,  // Uses IMDB ID
            movie: (id) => `https://hnembed.cc/embed/movie/${id}`,
            series: (id, season, episode) => `https://hnembed.cc/embed/tv/${id}/${season}/${episode}`,
            anime: (title, episode) => `https://hnembed.cc/embed/anime/${title}-episode-${episode}`
        },
        vidfast: {
            name: 'VidFast',
            needsImdb: true,  // Uses IMDB ID
            movie: (id) => `https://vidfast.pro/movie/${id}`,
            series: (id, season, episode) => `https://vidfast.pro/tv/${id}/${season}/${episode}`
        },
        vidsrc: {
            name: 'VidSrc',
            needsImdb: false,  // Uses TMDB ID
            movie: (id) => `https://vidsrc.xyz/embed/movie/${id}`,
            series: (id, season, episode) => `https://vidsrc.xyz/embed/tv/${id}/${season}/${episode}`
        },
        vidsrcpro: {
            name: 'VidSrc Pro',
            needsImdb: false,  // Uses TMDB ID
            movie: (id) => `https://vidsrc.pm/embed/movie/${id}`,
            series: (id, season, episode) => `https://vidsrc.pm/embed/tv/${id}/${season}/${episode}`
        },
        embedsu: {
            name: 'Embed.su',
            needsImdb: true,  // Uses IMDB ID
            movie: (id) => `https://embed.su/embed/movie/${id}`,
            series: (id, season, episode) => `https://embed.su/embed/tv/${id}/${season}/${episode}`
        },
        autoembed: {
            name: 'AutoEmbed',
            needsImdb: true,  // Uses IMDB ID
            movie: (id) => `https://player.autoembed.cc/embed/movie/${id}`,
            series: (id, season, episode) => `https://player.autoembed.cc/embed/tv/${id}/${season}/${episode}`
        },
        multiembed: {
            name: 'MultiEmbed',
            needsImdb: false,  // Uses TMDB ID
            movie: (id) => `https://multiembed.mov/?video_id=${id}&tmdb=1`,
            series: (id, season, episode) => `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${season}&e=${episode}`
        },
        anime2xyz: {
            name: '2Anime',
            needsImdb: false,
            movie: (id) => `https://2anime.xyz/embed/${id}`,
            series: (id, season, episode) => `https://2anime.xyz/embed/${id}-episode-${episode}`,
            anime: (title, episode) => `https://2anime.xyz/embed/${title}-episode-${episode}`
        },
        hyhd: {
            name: 'HYHD',
            needsImdb: true,  // Uses IMDB ID
            movie: (id) => `https://hyhd.org/embed/${id}`,
            series: (id, season, episode) => `https://hyhd.org/embed/${id}/${season}/${episode}`
        }
    },
    
    // Anime-specific configuration
    animeConfig: {
        enabled: true,
        // List of anime keywords to detect anime content
        keywords: ['anime', 'naruto', 'one piece', 'attack on titan', 'demon slayer', 'my hero academia', 'dragon ball', 'bleach', 'jujutsu kaisen', 'chainsaw man', 'spy x family', 'tokyo ghoul', 'death note', 'hunter x hunter'],
        // Default server for anime
        defaultServer: 'anime2xyz'
    },
    
    // Asian Drama configuration (uses same servers as regular content)
    asianDramaConfig: {
        enabled: true,
        // List of keywords to detect Asian drama content
        keywords: ['korean', 'k-drama', 'kdrama', 'vincenzo', 'crash landing', 'squid game', 'chinese', 'c-drama', 'cdrama', 'japanese', 'j-drama', 'jdrama', 'thai', 'lakorn', 'korea', 'china', 'japan', 'thailand', 'pink lie', 'alchemy of souls', 'extraordinary attorney woo'],
        // Default server for Asian dramas
        defaultServer: 'embed2',
        
        // Custom K-Drama Server IDs (Optional)
        // If you have access to a custom K-drama streaming API with specific IDs,
        // you can map them here. Format: 'Show Title': { seriesId, episodeIds }
        customIds: {
            // Example format:
            // 'Pink Lie': {
            //     seriesId: '6246',
            //     baseUrl: 'https://kdramaserver.com',
            //     episodes: {
            //         1: { id: '113703', name: 'Episode-1' },
            //         2: { id: '113704', name: 'Episode-2' },
            //         11: { id: '113704', name: 'Episode-11' }
            //     }
            // }
        },
        
        // Custom K-Drama Server Configuration
        customServer: {
            enabled: false, // Set to true if you have custom server access
            name: 'Custom K-Drama Server',
            baseUrl: 'https://your-kdrama-server.com',
            // URL format: {baseUrl}/{showSlug}/{episodeName}?id={seriesId}&ep={episodeId}&page=0&pageSiz=100
            urlFormat: (showSlug, episodeName, seriesId, episodeId) => {
                return `https://your-kdrama-server.com/${showSlug}/${episodeName}?id=${seriesId}&ep=${episodeId}&page=0&pageSiz=100`;
            }
        }
    },
    
    // Default streaming server (change this to switch servers)
    defaultServer: 'vidstreams', // Using VidStreams as default (best quality)
    
    // Default season/episode for TV shows
    defaultSeason: 1,
    defaultEpisode: 1
};

// Export config
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
