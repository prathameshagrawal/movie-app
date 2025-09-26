import { Client, Databases, Query, ID } from 'appwrite';


const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;

const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1')
    .setProject(PROJECT_ID);

const databases = new Databases(client);

export const updateSearchCount = async (searchTerm, movie) => {
  try {
    // Check if environment variables are set
    if (!PROJECT_ID || !DATABASE_ID || !COLLECTION_ID) {
      console.warn('Appwrite environment variables not set');
      return;
    }

    const result = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, 
      [Query.equal('searchTerm', searchTerm)]
    );

    if (result.documents.length > 0) {
      // Update existing document
      const document = result.documents[0];
      
      await databases.updateDocument(DATABASE_ID, COLLECTION_ID, document.$id, {
        count: document.count + 1,
        lastSearched: new Date().toISOString()
      });
    } else {
      // Create new document
      await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), {
        searchTerm,
        count: 1,
        movie_id: movie.id, 
        poster_url: movie.poster_path ? `https://image.tmdb.org/t/p/w500/${movie.poster_path}` : null,
      });
    }
  } catch (error) {
    console.error('Error updating search count:', error);
  }
}

export const getTrendingMovies = async () => {
  try {
    const result = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, 
      [Query.orderDesc('count')]
    );
    return result.documents;
  } catch (error) {
    console.error('Error getting trending movies:', error);
  }
}