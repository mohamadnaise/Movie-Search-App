// المتغيرات الثابتة للـ API
const API_KEY = '04c35731a5ee918f014970082a0088b1';
const API_URL = `https://api.themoviedb.org/3/discover/movie?sort_by=popularity.desc&api_key=${API_KEY}&page=1`;
const SEARCH_API = `https://api.themoviedb.org/3/search/movie?api_key=${API_KEY}&query=`;
const IMG_PATH = 'https://image.tmdb.org/t/p/w1280';

// عناصر الـ DOM
const main = document.getElementById('main');
const form = document.getElementById('form');
const search = document.getElementById('search');
const modal = document.getElementById('modal');

// 1. دالة جلب قائمة الأفلام
const getMovies = async (url) => {
    try {
        const res = await fetch(url);
        const data = await res.json();
        showMovies(data.results);
    } catch (error) {
        console.error('Error fetching data:', error);
    }
};

// 2. تحديد لون التقييم
const ratingColor = (vote) => {
    if (vote >= 8) return 'green';
    if (vote >= 5) return 'orange';
    return 'red';
};

// 3. عرض الأفلام داخل الشبكة
const showMovies = (movies) => {
    main.innerHTML = '';

    if (!movies || movies.length === 0) {
        main.innerHTML = '<h2 style="grid-column: 1/-1; text-align: center;">لم يتم العثور على نتائج.</h2>';
        return;
    }

    movies.forEach((movie) => {
        const { id, title, poster_path, vote_average } = movie;

        const movieEl = document.createElement('div');
        movieEl.classList.add('movie');

        const imageSrc = poster_path 
            ? `${IMG_PATH}${poster_path}` 
            : 'https://via.placeholder.com/500x750?text=No+Image';

        movieEl.innerHTML = `
            <img src="${imageSrc}" alt="${title}">
            <div class="movie-info">
                <h3>${title}</h3>
                <span class="rating" style="color: ${ratingColor(vote_average)}">
                    ${vote_average ? vote_average.toFixed(1) : 'N/A'}
                </span>
            </div>
        `;

        // عند الضغط على البطاقة تفتح التفاصيل
        movieEl.addEventListener('click', () => {
            getMovieDetails(id);
        });

        main.appendChild(movieEl);
    });
};

// 4. جلب تفاصيل الفيلم المحدد
const getMovieDetails = async (id) => {
    try {
        const res = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}`);
        const data = await res.json();
        showMovieDetails(data);
    } catch (error) {
        console.error('Error fetching movie details:', error);
    }
};

// 5. عرض محتوى النافذة المنبثقة (Modal)
const showMovieDetails = (movie) => {
    const modalDetails = document.getElementById('modal-details');
    const backdropSrc = movie.backdrop_path 
        ? `${IMG_PATH}${movie.backdrop_path}` 
        : `${IMG_PATH}${movie.poster_path}`;

    if (modalDetails) {
        modalDetails.innerHTML = `
            <div class="modal-body">
                ${backdropSrc ? `<img class="backdrop-img" src="${backdropSrc}" alt="${movie.title}">` : ''}
                <div class="modal-details">
                    <h2>${movie.title}</h2>
                    <div class="modal-meta">
                        <span>📅 الإصدار: ${movie.release_date || 'غير معروف'}</span>
                        <span>⭐ التقييم: ${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}</span>
                    </div>
                    <p><strong>القصة:</strong></p>
                    <p>${movie.overview || 'لا يوجد وصف متوفر لهذا الفيلم حالياً.'}</p>
                </div>
            </div>
        `;
    }

    if (modal) {
        modal.classList.remove('hidden');
    }
};

// 6. التعامل مع البحث
const handleSearch = (e) => {
    e.preventDefault();
    const searchTerm = search.value.trim();

    if (searchTerm) {
        getMovies(SEARCH_API + searchTerm);
    } else {
        getMovies(API_URL);
    }
};

// 7. أحداث إغلاق النافذة المنبثقة
const closeModalBtn = document.getElementById('close-modal');
if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
        if (modal) modal.classList.add('hidden');
    });
}

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
});

// 8. ربط الحدث بالـ Form واستدعاء القائمة الأولى
if (form) {
    form.addEventListener('submit', handleSearch);
}

// تشغيل جلب الأفلام فور فتح الصفحة
getMovies(API_URL);