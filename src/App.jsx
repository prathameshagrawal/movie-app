
import React, { useEffect, useState } from 'react'
import Search from './components/Search'
import Spinner from './components/Spinner'
import MovieCard from './components/MovieCard'
import { useDebounce } from 'react-use'
import { updateSearchCount, getTrendingMovies } from './appwrite.js'

const API_BASE_URL = 'https://api.themoviedb.org/3'
const API_KEY = import.meta.env.VITE_TMDB_API_KEY

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`,
  },
}

const App = () => {
  const[searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [movies, setMovies] = useState([]);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(''); 
  const [trendingMovies, setTrendingMovies] = useState([]);


  // Debounce the search term to prevent unnecessary API calls
  useDebounce(
    () => {
      setDebouncedSearchTerm(searchTerm)
    },
    1000,
    [searchTerm]
  )

  const fetchMovies = async (query = '') => {
    // Check if API key exists
    if (!API_KEY) {
      setErrorMessage('API key is missing. Please add VITE_API_KEY to your .env file.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const endpoint = query ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}` : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`

      const response = await fetch(endpoint, API_OPTIONS)

      if (!response.ok){
        throw new Error(`HTTP error! status: ${response.status}`);
      } 

      const data = await response.json();

      if(data.Response === 'False'){ 
        setErrorMessage(data.Error || 'Failed to fetch movies. Please try again.');
        setMovies([]);
        return;
      }

       
      setMovies(data.results || []);

      if(query && data.results.length > 0){
        await updateSearchCount(query, data.results[0]);
      }
    } catch (error){
      console.error(`Error fetching movies: ${error}`);
      setErrorMessage('Failed to fetch movies. Please try again.');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }
  
  const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies();
      console.log('Trending movies loaded:', movies);
      setTrendingMovies(movies || []);
    } catch (error) {
      console.error('Error loading trending movies:', error);
      setTrendingMovies([]);
    }
  }

  useEffect(() => {
    fetchMovies(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    loadTrendingMovies();
  }, []);

  return (
    <main>
      <div className='pattern'/>
      <div className='wrapper'>
        <header>
          <img src='/hero-img.png' alt='banner'/>
          <h1> <span className='text-gradient'>Movie Platform </span>for pretentious cinephiles </h1>

          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
        </header>
        {trendingMovies && trendingMovies.length > 0 && (
          <section className='trending'>
            <h2>Trending Movies</h2>
            <ul>
              {trendingMovies.map((movie, index) => 
              <li key={movie.$id || index}>
                <p>{index + 1}</p>
                <img src={movie.poster_url || '/No-Poster.png'} alt={movie.searchTerm || 'Movie'} />
              </li>
              )}
            </ul>
          </section>
        )}


        <section className='all-movies'>
          <h2>All Movies</h2>

          {loading && <Spinner />}
          {errorMessage && <p className='text-red-500'>{errorMessage}</p>}
          {movies.length > 0 && (
            <ul>
              {movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </ul>
          )}
        </section>
      </div>

    </main>
  )
}

export default App