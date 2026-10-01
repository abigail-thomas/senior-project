import { useEffect, useState } from 'react';
import { getFavorites, setFavorite } from '../utils/api';

// Both the home page and dashboard use this to load and change favorites.
export default function useFavorites() {
    const token = localStorage.getItem('authToken');
    const [favorites, setFavorites] = useState([]);
    const [loadedToken, setLoadedToken] = useState(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [mutationError, setMutationError] = useState('');

    // Wait for this account's list before displaying it.
    const loaded = token === loadedToken;
    const loading = Boolean(token && !loaded);

    useEffect(() => {
        let active = true;

        async function loadFavorites() {
            try {
                const data = await getFavorites(token);
                if (active) {
                    setFavorites(data);
                    setError('');
                    setMutationError('');
                }
            } catch (err) {
                if (active) {
                    setFavorites([]);
                    setError(err.message);
                }
            } finally {
                if (active) setLoadedToken(token);
            }
        }

        if (token) loadFavorites();
        // Ignore a response if the user leaves the page or changes accounts.
        return () => { active = false; };
    }, [token]);

    async function toggleFavorite(city) {
        if (!token || loading || pending || error) return;

        setPending(true);
        setMutationError('');
        const isFavorite = favorites.some(saved => saved.place_ID === city.place_ID);

        try {
            await setFavorite(city.place_ID, !isFavorite, token);
            if (localStorage.getItem('authToken') !== token) return;

            if (isFavorite) {
                setFavorites(saved => saved.filter(item => item.place_ID !== city.place_ID));
            } else {
                setFavorites(saved => [...saved, city]);
            }
        } catch (err) {
            if (localStorage.getItem('authToken') === token) setMutationError(err.message);
        } finally {
            setPending(false);
        }
    }

    return {
        favorites: token && loaded ? favorites : [],
        loading,
        pending,
        error: token && loaded ? error : '',
        mutationError: token && loaded ? mutationError : '',
        toggleFavorite,
        token,
    };
}
