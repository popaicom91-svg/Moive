import axios from 'axios';

const BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Build poster URL from a TMDB poster_path.
 * Size options: w92, w154, w185, w342, w500, w780, original
 */
export const getPosterUrl = (posterPath, size = 'w500') => {
  if (!posterPath) return null;
  const clean = posterPath.startsWith('/') ? posterPath : `/${posterPath}`;
  return `${TMDB_IMAGE_BASE}/${size}${clean}`;
};

/**
 * Build backdrop URL from a TMDB backdrop_path.
 */
export const getBackdropUrl = (backdropPath, size = 'original') => {
  if (!backdropPath) return null;
  const clean = backdropPath.startsWith('/') ? backdropPath : `/${backdropPath}`;
  return `${TMDB_IMAGE_BASE}/${size}${clean}`;
};

/**
 * Build profile image URL for cast/crew.
 */
export const getProfileUrl = (profilePath, size = 'w185') => {
  if (!profilePath) return null;
  const clean = profilePath.startsWith('/') ? profilePath : `/${profilePath}`;
  return `${TMDB_IMAGE_BASE}/${size}${clean}`;
};

/**
 * Decide auth config based on key length:
 *  - Short key (<50 chars) = v3 API key → pass as ?api_key=
 *  - Long token (≥50 chars)  = v4 Bearer token → pass as Authorization header
 */
const buildConfig = (apiKey, extraParams = {}) => {
  if (!apiKey) {
    throw new Error('NO_API_KEY');
  }
  if (apiKey.length < 50) {
    return { params: { api_key: apiKey, ...extraParams } };
  }
  return {
    headers: { Authorization: `Bearer ${apiKey}` },
    params: extraParams,
  };
};

// ─── Core fetch helper ───────────────────────────────────────────────────────

const get = async (endpoint, apiKey, params = {}) => {
  const config = buildConfig(apiKey, params);
  const response = await axios.get(`${BASE_URL}${endpoint}`, config);
  return response.data;
};

// ─── Exported API Functions ──────────────────────────────────────────────────

/**
 * Generic movie list fetch (trending, top_rated, upcoming, discover, search…)
 */
export const fetchMovies = async (endpoint, apiKey, params = {}) => {
  if (!apiKey) {
    console.warn('[TMDB] No API key provided. Please add your TMDB key in Settings.');
    return { results: [] };
  }
  try {
    return await get(endpoint, apiKey, params);
  } catch (error) {
    console.error('[TMDB] fetchMovies error:', error?.response?.data || error.message);
    return { results: [] };
  }
};

/**
 * Full movie details by ID (includes genres, runtime, tagline, budget, revenue…)
 */
export const getMovieDetails = async (movieId, apiKey) => {
  if (!apiKey) {
    console.warn('[TMDB] No API key — cannot load movie details.');
    return null;
  }
  try {
    return await get(`/movie/${movieId}`, apiKey);
  } catch (error) {
    console.error('[TMDB] getMovieDetails error:', error?.response?.data || error.message);
    return null;
  }
};

/**
 * Movie cast and crew
 */
export const getMovieCredits = async (movieId, apiKey) => {
  if (!apiKey) return { cast: [], crew: [] };
  try {
    return await get(`/movie/${movieId}/credits`, apiKey);
  } catch (error) {
    console.error('[TMDB] getMovieCredits error:', error?.response?.data || error.message);
    return { cast: [], crew: [] };
  }
};

/**
 * Movie trailers and clips
 */
export const getMovieVideos = async (movieId, apiKey) => {
  if (!apiKey) return { results: [] };
  try {
    return await get(`/movie/${movieId}/videos`, apiKey);
  } catch (error) {
    console.error('[TMDB] getMovieVideos error:', error?.response?.data || error.message);
    return { results: [] };
  }
};

/**
 * Where to watch (streaming providers) per country
 */
export const getWatchProviders = async (movieId, apiKey) => {
  if (!apiKey) return { results: {} };
  try {
    return await get(`/movie/${movieId}/watch/providers`, apiKey);
  } catch (error) {
    console.error('[TMDB] getWatchProviders error:', error?.response?.data || error.message);
    return { results: {} };
  }
};

/**
 * Similar movies
 */
export const getSimilarMovies = async (movieId, apiKey) => {
  if (!apiKey) return { results: [] };
  try {
    return await get(`/movie/${movieId}/similar`, apiKey);
  } catch (error) {
    console.error('[TMDB] getSimilarMovies error:', error?.response?.data || error.message);
    return { results: [] };
  }
};

/**
 * User-submitted reviews
 */
export const getMovieReviews = async (movieId, apiKey) => {
  if (!apiKey) return { results: [] };
  try {
    return await get(`/movie/${movieId}/reviews`, apiKey);
  } catch (error) {
    console.error('[TMDB] getMovieReviews error:', error?.response?.data || error.message);
    return { results: [] };
  }
};

/**
 * Movie images — backdrops and posters (production stills)
 */
export const getMovieImages = async (movieId, apiKey) => {
  if (!apiKey) return { backdrops: [], posters: [] };
  try {
    return await get(`/movie/${movieId}/images`, apiKey);
  } catch (error) {
    console.error('[TMDB] getMovieImages error:', error?.response?.data || error.message);
    return { backdrops: [], posters: [] };
  }
};

/**
 * Search movies by query string
 */
export const searchMovies = async (query, apiKey, page = 1) => {
  if (!apiKey || !query.trim()) return { results: [] };
  try {
    return await get('/search/movie', apiKey, { query, page });
  } catch (error) {
    console.error('[TMDB] searchMovies error:', error?.response?.data || error.message);
    return { results: [] };
  }
};

/**
 * Trending movies (day or week)
 */
export const getTrending = async (apiKey, timeWindow = 'week') => {
  if (!apiKey) return { results: [] };
  try {
    return await get(`/trending/movie/${timeWindow}`, apiKey);
  } catch (error) {
    console.error('[TMDB] getTrending error:', error?.response?.data || error.message);
    return { results: [] };
  }
};

/**
 * Discover movies with filters
 */
export const discoverMovies = async (apiKey, params = {}) => {
  if (!apiKey) return { results: [] };
  try {
    return await get('/discover/movie', apiKey, { sort_by: 'popularity.desc', ...params });
  } catch (error) {
    console.error('[TMDB] discoverMovies error:', error?.response?.data || error.message);
    return { results: [] };
  }
};
