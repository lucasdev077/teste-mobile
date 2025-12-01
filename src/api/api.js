import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// Base URL points to the deployed backend so every request automatically targets it.
const api = axios.create({
    baseURL: "https://espacosenai.azurewebsites.net"
})

api.interceptors.request.use(
    async(config) => {
        try { // O try tenta pegar o token
            // Não anexar Authorization para rotas públicas de auth (signup, signin, etc.)
            const publicPaths = [
                '/auth/signup',
                '/auth/signin',
                '/auth/confirmar-codigo',
                '/auth/confirmar-conta',
                '/auth/redefinir-senha'
            ];

            const isPublic = config.url && publicPaths.some(p => config.url.includes(p));

            if (!isPublic) {
                const token = await AsyncStorage.getItem('userToken');
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            }
        } catch (error) {
            console.log('Erro ao recuperar token: ', error);
        }

        // Log para diagnóstico: exibe rota, método e se Authorization foi anexado (token mascarado)
        try {
            const auth = config.headers?.Authorization;
            const method = (config.method || 'GET').toUpperCase();
            if (auth) {
                const token = auth.replace(/^Bearer\s+/i, '');
                const masked = token.length > 8 ? `${token.slice(0,4)}...${token.slice(-4)}` : token;
                console.log(`[api] ${method} ${config.url} -> Authorization present (token=${masked})`);
            } else {
                console.log(`[api] ${method} ${config.url} -> No Authorization header`);
            }
        } catch (err) {
            // não quebrar o request por causa do log
            console.log('[api] erro ao logar Authorization: ', err);
        }

        return config;
    },
    (error) => Promise.reject(error) // Se deu algun erro antes de mandar ele ja rejeita na hora 
)

export default api;