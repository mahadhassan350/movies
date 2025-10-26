# 🎬 StreamFlix - Futuristic Streaming Platform

A beautiful, modern streaming website with a futuristic design, featuring TMDB/OMDB integration and 9 powerful streaming servers.

![StreamFlix](https://img.shields.io/badge/StreamFlix-v2.0-purple?style=for-the-badge)
![Servers](https://img.shields.io/badge/Servers-9-blue?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## ✨ Features

### 🎯 **Core Features**
- 🔥 **Trending Carousel** - Auto-sliding hero section with top movies/TV shows
- 🔍 **Universal Search** - Search ANY movie or TV show from TMDB database with live dropdown
- 📺 **9 Streaming Servers** - Multiple reliable sources for every video
- 🎨 **Futuristic Design** - ACT Labs-inspired UI with glassmorphism and animated gradients
- 📱 **Fully Responsive** - Perfect on desktop, tablet, and mobile
- ⭐ **My List** - Save your favorites (persistent localStorage)
- 🎭 **Dedicated Watch Page** - BraFlix-style professional video player layout

### 🎬 **9 Streaming Servers**
1. **VidStreams** ⭐ (PRIMARY) - Multiple sources, TMDB-based
2. **VidSrc** - Reliable TMDB server
3. **VidSrc Pro** - Enhanced version
4. **2Embed** - IMDB-based alternative
5. **2Embed Alt** - Backup 2Embed server
6. **MultiEmbed** - Aggregator with multiple sources
7. **Embed.su** - Additional IMDB server
8. **AutoEmbed** - Backup option
9. **VidFast** - Fast IMDB-based streaming

### 🎨 **Design Features**
- ✨ **Animated Gradient Text** - Dynamic color-shifting headings
- 🌌 **Ambient Background** - Subtle moving glows
- 🪟 **Glassmorphism** - Frosted glass effects on all cards
- 💎 **Pulsing Buttons** - Glowing interactive elements
- 📜 **Smooth Animations** - Fade-in effects as you scroll
- 🎭 **Category Cards** - Horizontal scrollable genre selection

---

## 🚀 Getting Started

### **Quick Start (Easiest)**
1. Navigate to: `C:\Users\mahad\Desktop\movie\`
2. Double-click **`index.html`**
3. Enjoy! 🎉

### **Using Web Server (Recommended for development)**
```powershell
# PowerShell (in project folder)
python -m http.server 8000

# Then open:
http://localhost:8000
```

---

## 📁 Project Structure

```
movie/
├── index.html              # Home page (carousel, search, categories)
├── movie-details.html      # Movie/TV show details page
├── watch.html              # Dedicated video player page (BraFlix style)
├── search-results.html     # Search results page
├── script.js               # Home page logic
├── movie-details.js        # Details page logic
├── watch.js                # Watch page logic
├── config.js               # Configuration (API keys, servers)
├── styles.css              # Main styling (futuristic theme)
├── details.css             # Details page styling
├── watch.css               # Watch page styling (BraFlix layout)
├── smooth-animations.css   # Fade-in and scroll animations
└── README.md               # This file
```

---

## ⚙️ Configuration

### **API Keys**
Edit `config.js`:

```javascript
const CONFIG = {
    tmdbApiKey: 'YOUR_TMDB_KEY',  // Get from themoviedb.org
    omdbApiKey: 'YOUR_OMDB_KEY',  // Get from omdbapi.com
    primaryApi: 'tmdb',            // or 'omdb'
    // ...
};
```

**Get Free API Keys:**
- **TMDB**: https://www.themoviedb.org/settings/api
- **OMDB**: http://www.omdbapi.com/apikey.aspx

### **Streaming Servers**
Change default server in `config.js`:

```javascript
defaultServer: 'vidstreams',  // Options: vidstreams, vidsrc, embed2, etc.
```

All 9 servers are always available as tabs on the watch page!

---

## 🎯 How to Use

### **Browsing Content**
1. **Home Page**: Carousel shows trending content
2. **Category Cards**: Click to filter by genre
3. **Movie Cards**: Click any movie/show for details

### **Searching**
1. Type in search bar (top right)
2. See live dropdown with top 5 results
3. Click "View All Results" for full page

### **Watching Videos**
1. Click movie/show → Opens details page
2. Click **"Watch Now"** → Opens dedicated watch page
3. Choose from **9 server tabs** at the top
4. If one doesn't work, try another!

### **TV Shows**
- Select **season** from dropdown
- Click **episode card** to watch
- Server tabs work for all episodes

---

## 🎨 Features Breakdown

### **1. Futuristic Home Page**
- ✨ Auto-sliding hero carousel (top 7 trending)
- 🎭 Horizontal scrollable category cards
- 🔍 Live search dropdown
- 📜 Smooth scroll animations
- 🪟 Glassmorphism on all cards

### **2. Movie Details Page**
- 📋 Full description, cast, genres, rating
- 🎬 Similar movies recommendations
- 📺 Season/episode selector (TV shows)
- ⭐ Server selection (9 options)
- 📱 Responsive layout

### **3. Watch Page (BraFlix Style)**
- ⚠️ Warning banner at top
- 🎬 16:9 responsive video player
- 📋 Horizontal server tabs (9 servers)
- ℹ️ Movie info grid (Released, Genre, Cast, etc.)
- 📺 Episode navigation (TV shows)
- ⭐ "You may also like" recommendations

### **4. Search System**
- 🔍 Live search dropdown (top 5 results)
- 📄 Dedicated search results page
- 🎯 Searches TMDB's entire database
- ⚡ Instant results as you type

---

## 🛠️ Technical Stack

### **Frontend**
- **HTML5** - Semantic structure
- **CSS3** - Modern styling
  - CSS Variables (theming)
  - Flexbox & Grid
  - Glassmorphism
  - Animations & Transitions
  - Media Queries (responsive)
- **JavaScript (ES6+)** - Vanilla JS
  - Async/Await
  - Fetch API
  - LocalStorage
  - Intersection Observer
  - Event Delegation

### **APIs**
- **TMDB API** - Primary movie/TV data
- **OMDB API** - Fallback and IMDB ratings
- **9 Streaming Servers** - Video embedding

### **Browser Support**
- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Edge
- ✅ Safari
- ✅ Opera

---

## 📝 Customization

### **Change Theme Colors**
Edit `styles.css` root variables:

```css
:root {
    --primary-purple: #A855F7;
    --primary-pink: #FF4D6D;
    --primary-blue: #3B82F6;
    /* ... more variables */
}
```

### **Add More Servers**
Edit `config.js`:

```javascript
streamingServers: {
    yourserver: {
        name: 'Your Server',
        needsImdb: false,  // or true
        movie: (id) => `https://yourserver.com/movie/${id}`,
        series: (id, s, e) => `https://yourserver.com/tv/${id}/${s}/${e}`
    }
}
```

Then add to server list in `watch.js`:

```javascript
const mainServers = [
    { key: 'yourserver', name: 'Your Server' },
    // ... other servers
];
```

---

## 🐛 Troubleshooting

### **Videos Not Playing?**
- ✅ Try different server tabs (you have 9 options!)
- ✅ VidStreams is primary (most reliable)
- ✅ Some content may not be on all servers
- ✅ Check browser console for errors

### **Movies Not Loading?**
- ✅ Check internet connection
- ✅ Verify API keys in `config.js`
- ✅ Clear browser cache (Ctrl+Shift+Delete)
- ✅ Hard refresh (Ctrl+Shift+R)

### **Search Not Working?**
- ✅ Make sure JavaScript is enabled
- ✅ Check browser console (F12)
- ✅ Verify TMDB API key is valid
- ✅ Try different search terms

### **Carousel Not Showing?**
- ✅ Hard refresh (Ctrl+Shift+R)
- ✅ Check console for errors
- ✅ Wait 2-3 seconds for API to load
- ✅ Clear browser cache

---

## 🎓 Learning Resources

- [TMDB API Docs](https://developers.themoviedb.org/3)
- [OMDB API Docs](http://www.omdbapi.com/)
- [MDN Web Docs](https://developer.mozilla.org/)
- [CSS Tricks](https://css-tricks.com/)
- [JavaScript.info](https://javascript.info/)

---

## 📊 Performance

### **Optimizations**
- ✅ API response caching
- ✅ Lazy loading images
- ✅ Debounced search input
- ✅ `append_to_response` for fewer API calls
- ✅ LocalStorage for favorites
- ✅ Intersection Observer for animations

---

## 📄 License

This project is open source and available under the **MIT License**.

---

## 🙏 Credits

- **TMDB** - Movie/TV data and images
- **OMDB** - IMDB ratings and data
- **Font Awesome** - Icons
- **Google Fonts** - Poppins font
- **VidStreams** - Primary streaming server
- **All 9 Streaming Servers** - Video embedding

---

## 📧 Support

**Having issues?**
1. Check the Troubleshooting section above
2. Review browser console (F12) for errors
3. Verify API keys are valid
4. Try different streaming servers

---

## 🎉 What Makes StreamFlix Special?

✨ **9 streaming servers** - Highest reliability  
🎨 **Futuristic design** - ACT Labs-inspired UI  
🔍 **Smart search** - Live dropdown + full results page  
📺 **Professional layout** - BraFlix-style watch page  
⚡ **Fast & smooth** - Optimized performance  
📱 **Fully responsive** - Works everywhere  

---

**Enjoy your futuristic streaming experience with StreamFlix!** 🎬✨🚀
