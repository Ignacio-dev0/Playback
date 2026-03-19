import axios from 'axios';
import { Platform } from 'react-native';

// Función para obtener la URL base dependiendo del dispositivo
const getBaseUrl = () => {
    // Si estás usando Emulador Android, a veces prefiere 10.0.2.2.
    // Si usas celular físico o web, prefiere la IP de tu PC o localhost.
    if (Platform.OS === 'android') {
        // Descomenta la siguiente línea si usas EMULADOR DE ANDROID STUDIO:
        // return 'http://10.0.2.2:3000/api';

        // Usa la IP de tu PC si pruebas en Celular Físico mediante WiFi:
        return 'http://192.168.1.53:3000/api';
    }
    // iOS o Web
    return 'http://192.168.1.53:3000/api';
};

const api = axios.create({
    baseURL: getBaseUrl(),
    headers: {
        'Content-Type': 'application/json',
    },
});

export const searchMusic = async (query) => {
    try {
        const response = await api.get(`/music/search?q=${query}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching music:', error);
        throw error;
    }
};

export default api;
