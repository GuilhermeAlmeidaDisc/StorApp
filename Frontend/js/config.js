const API_URL_LOCAL = 'http://localhost:3000';

const API_URL_PRODUCAO = 'https://backend-storapp.onrender.com/';

const CONFIG = {
    API_URL: window.location.hostname === 'localhost' ||
             window.location.hostname === '127.0.0.1'
        ? API_URL_LOCAL
        : API_URL_PRODUCAO
};

window.CONFIG = {
    API_URL: ambienteLocal ? API_URL_LOCAL : API_URL_PRODUCAO
};